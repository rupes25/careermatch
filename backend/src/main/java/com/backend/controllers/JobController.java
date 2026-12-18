package com.backend.controllers;

import com.backend.dto.JobSearchRes;
import com.backend.service.JobSearchService;

import lombok.RequiredArgsConstructor;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/jobs")
@RequiredArgsConstructor
public class JobController {

    private final JobSearchService jobSearchService;

    @GetMapping("/search")
    public ResponseEntity<List<JobSearchRes>> searchJobs(
            @RequestParam String query
    ) {
        return ResponseEntity.ok(
                jobSearchService.searchJobs(query)
        );
    }

    @GetMapping("/recommended")
    public ResponseEntity<List<JobSearchRes>> recommendedJobs(
            Authentication authentication
    ) {
        UUID userId = UUID.fromString(authentication.getName());

        return ResponseEntity.ok(
                jobSearchService.searchJobsForUser(userId)
        );
    }
}