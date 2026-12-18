package com.backend.service;

import com.backend.dto.JobSearchRes;
import com.backend.dto.ResumeAnalysisRes;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.regex.Pattern;
import java.util.stream.Stream;

@Service
public class JobMatchingService {
    private static final Map<String,String> ALIASES = Map.ofEntries(
            Map.entry("js","javascript"),Map.entry("ts","typescript"),Map.entry("react.js","react"),
            Map.entry("reactjs","react"),Map.entry("nodejs","node.js"),Map.entry("node js","node.js"),
            Map.entry("springboot","spring boot"),Map.entry("postgres","postgresql"),
            Map.entry("amazon web services","aws"),Map.entry("k8s","kubernetes"),
            Map.entry("gcp","google cloud"),Map.entry("golang","go"),Map.entry("c sharp","c#"));
    private static final String TECH = "java|javascript|typescript|react|angular|vue|node.js|next.js|python|django|flask|"
            + "spring boot|hibernate|docker|kubernetes|aws|azure|google cloud|sql|mysql|postgresql|mongodb|"
            + "scala|kotlin|swift|php|ruby|rust|golang|c++|c#|.net|html|css|git|linux|jenkins|terraform|"
            + "spark|pandas|tensorflow|pytorch|power bi|tableau|excel|figma|salesforce|jira|graphql|rest api";
    private static final Pattern YEARS = Pattern.compile("(?i)(?:minimum|at least|requires?|must have)\\s+(?:of\\s+)?(\\d{1,2})\\+?\\s*years?|\\b(\\d{1,2})\\+\\s*years?");
    private static final Pattern MUST = Pattern.compile("(?i)\\b(must have|required|requires?|mandatory|essential|proficiency in|requirements?)\\b");
    private static final Pattern NICE = Pattern.compile("(?i)\\b(prefer(red)?|bonus|plus|nice to have|optional|desirable)\\b");

    private String normalize(String value) {
        String s = value.strip().toLowerCase(Locale.ROOT);
        return ALIASES.getOrDefault(s,s);
    }

    private Set<String> unique(Collection<String> values) {
        Set<String> result = new LinkedHashSet<>();
        for (String value : values) if (value != null && !value.isBlank()) result.add(normalize(value));
        return result;
    }

    private static Pattern token(String word) {
        return Pattern.compile("(?<![\\p{L}\\p{N}+#])" + Pattern.quote(word) + "(?![\\p{L}\\p{N}+#])",Pattern.CASE_INSENSITIVE);
    }

    private int level(String title) {
        if (title.matches(".*\\b(intern|junior|entry|graduate|fresher|jr)\\b.*")) return 1;
        if (title.matches(".*\\b(mid|intermediate)\\b.*")) return 2;
        if (title.matches(".*\\b(senior|sr)\\b.*")) return 3;
        if (title.matches(".*\\b(lead|principal|staff|director)\\b.*")) return 4;
        return 0;
    }

    private Set<String> role(String title) {
        Set<String> words = new HashSet<>(Arrays.asList(title.toLowerCase(Locale.ROOT)
                .replace("developer","engineer").replace("front-end","frontend").replace("back-end","backend")
                .split("[^\\p{L}0-9+#]+")));
        words.removeAll(List.of("","junior","senior","mid","sr","jr","lead","level","in","of","and","the"));
        return words;
    }

    public void calculateMatch(JobSearchRes job, ResumeAnalysisRes profile) {
        Set<String> skills = unique(profile.getSkills());
        Set<String> required = unique(job.getRequiredSkills());
        Set<String> preferred = unique(job.getPreferredSkills());
        String description = Objects.toString(job.getDescription(),"");
        Set<String> vocabulary = new HashSet<>(Arrays.asList(TECH.split("\\|")));
        vocabulary.addAll(ALIASES.keySet());
        vocabulary.addAll(skills);
        Map<String,Pattern> patterns = new HashMap<>();
        for (String word : vocabulary) {
            if (word.length() >= 2 && !word.equals("go")) patterns.put(word,token(word));
        }
        // Unqualified mentions and alternatives never become confirmed gaps.
        for (String part : description.split("[\\n;]|\\.\\s+")) {
            if (part.matches("(?i).*\\b(not required|no need|optional experience)\\b.*")) continue;
            boolean mandatory = MUST.matcher(part).find() && !NICE.matcher(part).find()
                    && !part.matches("(?i).*\\b(or|either|one of|such as)\\b.*") && !part.contains("/");
            if (!mandatory && !NICE.matcher(part).find()) continue;
            patterns.forEach((word,pattern) -> {
                if (pattern.matcher(part).find()) (mandatory ? required : preferred).add(normalize(word));
            });
        }
        preferred.removeAll(required);
        Set<String> matched = new TreeSet<>(required);
        matched.addAll(preferred);
        matched.retainAll(skills);
        Set<String> missing = new TreeSet<>(required);
        missing.removeAll(skills);
        if (skills.isEmpty()) missing.clear();
        job.setMatchedSkills(List.copyOf(matched));
        job.setMissingSkills(List.copyOf(missing));
        double score = 0, weight = 0;
        if ((!required.isEmpty() || !preferred.isEmpty()) && !skills.isEmpty()) {
            double requiredWeight = preferred.isEmpty() ? 1 : required.isEmpty() ? 0 : .8;
            score += 60 * (requiredWeight * overlap(required,skills) + (1-requiredWeight) * overlap(preferred,skills));
            weight += 60;
        }
        Integer minimum = job.getMinimumMonths();
        var years = YEARS.matcher(description);
        if (minimum == null && years.find())
            minimum = 12 * Integer.parseInt(years.group(1) == null ? years.group(2) : years.group(1));
        if (minimum != null && minimum > 0 && profile.getExperienceInMonths() != null) {
            score += 20 * Math.clamp(profile.getExperienceInMonths() / (double) minimum,0,1);
            weight += 20;
        }
        String title = Objects.toString(job.getJobTitle(),"").toLowerCase(Locale.ROOT);
        Set<String> tokens = role(title);
        var best = Stream.concat(profile.getSuitableRoles().stream(),Stream.ofNullable(profile.getDesignation()))
                .map(this::role).filter(r -> !r.isEmpty()).mapToDouble(r -> overlap(tokens,r)).max();
        if (!tokens.isEmpty() && best.isPresent()) {
            score += 15 * best.getAsDouble();
            weight += 15;
        }
        int jobLevel = level(title), seniority = level(Objects.toString(profile.getSeniority(),"").toLowerCase(Locale.ROOT));
        if (jobLevel > 0 && seniority > 0) {
            score += 5 * Math.max(0,1 - .5 * Math.abs(jobLevel-seniority));
            weight += 5;
        }
        String location = profile.getPreferredLocation();
        if (location != null && !location.isBlank() && (job.getCity()!=null || Boolean.TRUE.equals(job.getRemote()))) {
            String city = Objects.toString(job.getCity(),"").toLowerCase(Locale.ROOT);
            boolean compatible = Arrays.stream(location.toLowerCase(Locale.ROOT).split("[,;]"))
                    .map(String::strip).filter(place -> !place.isBlank())
                    .anyMatch(place -> city.contains(place) || (place.equals("remote") && Boolean.TRUE.equals(job.getRemote())));
            if (compatible || !Boolean.TRUE.equals(job.getRemote())) {
                if (compatible) score += 5;
                weight += 5;
            }
        }
        job.setMatchScore(weight == 0 ? null : Math.round(1000 * score / weight) / 10.0);
    }

    private double overlap(Set<String> target, Set<String> candidate) {
        return target.isEmpty() ? 0 : target.stream().filter(candidate::contains).count() / (double)target.size();
    }
}
