package com.backend.service;

import com.backend.dto.*;
import com.backend.entity.Resume;
import com.backend.entity.User;
import com.backend.repository.ResumeRepository;
import com.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ContentDisposition;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.support.TransactionTemplate;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;
import software.amazon.awssdk.core.sync.RequestBody;
import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.services.s3.model.GetObjectRequest;
import software.amazon.awssdk.services.s3.model.PutObjectRequest;
import software.amazon.awssdk.services.s3.presigner.S3Presigner;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.time.Instant;
import java.util.UUID;

import static org.springframework.http.HttpStatus.*;

@Service
@RequiredArgsConstructor
public class ResumeService {
    private final ResumeRepository resumes;
    private final UserRepository users;
    private final S3Client s3;
    private final S3Presigner presigner;
    private final ResumeParser parser;
    private final ResumeAnalysisService analysis;
    private final TransactionTemplate transactions;
    private final JdbcTemplate jdbc;

    @Value("${aws.s3.bucket}") private String bucket;

    private void consent(boolean consent) {
        if (!consent) throw new ResponseStatusException(BAD_REQUEST,"Consent is required for resume analysis.");
    }

    private void lock(UUID userId) {
        jdbc.queryForObject("select id from users where id=? for update", UUID.class, userId);
    }

    private String status(Resume r) {
        if (r.getAnalysisStatus() == null) return "PENDING";
        if ("PROCESSING".equals(r.getAnalysisStatus()) && r.getConsentAt().isBefore(Instant.now().minusSeconds(120)))
            return "FAILED";
        return r.getAnalysisStatus();
    }

    private void checkIdle(Resume r) {
        if ("PROCESSING".equals(status(r)))
            throw new ResponseStatusException(CONFLICT,"Your resume is already being processed.");
    }

    public Resume current(UUID userId) {
        return resumes.findFirstByUser_IdOrderByCreatedAtDesc(userId)
                .orElseThrow(() -> new ResponseStatusException(NOT_FOUND,"No resume uploaded yet."));
    }

    public ResumeRes saveResume(MultipartFile file, UUID userId, boolean consent, UUID replaces) {
        consent(consent);
        User user = users.findById(userId).orElseThrow(() -> new ResponseStatusException(UNAUTHORIZED));
        byte[] bytes;
        try { bytes = file.getBytes(); }
        catch (IOException ex) { throw new ResponseStatusException(BAD_REQUEST,"Cannot read that file."); }
        var document = parser.parse(bytes,file.getOriginalFilename());
        String key = "resumes/" + userId + "/" + UUID.randomUUID();
        Resume resume = new Resume();
        resume.setUser(user);
        resume.setS3Key(key);
        resume.setFileName(file.getOriginalFilename());
        resume.setFileSize(file.getSize());
        resume.setContentType(document.type());
        resume.setExtractedText(document.text());
        resume.setAnalysisStatus("PROCESSING");
        try {
            s3.putObject(PutObjectRequest.builder().bucket(bucket).key(key).contentType(document.type()).build(),
                    RequestBody.fromBytes(bytes));
            transactions.executeWithoutResult(tx -> {
                lock(userId);
                var previous = resumes.findFirstByUser_IdOrderByCreatedAtDesc(userId);
                previous.ifPresent(this::checkIdle);
                if (previous.isPresent() && !previous.get().getId().equals(replaces) ||
                        previous.isEmpty() && replaces != null)
                    throw new ResponseStatusException(CONFLICT,"Resume changed. Reload before updating.");
                resume.setConsentAt(Instant.now());
                resumes.saveAndFlush(resume);
            });
        } catch (RuntimeException ex) {
            // A failed commit can leave its outcome unknown. Never delete a referenced object.
            try {
                if (resume.getId() == null || !resumes.existsById(resume.getId()))
                    s3.deleteObject(b -> b.bucket(bucket).key(key));
            } catch (RuntimeException cleanup) {
                org.slf4j.LoggerFactory.getLogger(getClass()).warn("Check unconfirmed resume object {}",key);
            }
            if (ex instanceof ResponseStatusException e) throw e;
            throw new ResponseStatusException(SERVICE_UNAVAILABLE,"Upload failed. Your previous resume is unchanged.");
        }
        var result = process(resume,user.getFullName());
        return new ResumeRes(resume.getId(),resume.getFileName(),
                result == null ? "Resume saved. Analysis needs a retry." : "Resume analyzed successfully.");
    }

    public ResumeAnalysisRes retry(UUID id, UUID version, boolean consent) {
        consent(consent);
        Resume resume = transactions.execute(tx -> {
            lock(id);
            var r = current(id);
            if (!r.getId().equals(version)) throw new ResponseStatusException(CONFLICT,"Reload your current resume.");
            checkIdle(r);
            if (!"READY".equals(status(r))) {
                if (r.getConsentAt() != null && r.getConsentAt().isAfter(Instant.now().minusSeconds(15)))
                    throw new ResponseStatusException(TOO_MANY_REQUESTS,"Please wait 15 seconds before retrying.");
                r.setAnalysisStatus("PROCESSING");
                r.setConsentAt(Instant.now());
            }
            return r;
        });
        if ("READY".equals(status(resume))) return analysis.read(version);
        var result = process(resume,users.findById(id).orElseThrow().getFullName());
        if (result == null) throw new ResponseStatusException(BAD_GATEWAY,"Analysis unavailable. Your resume is saved. Retry shortly.");
        return result;
    }

    private ResumeAnalysisRes process(Resume resume, String name) {
        try {
            if (resume.getExtractedText() == null || resume.getExtractedText().isBlank()) {
                byte[] data = s3.getObjectAsBytes(b -> b.bucket(bucket).key(resume.getS3Key())).asByteArray();
                resume.setExtractedText(parser.parse(data,resume.getFileName()).text());
            }
            var profile = analysis.analyzeResume(resume.getExtractedText(),name);
            transactions.executeWithoutResult(tx -> {
                analysis.save(resume,profile);
                resume.setAnalysisStatus("READY");
                resumes.save(resume);
                jdbc.update("delete from job_matches where resume_id=?",resume.getId());
                jdbc.update("update resumes set jobs_refreshed_at=null where id=?",resume.getId());
            });
            return profile;
        } catch (RuntimeException error) {
            org.slf4j.LoggerFactory.getLogger(getClass()).warn("Resume analysis failed ({})",error.getClass().getSimpleName());
            jdbc.update("update resumes set analysis_status='FAILED' where id=? and analysis_status='PROCESSING'",resume.getId());
            return null;
        }
    }

    public ResumeViewRes getResume(UUID userId) {
        var r = current(userId);
        boolean pdf = r.getFileName().toLowerCase(java.util.Locale.ROOT).endsWith(".pdf");
        String download = link(r,false);
        return new ResumeViewRes(r.getId(),r.getFileName(),pdf ? link(r,true) : download,
                pdf ? null : r.getExtractedText(), download,r.getContentType(),r.getFileSize(),r.getCreatedAt(),
                status(r),analysis.read(r.getId()));
    }

    private String link(Resume r, boolean inline) {
        var disposition = (inline ? ContentDisposition.inline() : ContentDisposition.attachment())
                .filename(r.getFileName(),StandardCharsets.UTF_8).build();
        var request = GetObjectRequest.builder().bucket(bucket).key(r.getS3Key())
                .responseContentType(inline ? "application/pdf" : "application/octet-stream")
                .responseContentDisposition(disposition.toString()).responseCacheControl("private, no-store").build();
        return presigner.presignGetObject(b -> b.getObjectRequest(request)
                .signatureDuration(Duration.ofMinutes(15))).url().toString();
    }
}
