package com.backend.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import java.util.List;
import java.util.UUID;
import java.time.Instant;

@Data
@AllArgsConstructor
public class RecommendationsRes {
    private UUID resumeId;
    private Instant refreshedAt;
    private List<JobSearchRes> jobs;
    private String warning;
}
