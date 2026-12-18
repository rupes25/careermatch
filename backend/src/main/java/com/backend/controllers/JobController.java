package com.backend.controllers;

import com.backend.dto.*;
import com.backend.repository.JobRepository.View;
import com.backend.service.JobSearchService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.*;

@RestController
@RequestMapping("/api/jobs")
@RequiredArgsConstructor
public class JobController {
    private final JobSearchService jobs;

    private UUID user(Principal principal) { return UUID.fromString(principal.getName()); }

    @GetMapping("/recommended")
    public List<JobSearchRes> recommendedJobs(Principal p) {
        return jobs.recommendations(user(p),false,false).getJobs();
    }

    @GetMapping("/search")
    public List<JobSearchRes> search(Principal p, @RequestParam String query) {
        String term = query.strip().toLowerCase(Locale.ROOT);
        return recommendedJobs(p).stream().filter(j -> (j.getJobTitle()+" "+j.getCompanyName()+" "+j.getDescription())
                .toLowerCase(Locale.ROOT).contains(term)).toList();
    }

    @PostMapping("/recommended")
    public RecommendationsRes discover(Principal p) { return jobs.recommendations(user(p),true,false); }

    @PostMapping("/refresh")
    public RecommendationsRes refresh(Principal p) { return jobs.recommendations(user(p),true,true); }

    @GetMapping("/{id}")
    public JobSearchRes job(Principal p,@PathVariable UUID id) { return jobs.details(user(p),id); }

    @GetMapping("/saved")
    public List<JobSearchRes> saved(Principal p) { return jobs.list(user(p),View.SAVED); }

    @PutMapping("/saved/{id}")
    public void save(Principal p,@PathVariable UUID id) { jobs.save(user(p),id); }

    @DeleteMapping("/saved/{id}")
    public void unsave(Principal p,@PathVariable UUID id) { jobs.unsave(user(p),id); }

    @GetMapping("/applications")
    public List<JobSearchRes> applications(Principal p) { return jobs.list(user(p),View.APPLICATIONS); }

    @PutMapping("/applications/{id}")
    public void confirm(Principal p,@PathVariable UUID id) { jobs.apply(user(p),id); }

    @PatchMapping("/applications/{id}")
    public void update(Principal p,@PathVariable UUID id,@Valid @RequestBody ApplicationReq request) {
        jobs.update(user(p),id,request);
    }

    @DeleteMapping("/applications/{id}")
    public void remove(Principal p,@PathVariable UUID id) { jobs.remove(user(p),id); }
}
