package com.backend.dto;

import lombok.Data;
import lombok.AllArgsConstructor;
import lombok.NoArgsConstructor;
import java.util.List;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class ResumeAnalysisRes {

    private List<String> skills;
    private Integer experienceInMonths;
    private String education;
    private String seniority;
    private List<String> suitableRoles;
    private List<String> searchKeywords;
}