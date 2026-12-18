CREATE TABLE IF NOT EXISTS users (
 id uuid PRIMARY KEY, full_name varchar(30) NOT NULL, email varchar(255) UNIQUE NOT NULL,
 password varchar(255) NOT NULL, created_at timestamp NOT NULL, updated_at timestamp NOT NULL
);
CREATE TABLE IF NOT EXISTS resumes (
 id uuid PRIMARY KEY, user_id uuid NOT NULL REFERENCES users(id), file_name varchar(255) NOT NULL,
 s3_key varchar(255) UNIQUE NOT NULL, file_size bigint NOT NULL, content_type varchar(255), created_at timestamp
);
ALTER TABLE resumes ADD COLUMN IF NOT EXISTS extracted_text text;
ALTER TABLE resumes ADD COLUMN IF NOT EXISTS analysis_status varchar(32);
ALTER TABLE resumes ADD COLUMN IF NOT EXISTS consent_at timestamptz;
ALTER TABLE resumes ADD COLUMN IF NOT EXISTS jobs_refreshed_at timestamptz;
CREATE INDEX IF NOT EXISTS resume_owner_version ON resumes(user_id,created_at DESC);
CREATE TABLE IF NOT EXISTS resume_analysis (
 id uuid PRIMARY KEY, resume_id uuid NOT NULL UNIQUE REFERENCES resumes(id),
 experience_in_months integer, seniority varchar(255), education varchar(255), created_at timestamp
);
ALTER TABLE resume_analysis ADD COLUMN IF NOT EXISTS profile_json text;
CREATE TABLE IF NOT EXISTS resume_analysis_skills (
 resume_analysis_id uuid NOT NULL REFERENCES resume_analysis(id), skills varchar(255)
);
CREATE TABLE IF NOT EXISTS resume_analysis_suitable_roles (
 resume_analysis_id uuid NOT NULL REFERENCES resume_analysis(id), suitable_roles varchar(255)
);
CREATE TABLE IF NOT EXISTS resume_analysis_search_keywords (
 resume_analysis_id uuid NOT NULL REFERENCES resume_analysis(id), search_keywords varchar(255)
);

CREATE TABLE IF NOT EXISTS job_listings (
 id uuid PRIMARY KEY, external_id varchar(512) UNIQUE NOT NULL, listing text NOT NULL,
 updated_at timestamptz NOT NULL DEFAULT now(), expires_at timestamptz
);
CREATE TABLE IF NOT EXISTS job_matches (
 resume_id uuid NOT NULL REFERENCES resumes(id), job_id uuid NOT NULL REFERENCES job_listings(id),
 score double precision, matched text NOT NULL, missing text NOT NULL,
 created_at timestamptz NOT NULL DEFAULT now(), PRIMARY KEY(resume_id,job_id)
);
CREATE INDEX IF NOT EXISTS matches_by_score ON job_matches(resume_id,score DESC);
CREATE TABLE IF NOT EXISTS saved_jobs (
 user_id uuid NOT NULL REFERENCES users(id), job_id uuid NOT NULL REFERENCES job_listings(id),
 saved_at timestamptz NOT NULL DEFAULT now(), PRIMARY KEY(user_id,job_id)
);
CREATE TABLE IF NOT EXISTS job_applications (
 user_id uuid NOT NULL REFERENCES users(id), job_id uuid NOT NULL REFERENCES job_listings(id),
 status varchar(32) NOT NULL CHECK (status IN ('APPLIED','INTERVIEW_SCHEDULED','UNDER_REVIEW','REJECTED','OFFER_RECEIVED','WITHDRAWN')),
 applied_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY(user_id, job_id)
);
CREATE TABLE IF NOT EXISTS job_requests (
 user_id uuid PRIMARY KEY REFERENCES users(id), requested_at timestamptz NOT NULL, resume_id uuid NOT NULL REFERENCES resumes(id)
);

CREATE TABLE IF NOT EXISTS job_quota (
 usage_day date PRIMARY KEY, requests integer NOT NULL, blocked_until timestamptz
);
