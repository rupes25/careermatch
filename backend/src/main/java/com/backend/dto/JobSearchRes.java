package com.backend.dto;

import lombok.Data;
import lombok.AllArgsConstructor;
import lombok.NoArgsConstructor;
import com.fasterxml.jackson.annotation.JsonProperty;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

import java.util.List;

@Data
@AllArgsConstructor
@NoArgsConstructor
@JsonIgnoreProperties(ignoreUnknown = true)
public class JobSearchRes {

    @JsonProperty("job_id")
    private String jobId;

    @JsonProperty("job_title")
    private String jobTitle;

    @JsonProperty("employer_name")
    private String companyName;

    @JsonProperty("employer_logo")
    private String companyLogo;

    @JsonProperty("job_city")
    private String city;

    @JsonProperty("job_country")
    private String country;

    @JsonProperty("job_description")
    private String description;

    @JsonProperty("job_employment_type")
    private String employmentType;

    @JsonProperty("job_is_remote")
    private Boolean remote;

    @JsonProperty("job_apply_link")
    private String applyLink;

    private double matchScore;

    private List<String> matchedSkills;

    private List<String> missingSkills;
}