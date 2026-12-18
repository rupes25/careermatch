# CareerMatchAI

React, Vite, Spring Boot 4, Java 21 and PostgreSQL. Private resume versions live in S3. Apache Tika reads PDF, DOC and DOCX files. Gemini structures professional information after consent. JSearch supplies listings on demand and Java ranks them.

## Run locally

Install Java 21, Node.js 24 with npm and PostgreSQL. Create a database for the app and grant its user permission to create the tables on first run. Use a private S3 bucket with permissions for GetObject, PutObject and DeleteObject under resumes/. Enable a Gemini model and a RapidAPI JSearch subscription if using live providers. Live operations may consume billable credits.

1. Copy [backend/.env.example](backend/.env.example) to `backend/src/.env` **only if the local file does not already exist**. Populate the local values. Generate an independent signing secret using a password manager or `openssl rand -base64 48`. Use plain property values without surrounding quotes. Spring also accepts environment variables. The app searches for the ignored file when run from the repository root or backend folder.
2. Start the API in one PowerShell terminal.

```powershell
Set-Location backend
.\mvnw.cmd spring-boot:run
```

3. Start Vite in another terminal from the project root.

```powershell
Set-Location frontend
npm.cmd ci
npm.cmd run dev
```

Open [the local app](http://localhost:5173). Stick to the same hostname for both processes. On Unix use `./mvnw` and `npm`. To change the API location copy [frontend/.env.example](frontend/.env.example) to `frontend/.env.local` and change `VITE_API_URL`. This is a public build-time variable and must end in `/api`.

## Configuration

| Variable | Meaning |
|---|---|
| DB_URL, DB_USERNAME, DB_PASSWORD | PostgreSQL JDBC connection. Require TLS for remote connections. |
| JWT_SECRET | Random HMAC signing key with at least 32 bytes of entropy. Rotation invalidates active sessions. |
| PORT, FRONTEND_ORIGIN | Defaults are 8081 and http://localhost:5173. Use the exact origin without a trailing slash. |
| COOKIE_SECURE | Defaults to true. Set false only for local HTTP. |
| DB_INIT | Defaults to always. Set never after separately applying the reviewed schema in production. |
| AWS_REGION, S3_BUCKET | Region and private bucket. Default region is ap-southeast-2. |
| AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY | Optional local credentials. Prefer the SDK default credential chain with an IAM role or profile. Supply temporary credentials including AWS_SESSION_TOKEN through the process environment. |
| GEMINI_API_KEY, GEMINI_MODEL | Google API key and an enabled generateContent model. Default model is gemini-3.5-flash. |
| JSEARCH_API_KEY, JOBS_ENABLED | RapidAPI JSearch subscription key. Disable new requests with false. |
| JOBS_COUNTRY, JOBS_MAX_KEYWORDS | Default country in (India), two distinct queries per search, configurable from one to three. |
| JOBS_FRESHNESS, JOBS_COOLDOWN | Default 24h reuse and 15m minimum between searches for the same user and version, including failures. |
| JOBS_DAILY_LIMIT | Shared JSearch request cap per database calendar day, default 50. Configure below plan allowance. A provider 429 pauses new requests. |

Never commit local configuration, request logs, resumes, database exports or signed links. In a checkout that previously tracked credentials, rotate exposed credentials even after replacing the current file.

## API and storage

All paths start with `/api`. Clients send credentials and, for unsafe methods, first fetch `GET /auth/csrf` and send the returned token as `X-XSRF-TOKEN` with the same cookie jar. Login and registration issue an HttpOnly SameSite=Lax JWT cookie for one hour. Logout clears it. A copied token remains valid until expiry. Prefer a same-origin HTTPS proxy in production.

| Method and path | Behavior |
|---|---|
| POST /auth/register, /auth/login, /auth/logout | Create account, authenticate, clear session |
| GET /auth/me | Signed-in account |
| POST /auth/resume | Multipart resume and consent=true for the first upload |
| PUT /auth/resume | Multipart replacement with consent=true and version equal to current resumeId |
| GET /auth/resume | Current metadata, state, analysis and 15-minute signed view/download URLs. 404 means no file. |
| GET /auth/resume/analysis | Persisted profile for the current version |
| POST /auth/resume/analyze | Consent and version query parameters. Analyze a legacy file or retry a failed one. |
| POST /jobs/recommended | Return fresh stored matches or run a metered search |
| GET /jobs/recommended, /jobs/search?query= | Read current stored recommendations or search within them |
| POST /jobs/refresh | Request a new search subject to quota and cooldown |
| GET /jobs/{id} | Read a recommended, saved or tracked job by internal UUID |
| GET /jobs/saved, /jobs/applications | Current user's collections |
| PUT or DELETE /jobs/saved/{id} | Save or unsave |
| PUT or DELETE /jobs/applications/{id} | Confirm submission or remove tracking |
| PATCH /jobs/applications/{id} | JSON status of APPLIED, INTERVIEW_SCHEDULED, UNDER_REVIEW, REJECTED, OFFER_RECEIVED or WITHDRAWN |

[The SQL script](backend/src/main/resources/schema.sql) initializes PostgreSQL before Hibernate validation. It adds columns and indexes without dropping existing rows. JPA handles users, resumes, analyses and legacy element collections. JobRepository uses Spring JDBC on the same data source for atomic PostgreSQL upserts, quota checks and owner-scoped joins. Job listings use a unique provider identifier. Matches reference the user's resume version. Saves and applications use separate user/job composite keys and survive replacements.

The server validates a maximum of 3 MB and detects the file type from bytes. Text extraction runs before uploading, with two parser workers, a bounded queue, a 12-second deadline and a 60,000-character limit. Scans without text, encrypted or excessively complex files may require a new document. The deadline cancels work cooperatively. An uploaded version becomes current after S3 storage and database commit. A failed metadata save triggers best-effort object cleanup. Old versions are retained. Reconcile unreferenced objects against database keys before removal, particularly after crashes.

Analysis uses PROCESSING, READY or FAILED. Older files start as PENDING. After two minutes a stranded processing attempt is eligible for retry. A failed analysis keeps the stored file and never uses earlier recommendations. Retrying normally reuses extracted text. The service strips recognizable contact details, checks facts against text, and stores validated JSON. Redaction and extraction are imperfect. Users should verify results and avoid sensitive information. Roles and keywords are suggestions. Current location is not assumed to be a preference.

The score combines required and preferred skills (60), experience (20), role (15), seniority (5) and explicit location preferences when comparable (5 additional weight). Available weights are renormalized. Unknown scores remain unset. This is an estimate, not a hiring prediction. Only the first provider result page per keyword is fetched. Load More, sorting and filters work locally. Expired results are excluded from recommendations. Saved and tracked records remain readable. A new search can consume credits even if it returns no results.

## Verification

Use a separate test database for automated tests. Set DB_URL, DB_USERNAME and DB_PASSWORD accordingly. Standard backend tests use transactions and stub external providers. Building still initializes the database schema.

```powershell
Set-Location backend
.\mvnw.cmd clean package
Set-Location ../frontend
npm.cmd ci
npm.cmd run lint
npm.cmd run build
```

For the Chrome workflow install Chrome and set QA_DB_URL, QA_DB_USERNAME and QA_DB_PASSWORD to a **disposable PostgreSQL database**. The suite commits synthetic users, files and tracking records there. Never point it at application data. Run after packaging and installing the frontend dependencies.

```powershell
Set-Location qa
npm.cmd ci
npm.cmd test
```

The suite starts the JAR on 18081, local in-memory provider fixtures on 18990 and a production frontend preview on 15173. It generates synthetic PDFs, checks cookie auth, desktop and mobile navigation, replacement, recommendation reuse, filtering, saves, application confirmation, status updates and failure recovery. The test intercepts external employer navigation. Screenshots in qa are ignored. Fixtures are excluded from both application builds.

## Deployment checklist

- Back up PostgreSQL. Apply schema.sql once as a migration role, then run with DB_INIT=never and restrict the runtime role. Rehearse restore, upgrades and concurrent access in staging.
- Run the packaged JAR with deployment-managed secrets. Serve frontend/dist with an index.html fallback for browser routes, HTTPS and no caching of authenticated API responses. Forward /api to Spring. Allow at least 4 MB request bodies and sufficient proxy timeouts for analysis. Use an exact HTTPS frontend origin and secure cookies.
- Keep the bucket private with encryption and least privilege. Restrict access to extracted text and historical versions. Define retention, removal, consent, backups and incident handling before accepting real documents. Review the informational privacy and terms pages for your organization.
- Validate provider entitlements, data processing conditions, attribution, redistribution and retention for your subscription and source listings. See [OpenWeb Ninja terms](https://www.openwebninja.com/terms), [JSearch documentation](https://www.openwebninja.com/api/jsearch/docs) and [Gemini terms](https://ai.google.dev/gemini-api/terms). No live entitlement check is performed by the test harness.
- Set provider-side spend limits and rate limits at the HTTP edge for registration, login, uploads and analysis. Use resource limits, access-controlled monitoring without tokens or document contents and a production dependency scan. Test real provider integration in staging with explicit consent and a budget before release.
