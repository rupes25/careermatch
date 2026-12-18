package com.backend.service;

import com.backend.dto.*;
import com.backend.repository.JobRepository;
import com.backend.repository.JobRepository.View;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientResponseException;
import org.springframework.web.server.ResponseStatusException;
import tools.jackson.databind.JsonNode;

import java.net.URI;
import java.time.*;
import java.util.*;

import static org.springframework.http.HttpStatus.*;

@Service
public class JobSearchService {
    private final RestClient client;
    private final JobRepository jobs;
    private final ResumeService resumes;
    private final ResumeAnalysisService profiles;
    private final JobMatchingService matching;
    @Value("${jobs.freshness}") private Duration freshness;
    @Value("${jobs.cooldown}") private Duration cooldown;
    @Value("${jobs.max-keywords}") private int maxKeywords;
    @Value("${jobs.country}") private String country;
    @Value("${jobs.daily-limit}") private int dailyLimit;
    @Value("${jobs.enabled}") private boolean enabled;
    @Value("${jsearch.api.key}") private String key;

    public JobSearchService(@Qualifier("jobApiClient") RestClient client, JobRepository jobs,
                            ResumeService resumes, ResumeAnalysisService profiles, JobMatchingService matching) {
        this.client=client;
        this.jobs=jobs;
        this.resumes=resumes;
        this.profiles=profiles;
        this.matching=matching;
    }

    public RecommendationsRes recommendations(UUID user, boolean fetch, boolean refresh) {
        var resume = resumes.current(user);
        var id = resume.getId();
        var profile = profiles.read(id);
        if (profile == null || !"READY".equals(resume.getAnalysisStatus()))
            throw new ResponseStatusException(CONFLICT,"Analyze your resume before finding jobs.");
        Instant last = jobs.refreshed(id);
        String warning = null;
        if (fetch && (refresh || last == null || last.plus(freshness).isBefore(Instant.now()))) {
            var queries = profile.getSearchKeywords().stream().map(String::strip)
                    .filter(s -> s.matches("[\\p{L}0-9+#. /-]{2,80}"))
                    .map(s -> s.toLowerCase(Locale.ROOT)).distinct().limit(Math.clamp(maxKeywords,1,3)).toList();
            if (queries.isEmpty()) throw new ResponseStatusException(UNPROCESSABLE_ENTITY,"No usable job keywords were found.");
            try {
                if (!enabled || key.isBlank()) throw new ResponseStatusException(SERVICE_UNAVAILABLE,"Job search is not configured.");
                if (!jobs.claim(user,id,cooldown))
                    throw new ResponseStatusException(TOO_MANY_REQUESTS,"Search recently requested. Please wait before refreshing.");
                Map<String,JobSearchRes> unique = new LinkedHashMap<>();
                for (String query : queries) {
                    for (var job : searchJobs(query)) unique.putIfAbsent(job.getJobId(),job);
                }
                var listings = new ArrayList<>(unique.values());
                listings.forEach(job -> matching.calculateMatch(job,profile));
                jobs.replace(user,id,listings);
                last=jobs.refreshed(id);
            } catch (ResponseStatusException ex) {
                if (last == null) throw ex;
                warning = ex.getReason()+" Showing your last results.";
            }
        }
        var matches = jobs.list(user,View.RECOMMENDED,null);
        if (!resumes.current(user).getId().equals(id))
            throw new ResponseStatusException(CONFLICT,"Your resume changed. Reload jobs.");
        return new RecommendationsRes(id,last,matches,warning);
    }

    private List<JobSearchRes> searchJobs(String query) {
        if (!jobs.reserveRequest(dailyLimit))
            throw new ResponseStatusException(TOO_MANY_REQUESTS,"Job search budget reached. Please try later.");
        JsonNode response;
        try {
            response = client.get().uri(b -> b.path("/search-v2").queryParam("query","{query}")
                    .queryParam("country",country).queryParam("date_posted","week").build(query))
                    .retrieve().body(JsonNode.class);
        } catch (RestClientResponseException e) {
            if (e.getStatusCode().value()==429) {
                long seconds = 900;
                String delay = e.getResponseHeaders()==null ? null : e.getResponseHeaders().getFirst("Retry-After");
                if (delay!=null && delay.matches("[0-9]{1,8}")) seconds = Long.parseLong(delay);
                jobs.pause(seconds);
                throw new ResponseStatusException(TOO_MANY_REQUESTS,"Job provider quota reached. Try later.");
            }
            throw unavailable();
        } catch (RuntimeException ex) { throw unavailable(); }
        if (response == null || !"OK".equals(response.path("status").asString(""))) throw unavailable();
        JsonNode data = response.path("data");
        JsonNode results = data.isArray() ? data : data.path("jobs");
        if (!results.isArray()) throw unavailable();
        List<JobSearchRes> listings = new ArrayList<>();
        for (JsonNode node : results) {
            String external = string(node,"job_id");
            String title = string(node,"job_title");
            if (external == null || external.length()>512 || title == null) continue;
            var j = new JobSearchRes();
            j.setJobId(external);
            j.setJobTitle(title);
            j.setCompanyName(string(node,"employer_name"));
            j.setCompanyLogo(link(string(node,"employer_logo")));
            j.setCity(Optional.ofNullable(string(node,"job_city")).orElse(string(node,"job_location")));
            j.setCountry(string(node,"job_country"));
            j.setEmploymentType(string(node,"job_employment_type"));
            j.setDescription(string(node,"job_description"));
            if (node.path("job_is_remote").isBoolean()) j.setRemote(node.path("job_is_remote").asBoolean());
            String mode = string(node,"job_work_mode");
            j.setWorkMode(Boolean.TRUE.equals(j.getRemote()) ? "Remote" : mode);
            j.setApplyLink(link(string(node,"job_apply_link")));
            if (j.getApplyLink()==null && node.path("apply_options").isArray()) {
                for (var option : node.path("apply_options")) {
                    j.setApplyLink(link(string(option,"apply_link")));
                    if (j.getApplyLink()!=null) break;
                }
            }
            j.setPostedAt(date(node,"job_posted_at"));
            j.setExpiresAt(date(node,"job_offer_expiration"));
            if (node.path("job_is_expired").asBoolean(false)) j.setExpiresAt(Instant.now());
            String salary = string(node,"job_salary");
            String min = string(node,"job_min_salary"), max = string(node,"job_max_salary");
            if (salary==null && (min!=null || max!=null)) {
                salary = (Objects.toString(string(node,"job_salary_currency"),"")+" "+
                        (min==null?"Up to "+max:max==null?"From "+min:min+" – "+max)+" "+
                        Objects.toString(string(node,"job_salary_period"),"")).strip();
            }
            j.setSalary(salary);
            j.setRequiredSkills(strings(node.path("job_required_skills")));
            j.setPreferredSkills(strings(node.path("job_preferred_skills")));
            int months = node.path("job_required_experience").path("required_experience_in_months").asInt(-1);
            if (months>0) j.setMinimumMonths(months);
            listings.add(j);
            if (listings.size()>=50) break;
        }
        if (!results.isEmpty() && listings.isEmpty()) throw unavailable();
        return listings;
    }

    private ResponseStatusException unavailable() {
        return new ResponseStatusException(BAD_GATEWAY,"Job search unavailable. Please retry later.");
    }

    private List<String> strings(JsonNode node) {
        List<String> list = new ArrayList<>();
        if (node.isArray()) for (var item : node)
            if (item.isString() && item.asString().length()<=100) list.add(item.asString());
        return list;
    }

    private String string(JsonNode node, String field) {
        String value = node.path(field).asString(null);
        if (value==null || value.isBlank()) return null;
        return value.substring(0,Math.min(30000,value.length())).replace("\0","");
    }

    private Instant date(JsonNode node,String prefix) {
        try {
            long timestamp = node.path(prefix+"_timestamp").asLong(0);
            if (timestamp > 0) return Instant.ofEpochSecond(timestamp);
            return Instant.parse(node.path(prefix+"_datetime_utc").asString(""));
        } catch (DateTimeException invalid) { return null; }
    }

    public static boolean validUrl(String value) {
        if (value==null || value.length()>4096) return false;
        try {
            URI uri = URI.create(value);
            String host = uri.getHost();
            return "https".equalsIgnoreCase(uri.getScheme()) && uri.getUserInfo()==null && host!=null
                    && host.matches("(?i)[a-z0-9.-]+\\.[a-z]{2,}") && !host.endsWith(".local")
                    && !host.endsWith(".localhost") && (uri.getPort()==-1 || uri.getPort()==443);
        } catch (IllegalArgumentException invalid) { return false; }
    }

    private String link(String value) { return validUrl(value) ? value : null; }

    public List<JobSearchRes> list(UUID user, View view) { return jobs.list(user,view,null); }

    public JobSearchRes details(UUID user, UUID id) {
        return jobs.list(user,View.ALL,id).stream().findFirst()
                .orElseThrow(() -> new ResponseStatusException(NOT_FOUND,"Job not found."));
    }

    public void save(UUID user, UUID id) {
        if (details(user,id).isExpired()) throw new ResponseStatusException(GONE,"Listing expired.");
        jobs.save(user,id);
    }
    public void unsave(UUID user, UUID id) { jobs.unsave(user,id); }
    public void apply(UUID user, UUID id) {
        var job=details(user,id);
        if (job.isExpired() || !validUrl(job.getApplyLink())) throw new ResponseStatusException(GONE,"Application unavailable.");
        jobs.apply(user,id);
    }
    public void update(UUID user, UUID id, ApplicationReq req) {
        if (!jobs.update(user,id,req.getStatus().name())) throw new ResponseStatusException(NOT_FOUND,"Application not found.");
    }
    public void remove(UUID user, UUID id) { jobs.remove(user,id); }
}
