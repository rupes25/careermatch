package com.backend.service;

import com.backend.dto.ResumeRes;
import com.backend.dto.ResumeViewRes;
import com.backend.entity.Resume;
import com.backend.entity.User;
import com.backend.repository.ResumeRepository;
import com.backend.repository.UserRepository;

import lombok.RequiredArgsConstructor;
import org.apache.poi.hwpf.extractor.WordExtractor;
import org.apache.poi.xwpf.extractor.XWPFWordExtractor;
import org.apache.poi.xwpf.usermodel.XWPFDocument;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import software.amazon.awssdk.core.sync.RequestBody;
import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.services.s3.model.GetObjectRequest;
import software.amazon.awssdk.services.s3.model.PutObjectRequest;
import software.amazon.awssdk.services.s3.presigner.S3Presigner;
import software.amazon.awssdk.services.s3.presigner.model.GetObjectPresignRequest;


import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.Locale;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class ResumeService {

    private final ResumeRepository resumeRepository;
    private final UserRepository userRepository;
    private final S3Client s3Client;
    private final S3Presigner s3Presigner;
    private final ResumeParser resumeParser;

    @Value("${aws.s3.bucket}")
    private String bucketName;

    public ResumeRes saveResume(MultipartFile file, UUID userId) {

        // 1. Validate resume
        if (file.isEmpty()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Resume is required"
            );
        }

        if (file.getSize() > 3 * 1024 * 1024) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Resume size must not exceed 3 MB"
            );
        }

        // 2. Find user
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "User not found"
                ));

//        to save the extracted text from the resume.
        String extractedText = resumeParser.extractText(file);

        // 3. Generate unique S3 reference
        String s3Key = "resumes/" + userId + "/" + UUID.randomUUID();

        // 4. Upload resume to AWS S3
        try {
            PutObjectRequest request = PutObjectRequest.builder()
                    .bucket(bucketName)
                    .key(s3Key)
                    .contentType(file.getContentType())
                    .build();

            s3Client.putObject(
                    request,
                    RequestBody.fromBytes(file.getBytes())
            );

        } catch (IOException e) {
            throw new ResponseStatusException(
                    HttpStatus.INTERNAL_SERVER_ERROR,
                    "Resume upload failed", e
            );
        }

        // 5. Create resume entity
        Resume resume = new Resume();

        resume.setUser(user);
        resume.setFileName(file.getOriginalFilename());
        resume.setFileSize(file.getSize());
        resume.setContentType(file.getContentType());
        resume.setS3Key(s3Key);
        resume.setExtractedText(extractedText);

        // 6. Save reference in PostgreSQL
        Resume savedResume;

        try {
            savedResume = resumeRepository.saveAndFlush(resume);

        } catch (RuntimeException e) {

            // Delete S3 file if database save fails
            try {
                s3Client.deleteObject(request -> request
                        .bucket(bucketName)
                        .key(s3Key));
            } catch (RuntimeException cleanupError) {
                e.addSuppressed(cleanupError);
            }

            throw e;
        }

        // 7. Return success response
        ResumeRes response = new ResumeRes();

        response.setResumeId(savedResume.getId());
        response.setFileName(savedResume.getFileName());
        response.setMessage("Resume uploaded successfully!");

        return response;
    }

    public ResumeViewRes getResume(UUID userId) {

        Resume resume = resumeRepository
                .findFirstByUser_IdOrderByCreatedAtDesc(userId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Resume not found"
                ));

        String name = resume.getFileName().toLowerCase(Locale.ROOT);
        boolean pdf = name.endsWith(".pdf");
        String disposition = (pdf ? ContentDisposition.inline() : ContentDisposition.attachment())
                .filename(resume.getFileName(), StandardCharsets.UTF_8)
                .build().toString();
        GetObjectRequest request = GetObjectRequest.builder()
                .bucket(bucketName)
                .key(resume.getS3Key())
                .responseContentType(pdf ? "application/pdf" : "application/octet-stream")
                .responseContentDisposition(disposition)
                .responseCacheControl("private, no-store")
                .build();

        GetObjectPresignRequest presignRequest =
                GetObjectPresignRequest.builder()
                        .signatureDuration(Duration.ofMinutes(15))
                        .getObjectRequest(request)
                        .build();

        String url = s3Presigner.presignGetObject(presignRequest)
                .url()
                .toString();

        String previewText = null;
        if (name.endsWith(".doc") || name.endsWith(".docx")) {
            previewText = readWordText(request, name.endsWith(".docx"));
        }
        return new ResumeViewRes(resume.getFileName(), url, previewText);
    }

    private String readWordText(GetObjectRequest request, boolean docx) {
        try (var input = s3Client.getObject(request)) {
            if (docx) {
                try (var document = new XWPFDocument(input);
                     var extractor = new XWPFWordExtractor(document)) {
                    return extractor.getText();
                }
            }
            try (var extractor = new WordExtractor(input)) {
                return extractor.getText();
            }
        } catch (IOException | RuntimeException e) {
            // Password-protected or unreadable documents can still be downloaded.
            return null;
        }
    }
}



