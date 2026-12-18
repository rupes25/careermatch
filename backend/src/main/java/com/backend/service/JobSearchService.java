package com.backend.service;

import com.backend.dto.JobSearchRes;
import com.backend.entity.Resume;
import com.backend.entity.ResumeAnalysis;
import com.backend.repository.ResumeAnalysisRepository;
import com.backend.repository.ResumeRepository;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.core.type.TypeReference;

import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.server.ResponseStatusException;

import java.util.*;

@Service
//@RequiredArgsConstructor
public class JobSearchService {

    private final RestClient jobApiClient;
    private final ObjectMapper objectMapper;
    private final ResumeRepository resumeRepository;
    private final ResumeAnalysisRepository resumeAnalysisRepository;
    private final JobMatchingService jobMatchingService;

    public JobSearchService(
            @Qualifier("jobApiClient") RestClient jobApiClient,
            ObjectMapper objectMapper, ResumeRepository resumeRepository, ResumeAnalysisRepository resumeAnalysisRepository, JobMatchingService jobMatchingService
    ) {
        this.jobApiClient = jobApiClient;
        this.objectMapper = objectMapper;
        this.resumeRepository = resumeRepository;
        this.resumeAnalysisRepository = resumeAnalysisRepository;
        this.jobMatchingService = jobMatchingService;
    }

    public List<JobSearchRes> searchJobs(String query) {

        JsonNode response = jobApiClient.get()
                .uri(uriBuilder -> uriBuilder
                        .path("/search-v2")
                        .queryParam("query", query)
                        .queryParam("country", "in")
                        .queryParam("num_pages", 1)
                        .queryParam("date_posted", "week")
                        .build())
                .retrieve()
                .body(JsonNode.class);

        if (response == null ||
                !"OK".equals(response.path("status").asText())) {
            throw new IllegalStateException("Job search failed");
        }

        JsonNode jobs = response.path("data").path("jobs");

        if (!jobs.isArray()) {
            throw new IllegalStateException("Invalid job response");
        }

        return objectMapper.convertValue(
                jobs,
                new TypeReference<List<JobSearchRes>>() {}
        );
    }

    public List<JobSearchRes> searchJobsForUser(UUID userId) {

        Resume resume = resumeRepository
                .findFirstByUser_IdOrderByCreatedAtDesc(userId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Resume not found"
                ));

        ResumeAnalysis analysis = resumeAnalysisRepository
                .findByResume_Id(resume.getId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Resume analysis not found"
                ));

        List<String> keywords = analysis.getSearchKeywords();

        if (keywords == null || keywords.isEmpty()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Search keywords not available"
            );
        }

        Map<String, JobSearchRes> uniqueJobs = new LinkedHashMap<>();

        for (String keyword : keywords.stream().limit(3).toList()) {

            List<JobSearchRes> jobs = searchJobs(keyword + " in India");

            for (JobSearchRes job : jobs) {
                uniqueJobs.putIfAbsent(job.getJobId(), job);
            }
        }

        List<JobSearchRes> recommendedJobs =
                new ArrayList<>(uniqueJobs.values());

        for (JobSearchRes job : recommendedJobs) {

            jobMatchingService.calculateMatch(
                    job,
                    analysis.getSkills()
            );
        }

        recommendedJobs.sort(
                Comparator.comparingDouble(
                        JobSearchRes::getMatchScore
                ).reversed()
        );

        return recommendedJobs;
    }
}