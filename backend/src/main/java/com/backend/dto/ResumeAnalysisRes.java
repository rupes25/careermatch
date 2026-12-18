package com.backend.dto;

import lombok.Data;
import java.util.ArrayList;
import java.util.List;

@Data
public class ResumeAnalysisRes {
    private String fullName, email, phone, location, preferredLocation, designation, linkedin, github, portfolio;
    private String summary, seniority;
    private Integer experienceInMonths;
    private List<String> skills = new ArrayList<>();
    private List<String> programmingLanguages = new ArrayList<>();
    private List<String> frameworks = new ArrayList<>();
    private List<String> databases = new ArrayList<>();
    private List<String> cloud = new ArrayList<>();
    private List<String> tools = new ArrayList<>();
    private List<String> otherSkills = new ArrayList<>();
    private List<Experience> workExperience = new ArrayList<>();
    private List<Qualification> education = new ArrayList<>();
    private List<String> projects = new ArrayList<>();
    private List<String> certifications = new ArrayList<>();
    private List<String> achievements = new ArrayList<>();
    private List<String> suitableRoles = new ArrayList<>();
    private List<String> searchKeywords = new ArrayList<>();

    @Data
    public static class Experience {
        private String company, designation, duration, startDate, endDate;
        private List<String> responsibilities = new ArrayList<>();
        private List<String> technologies = new ArrayList<>();
    }

    @Data
    public static class Qualification {
        private String degree, institution, specialization, graduationYear;
    }
}
