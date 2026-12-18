package com.backend.controllers;

import com.backend.dto.*;
import com.backend.service.ResumeService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.*;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.UUID;

@RestController
@RequestMapping("/api/auth/resume")
@RequiredArgsConstructor
public class ResumeController {
    private final ResumeService service;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ResumeRes uploadResume(@RequestParam MultipartFile resume, @RequestParam boolean consent, Authentication auth) {
        return service.saveResume(resume,UUID.fromString(auth.getName()),consent,null);
    }

    @PutMapping
    public ResumeRes update(@RequestParam MultipartFile resume, @RequestParam UUID version,
                            @RequestParam boolean consent, Authentication auth) {
        return service.saveResume(resume,UUID.fromString(auth.getName()),consent,version);
    }

    @GetMapping
    public ResponseEntity<ResumeViewRes> getResume(Authentication auth) {
        return ResponseEntity.ok().cacheControl(CacheControl.noStore())
                .body(service.getResume(UUID.fromString(auth.getName())));
    }

    @GetMapping("/analysis")
    public ResumeAnalysisRes profile(Authentication auth) {
        return service.getResume(UUID.fromString(auth.getName())).getAnalysis();
    }

    @PostMapping("/analyze")
    public ResumeAnalysisRes analyzeResume(@RequestParam UUID version, @RequestParam boolean consent, Authentication auth) {
        return service.retry(UUID.fromString(auth.getName()),version,consent);
    }
}
