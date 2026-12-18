package com.backend.repository;

import com.backend.dto.JobSearchRes;
import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.databind.ObjectMapper;

import java.sql.Timestamp;
import java.time.Duration;
import java.time.Instant;
import java.util.*;

@Repository
@RequiredArgsConstructor
public class JobRepository {
    private final JdbcTemplate db;
    private final ObjectMapper json;
    public enum View { RECOMMENDED, SAVED, APPLICATIONS, ALL }

    public Instant refreshed(UUID resume) {
        var ts = db.queryForObject("select jobs_refreshed_at from resumes where id=?",Timestamp.class,resume);
        return ts == null ? null : ts.toInstant();
    }

    // Atomic admission across tabs and instances, even when the provider returns an error.
    public boolean claim(UUID user, UUID resume, Duration cooldown) {
        return db.update("""
            insert into job_requests(user_id,resume_id,requested_at) values (?,?,now())
            on conflict(user_id) do update set requested_at=now(),resume_id=excluded.resume_id
            where job_requests.requested_at < now() - (? * interval '1 second')
               or job_requests.resume_id <> excluded.resume_id
            """, user,resume,Math.max(60,cooldown.toSeconds())) == 1;
    }

    public boolean reserveRequest(int limit) {
        if (limit < 1) return false;
        return db.update("""
                insert into job_quota(usage_day,requests) values (current_date,1)
                on conflict(usage_day) do update set requests=job_quota.requests+1
                where job_quota.requests < ? and (job_quota.blocked_until is null or job_quota.blocked_until<=now())
                """,limit)==1;
    }

    public void pause(long seconds) {
        db.update("update job_quota set blocked_until=now() + (? * interval '1 second') where usage_day=current_date",
                Math.clamp(seconds,60,86400));
    }

    @Transactional
    public void replace(UUID user, UUID version, List<JobSearchRes> jobs) {
        db.queryForObject("select id from users where id=? for update", UUID.class,user);
        UUID latest = db.queryForObject("select id from resumes where user_id=? order by created_at desc limit 1",
                UUID.class,user);
        if (!version.equals(latest)) throw new org.springframework.web.server.ResponseStatusException(
                org.springframework.http.HttpStatus.CONFLICT,"Your resume changed. Reload jobs.");
        db.update("delete from job_matches where resume_id=?",version);
        // Consistent lock order for concurrent users with overlapping results.
        for (var job : jobs.stream().sorted(Comparator.comparing(JobSearchRes::getJobId)).toList()) {
            tools.jackson.databind.node.ObjectNode listing = json.valueToTree(job);
            listing.remove("matchScore");
            listing.remove("matchedSkills");
            listing.remove("missingSkills");
            UUID id = db.queryForObject("""
                    insert into job_listings(id,external_id,listing,expires_at) values(?,?,?,?)
                    on conflict(external_id) do update set listing=excluded.listing,
                        updated_at=now(),expires_at=excluded.expires_at returning id
                    """, UUID.class,UUID.randomUUID(),job.getJobId(),json.writeValueAsString(listing),
                    job.getExpiresAt()==null ? null : Timestamp.from(job.getExpiresAt()));
            db.update("insert into job_matches(resume_id,job_id,score,matched,missing) values(?,?,?,?,?)",
                    version,id,job.getMatchScore(),json.writeValueAsString(job.getMatchedSkills()),
                    json.writeValueAsString(job.getMissingSkills()));
        }
        db.update("update resumes set jobs_refreshed_at=now() where id=?",version);
    }

    private static final String SELECT = """
        select j.id,j.listing,j.expires_at,m.score,m.matched,m.missing,s.saved_at,a.status,a.applied_at,a.updated_at
        from job_listings j
        left join job_matches m on m.job_id=j.id and m.resume_id=(
          select id from resumes where user_id=? order by created_at desc limit 1)
        left join saved_jobs s on s.job_id=j.id and s.user_id=?
        left join job_applications a on a.job_id=j.id and a.user_id=?
        where (m.job_id is not null or s.job_id is not null or a.job_id is not null)
        """;

    public List<JobSearchRes> list(UUID user, View view, UUID id) {
        String filter = switch(view) {
            case RECOMMENDED -> " and m.job_id is not null and (j.expires_at is null or j.expires_at>now()) order by m.score desc nulls last,j.id";
            case SAVED -> " and s.saved_at is not null order by s.saved_at desc";
            case APPLICATIONS -> " and a.status is not null order by a.updated_at desc";
            case ALL -> " and j.id=?";
        };
        Object[] params = view==View.ALL ? new Object[]{user,user,user,id} : new Object[]{user,user,user};
        return db.query(SELECT+filter,(rs,row) -> {
            var job = json.readValue(rs.getString("listing"),JobSearchRes.class);
            job.setId(rs.getObject("id", UUID.class));
            job.setMatchScore(rs.getObject("score",Double.class));
            job.setMatchedSkills(skills(rs.getString("matched")));
            job.setMissingSkills(skills(rs.getString("missing")));
            job.setSaved(rs.getTimestamp("saved_at") != null);
            job.setApplicationStatus(rs.getString("status"));
            if (job.getApplicationStatus()!=null) {
                job.setAppliedAt(rs.getTimestamp("applied_at").toInstant());
                job.setUpdatedAt(rs.getTimestamp("updated_at").toInstant());
            }
            job.setExpired(job.getExpiresAt()!=null && !job.getExpiresAt().isAfter(Instant.now()));
            return job;
        },params);
    }

    private List<String> skills(String value) {
        return value == null ? List.of() : Arrays.asList(json.readValue(value,String[].class));
    }

    public void save(UUID user, UUID job) {
        db.update("insert into saved_jobs(user_id,job_id) values(?,?) on conflict do nothing",user,job);
    }

    public void unsave(UUID user, UUID job) {
        db.update("delete from saved_jobs where user_id=? and job_id=?",user,job);
    }

    public void apply(UUID user, UUID job) {
        db.update("insert into job_applications(user_id,job_id,status) values(?,?,'APPLIED') on conflict do nothing",user,job);
    }

    public boolean update(UUID user, UUID job, String status) {
        return db.update("update job_applications set status=?,updated_at=now() where user_id=? and job_id=?",
                status,user,job)==1;
    }

    public void remove(UUID user, UUID job) {
        db.update("delete from job_applications where user_id=? and job_id=?",user,job);
    }
}
