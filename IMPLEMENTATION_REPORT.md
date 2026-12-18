# CareerMatchAI implementation report

December 18, 2026

## What works locally

The [setup and API guide](README.md) covers environment variables, run commands, all routes, test setup, and the deployment checklist. The Spring application and Vite frontend were started on ports 8081 and 5173. A clean build produced `backend/target/backend-0.0.1-SNAPSHOT.jar` and `frontend/dist`. No deployment, push or history rewrite was performed.

- Authentication uses an HttpOnly JWT cookie, request forgery protection on writes, an exact allowed frontend origin, authenticated route restoration and owner-scoped queries.
- The dashboard and resume viewer share backend-driven upload, update, consent, processing, retry, download and profile rendering. The overview shows the available contact details, summary, technical skills, work history, education, projects, certifications, achievements and roles. Empty sections stay hidden.
- The server detects content, bounds Tika extraction, stores an independent S3 key per version and compensates for failed database writes. A newly stored file can be retried after an analysis failure. Retained versions are excluded from the current recommendations.
- Job discovery is initiated on the protected jobs page. Searches, manual refresh, freshness checks, rate-limit backoff and budget enforcement run on the backend. Local filters and pagination operate on the loaded set. Java estimates relevance using available signals and normalizes aliases.
- Employers receive no automatic submissions. Users confirm applications separately, then manage the six tracking states. Saved and tracked jobs are independent of resume versions.
- The landing page keeps its branding and no longer presents hardcoded listings. Unimplemented navigation and inactive sign-in controls were removed. This work does not add an email password reset service.

## Data changes

The [SQL initialization file](backend/src/main/resources/schema.sql) adds resume text, status, consent and recommendation timestamps plus the owner/version index. It adds the analysis and collection tables, structured profile JSON, job listings, matches, saves, applications, request history and daily quota accounting. Hibernate validates the JPA tables. Composite keys prevent duplicate saves, matches and application records. Application status values have a database check. Historical data was retained. Temporary Chrome test records were isolated and removed.

## Final checks

| Check | Result |
|---|---|
| Maven wrapper clean package | Passed. Eight tests, zero failures, errors or skips |
| Frontend ESLint and Vite production build | Passed |
| npm audit --omit=dev | Zero reported production frontend vulnerabilities at check time |
| git diff --check | Passed |
| Running development servers | Frontend 200, CSRF endpoint 200, protected saved jobs without login 401 |
| Desktop, tablet and phone widths | Chrome workflow passed with a production frontend build and the packaged API |
| PostgreSQL | Real database, including schema initialization, transaction tests, re-login persistence and isolated browser data |
| Tika | Synthetic PDF in browser workflow and generated DOCX in Java integration tests. Incorrect extensions, invalid bytes and size rejected |
| External integrations | Local Gemini and JSearch HTTP fixtures and simulated S3. No paid provider calls made by the suite |

The [backend workflow tests](backend/src/test/java/com/backend/WorkflowTests.java) cover owner isolation, consent, invalid tokens, file detection, redaction, malformed analysis, retry, storage failure, ranking, quota errors, saved-job idempotency, tracking and version changes. The [Chrome suite](qa/browser.cjs) covers protected navigation, registration, login, logout, update button persistence, loading, preview and download, filtering, sorting, pagination, employer navigation, explicit confirmation, status persistence, refresh throttling, updated recommendations and analysis failure. Provider counts are asserted to detect early or repeated queries.

## Before public release

1. Rotate the database password that was present in tracked configuration. The signing key was replaced locally. Replace any previously deployed copies and invalidate prior sessions. Removing plaintext from the current file does not remove older Git revisions. Only placeholder templates should be committed.
2. Test the intended AWS role and bucket policy, Gemini model access, provider limits and actual JSearch payloads in staging with synthetic documents. The current builds have not been tested against live providers. A legacy DOC file and a browser process restart with a persistent cookie store were not exercised.
3. Check privacy notices and data retention for the intended deployment, including old versions and extracted text. Confirm third-party terms and plan-specific rights before retaining real job content. See [OpenWeb Ninja terms](https://www.openwebninja.com/terms) and [JSearch API documentation](https://www.openwebninja.com/api/jsearch/docs).
4. Configure TLS, secrets, provider spend controls, auth and upload rate limits, database backups, alerts and resource limits. Tika runs in-process and cancellation is cooperative. Redaction, name recognition, AI extraction and requirement matching are heuristic. They can miss data or classify it incorrectly.
5. Work with a reviewed retention process. Old S3 versions remain private. A crash between object storage and database commit may require reconciliation. Searches use bounded first-page results and do not exhaust all external listings. Expired listings are filtered when the source reports expiry. A working HTTPS link does not establish employer legitimacy.

## File inventory

### Added

- [README.md](README.md)
- [backend/.env.example](backend/.env.example)
- [backend/src/main/java/com/backend/controllers/ApiErrors.java](backend/src/main/java/com/backend/controllers/ApiErrors.java)
- [backend/src/main/java/com/backend/dto/ApplicationReq.java](backend/src/main/java/com/backend/dto/ApplicationReq.java)
- [backend/src/main/java/com/backend/dto/RecommendationsRes.java](backend/src/main/java/com/backend/dto/RecommendationsRes.java)
- [backend/src/main/java/com/backend/repository/JobRepository.java](backend/src/main/java/com/backend/repository/JobRepository.java)
- [backend/src/main/resources/schema.sql](backend/src/main/resources/schema.sql)
- [backend/src/test/java/com/backend/WorkflowTests.java](backend/src/test/java/com/backend/WorkflowTests.java)
- [frontend/.env.example](frontend/.env.example)
- [frontend/src/pages/Info.jsx](frontend/src/pages/Info.jsx)
- [frontend/src/pages/Jobs.jsx](frontend/src/pages/Jobs.jsx)
- [frontend/src/pages/ResumeDashboard.jsx](frontend/src/pages/ResumeDashboard.jsx)
- [frontend/src/pages/Workspace.css](frontend/src/pages/Workspace.css)
- [frontend/src/pages/useResume.js](frontend/src/pages/useResume.js)
- [qa/.gitignore](qa/.gitignore)
- [qa/browser.cjs](qa/browser.cjs)
- [qa/package-lock.json](qa/package-lock.json)
- [qa/package.json](qa/package.json)
- [qa/provider-fixture.cjs](qa/provider-fixture.cjs)
- [qa/run.cjs](qa/run.cjs)
- [IMPLEMENTATION_REPORT.md](IMPLEMENTATION_REPORT.md)

### Modified

- [backend/pom.xml](backend/pom.xml)
- [backend/src/main/java/com/backend/config/GeminiConfig.java](backend/src/main/java/com/backend/config/GeminiConfig.java)
- [backend/src/main/java/com/backend/config/S3Config.java](backend/src/main/java/com/backend/config/S3Config.java)
- [backend/src/main/java/com/backend/controllers/JobController.java](backend/src/main/java/com/backend/controllers/JobController.java)
- [backend/src/main/java/com/backend/controllers/ResumeController.java](backend/src/main/java/com/backend/controllers/ResumeController.java)
- [backend/src/main/java/com/backend/controllers/UserController.java](backend/src/main/java/com/backend/controllers/UserController.java)
- [backend/src/main/java/com/backend/dto/JobSearchRes.java](backend/src/main/java/com/backend/dto/JobSearchRes.java)
- [backend/src/main/java/com/backend/dto/LoginReq.java](backend/src/main/java/com/backend/dto/LoginReq.java)
- [backend/src/main/java/com/backend/dto/RegisterReq.java](backend/src/main/java/com/backend/dto/RegisterReq.java)
- [backend/src/main/java/com/backend/dto/ResumeAnalysisRes.java](backend/src/main/java/com/backend/dto/ResumeAnalysisRes.java)
- [backend/src/main/java/com/backend/dto/ResumeViewRes.java](backend/src/main/java/com/backend/dto/ResumeViewRes.java)
- [backend/src/main/java/com/backend/entity/Resume.java](backend/src/main/java/com/backend/entity/Resume.java)
- [backend/src/main/java/com/backend/entity/ResumeAnalysis.java](backend/src/main/java/com/backend/entity/ResumeAnalysis.java)
- [backend/src/main/java/com/backend/security/CorsConfig.java](backend/src/main/java/com/backend/security/CorsConfig.java)
- [backend/src/main/java/com/backend/security/JwtAuthenticationFilter.java](backend/src/main/java/com/backend/security/JwtAuthenticationFilter.java)
- [backend/src/main/java/com/backend/security/JwtService.java](backend/src/main/java/com/backend/security/JwtService.java)
- [backend/src/main/java/com/backend/security/SecurityConfig.java](backend/src/main/java/com/backend/security/SecurityConfig.java)
- [backend/src/main/java/com/backend/service/JobMatchingService.java](backend/src/main/java/com/backend/service/JobMatchingService.java)
- [backend/src/main/java/com/backend/service/JobSearchService.java](backend/src/main/java/com/backend/service/JobSearchService.java)
- [backend/src/main/java/com/backend/service/ResumeAnalysisService.java](backend/src/main/java/com/backend/service/ResumeAnalysisService.java)
- [backend/src/main/java/com/backend/service/ResumeParser.java](backend/src/main/java/com/backend/service/ResumeParser.java)
- [backend/src/main/java/com/backend/service/ResumeService.java](backend/src/main/java/com/backend/service/ResumeService.java)
- [backend/src/main/java/com/backend/service/UserService.java](backend/src/main/java/com/backend/service/UserService.java)
- [backend/src/main/resources/application.properties](backend/src/main/resources/application.properties)
- [backend/src/test/java/com/backend/BackendApplicationTests.java](backend/src/test/java/com/backend/BackendApplicationTests.java)
- [frontend/.gitignore](frontend/.gitignore)
- [frontend/src/App.jsx](frontend/src/App.jsx)
- [frontend/src/Config/ProtectedRoute.jsx](frontend/src/Config/ProtectedRoute.jsx)
- [frontend/src/api/axios.js](frontend/src/api/axios.js)
- [frontend/src/common/Dashboard.jsx](frontend/src/common/Dashboard.jsx)
- [frontend/src/common/Login.jsx](frontend/src/common/Login.jsx)
- [frontend/src/common/Signup.jsx](frontend/src/common/Signup.jsx)
- [frontend/src/context/AuthProvider.jsx](frontend/src/context/AuthProvider.jsx)
- [frontend/src/pages/Home.jsx](frontend/src/pages/Home.jsx)
- [frontend/src/pages/Resume.jsx](frontend/src/pages/Resume.jsx)

### Local only

The existing ignored `backend/src/.env` gained the local database settings, S3 region and bucket, a fresh signing secret and a development cookie setting. Local QA screenshots, dependency directories and build outputs are ignored.
