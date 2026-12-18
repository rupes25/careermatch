package com.backend.dto;

import lombok.Data;
import com.fasterxml.jackson.annotation.JsonProperty;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

@Data
public class JobSearchRes {
    private UUID id;
    @JsonProperty("job_id") private String jobId;
    @JsonProperty("job_title") private String jobTitle;
    @JsonProperty("employer_name") private String companyName;
    @JsonProperty("employer_logo") private String companyLogo;
    @JsonProperty("job_city") private String city;
    @JsonProperty("job_country") private String country;
    @JsonProperty("job_description") private String description;
    @JsonProperty("job_employment_type") private String employmentType;
    @JsonProperty("job_is_remote") private Boolean remote;
    @JsonProperty("job_apply_link") private String applyLink;
    private Instant postedAt, expiresAt, appliedAt, updatedAt;
    private String salary, workMode, applicationStatus;
    private boolean saved, expired;
    private Integer minimumMonths;
    private List<String> requiredSkills = List.of();
    private List<String> preferredSkills = List.of();
    private Double matchScore;
    private List<String> matchedSkills = List.of();
    private List<String> missingSkills = List.of();
}
