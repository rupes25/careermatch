package com.backend.controllers;

import com.backend.dto.ResumeAnalysisRes;
import com.backend.dto.ResumeRes;
import com.backend.dto.ResumeViewRes;
import com.backend.service.ResumeAnalysisService;
import com.backend.service.ResumeService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.CacheControl;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.UUID;

@RestController
@RequestMapping("/api/auth/")
@RequiredArgsConstructor
public class ResumeController {
    private final ResumeService resumeService;
    private final ResumeAnalysisService resumeAnalysisService;

    @PostMapping("/resume")
    public ResponseEntity<ResumeRes> uploadResume( @RequestParam("resume") MultipartFile file, Authentication authentication) {

        UUID userId = UUID.fromString(authentication.getName());

        ResumeRes response = resumeService.saveResume(file, userId);

        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping("/resume")
    public ResponseEntity<ResumeViewRes> getResume(
            Authentication authentication
    ) {
        UUID userId = UUID.fromString(authentication.getName());

        return ResponseEntity.ok()
                .cacheControl(CacheControl.noStore())
                .body(resumeService.getResume(userId));
    }
    @PostMapping("/resume/analyze")
    public ResponseEntity<ResumeAnalysisRes> analyzeResume(
            Authentication authentication
    ) {
        UUID userId = UUID.fromString(authentication.getName());

        ResumeAnalysisRes response =
                resumeAnalysisService.analyzeUserResume(userId);

        return ResponseEntity.ok(response);
    }
}
