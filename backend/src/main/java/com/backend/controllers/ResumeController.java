package com.backend.controllers;

import com.backend.dto.ResumeRes;
import com.backend.service.ResumeService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.util.UUID;

@RestController
@RequestMapping("/api/auth/")
@RequiredArgsConstructor
public class ResumeController {
    private final ResumeService resumeService;

    @PostMapping("/resume")
    public ResponseEntity<ResumeRes> uploadResume( @RequestParam("resume") MultipartFile file, Authentication authentication) {

        UUID userId = UUID.fromString(authentication.getName());

        ResumeRes response = resumeService.saveResume(file, userId);

        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }
}
