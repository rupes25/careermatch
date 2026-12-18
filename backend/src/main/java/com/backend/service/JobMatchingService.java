package com.backend.service;

import com.backend.dto.JobSearchRes;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.regex.Pattern;

@Service
public class JobMatchingService {

    public void calculateMatch(
            JobSearchRes job,
            List<String> resumeSkills
    ) {

        List<String> matchedSkills = new ArrayList<>();
        List<String> missingSkills = new ArrayList<>();

        String description = job.getDescription();

        if (description == null) {
            description = "";
        }

        for (String skill : resumeSkills) {

            if (skill == null || skill.isBlank()) {
                continue;
            }

            Pattern pattern = Pattern.compile(
                    "(?<![\\p{L}\\p{N}])"
                            + Pattern.quote(skill.trim())
                            + "(?![\\p{L}\\p{N}])",
                    Pattern.CASE_INSENSITIVE
            );

            if (pattern.matcher(description).find()) {
                matchedSkills.add(skill);
            } else {
                missingSkills.add(skill);
            }
        }

        int totalSkills =
                matchedSkills.size() + missingSkills.size();

        double matchScore = totalSkills == 0 ? 0 :
                ((double) matchedSkills.size()
                        / totalSkills) * 100;

        job.setMatchScore(
                Math.round(matchScore * 100.0) / 100.0
        );

        job.setMatchedSkills(matchedSkills);
        job.setMissingSkills(missingSkills);
    }
}