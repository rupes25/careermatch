package com.backend.controllers;

import com.backend.dto.JobSearchRes;
import com.backend.service.JobSearchService;

import lombok.RequiredArgsConstructor;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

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
}