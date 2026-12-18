package com.backend.service;

import com.backend.dto.JobSearchRes;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.core.type.TypeReference;

import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import java.util.List;

@Service
public class JobSearchService {

    private final RestClient jobApiClient;
    private final ObjectMapper objectMapper;

    public JobSearchService(
            @Qualifier("jobApiClient") RestClient jobApiClient,
            ObjectMapper objectMapper
    ) {
        this.jobApiClient = jobApiClient;
        this.objectMapper = objectMapper;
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
}