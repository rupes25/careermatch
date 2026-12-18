import { useEffect, useState } from "react";
import { Link, useOutletContext } from "react-router-dom";
import toast from "react-hot-toast";
import { jobsApi, message } from "../api/axios";

const titles = { recommended: "Find jobs", saved: "Saved jobs", applications: "Applications" };
const statuses = {
  APPLIED: "Applied", INTERVIEW_SCHEDULED: "Interview Scheduled", UNDER_REVIEW: "Under Review",
  REJECTED: "Rejected", OFFER_RECEIVED: "Offer Received", WITHDRAWN: "Withdrawn",
};
const defaults = { query: "", location: "", employment: "", remote: false, match: "", days: "", sort: "match" };
const locationOf = job => [job.job_city, job.job_country].filter(Boolean).join(", ");
const dateOf = timestamp => timestamp ? new Date(timestamp).toLocaleDateString() : "";
const posted = job => job.postedAt ? Date.parse(job.postedAt) : 0;

function Filters({ filter, jobs, change }) {
  const [open, setOpen] = useState(() => !window.matchMedia("(max-width: 580px)").matches);
  const field = key => ({ value: filter[key], onChange: e => change({ ...filter, [key]: e.target.value }) });
  const types = [...new Set(jobs.map(j => j.job_employment_type).filter(Boolean))];
  return (
    <section className="ch-panel">
      <button className="cm-filter-toggle" aria-expanded={open} aria-controls="job-filters" onClick={() => setOpen(!open)}>
        Filter loaded jobs <span aria-hidden="true">{open ? "\u2212" : "+"}</span>
      </button>
      <div id="job-filters" className="cm-filters" hidden={!open}>
        <label>Title or keyword<input type="search" {...field("query")} placeholder="Role, skill or company" /></label>
        <label>Location<input type="search" {...field("location")} placeholder="City or country" /></label>
        <label>Employment<select {...field("employment")}><option value="">All types</option>
          {types.map(type => <option key={type}>{type}</option>)}</select></label>
        <label>Minimum match<select {...field("match")}><option value="">Any score</option>
          {[25,50,70,80,90].map(n => <option key={n} value={n}>{n}%</option>)}</select></label>
        <label>Posted<select {...field("days")}><option value="">Any time</option>
          <option value="1">Last 24 hours</option><option value="3">Last 3 days</option>
          <option value="7">Last week</option><option value="30">Last month</option></select></label>
        <label>Sort by<select {...field("sort")}><option value="match">Highest match</option>
          <option value="recent">Most recent</option></select></label>
        <label className="cm-check"><input type="checkbox" checked={filter.remote}
          onChange={e => change({ ...filter, remote: e.target.checked })} /> Remote only</label>
        <button className="cm-light" onClick={() => change(defaults)}>Clear filters</button>
      </div>
    </section>
  );
}

function JobCard({ job, change, pending }) {
  const [details, setDetails] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [broken, setBroken] = useState(false);
  const applied = job.applicationStatus;
  const apply = !job.expired && /^https:\/\//i.test(job.job_apply_link);
  const description = job.job_description || "";
  const meta = [locationOf(job), job.job_employment_type, job.workMode, job.salary,
    job.postedAt && "Posted " + dateOf(job.postedAt)].filter(Boolean);
  return (
    <article className="ch-panel cm-listing">
      <header>
        {job.employer_logo && !broken ?
          <img src={job.employer_logo} loading="lazy" referrerPolicy="no-referrer" alt="" onError={() => setBroken(true)} /> :
          <span className="cm-initial" aria-hidden="true">{job.employer_name?.[0] || "•"}</span>}
        <div><h2>{job.job_title}</h2><p>{job.employer_name || "Company undisclosed"}</p></div>
        {job.matchScore != null && <strong className="cm-status">{job.matchScore}% match</strong>}
      </header>
      <p>{meta.join(" · ")}</p>
      {description && <p className={details ? "cm-pre" : ""}>{details || description.length <= 220
        ? description : description.slice(0,220) + "…"}</p>}
      {job.matchedSkills.length > 0 && <p><strong>Matching skills</strong> · {job.matchedSkills.join(", ")}</p>}
      {job.missingSkills.length > 0 && <p><strong>Requirements to check</strong> · {job.missingSkills.join(", ")}</p>}
      {details && <p>{job.expiresAt ? "Closes " + dateOf(job.expiresAt) : "Closing date unavailable"}. Verify requirements with the employer.</p>}
      <div className="cm-actions">
        <button className="cm-light" aria-expanded={details} onClick={() => setDetails(!details)}>{details ? "Hide details" : "View Details"}</button>
        {(job.saved || !job.expired) && <button className="cm-light" disabled={pending}
          onClick={() => change(job, "saved", job.saved ? "delete" : "put")}>
          {job.saved ? "Remove saved job" : "Save Job"}</button>}
        {apply ? <a href={job.job_apply_link} target="_blank" rel="noopener noreferrer" className="ch-secondary-button"
          onClick={() => setConfirm(true)}>Apply Now ↗</a> : <span>{job.expired ? "Expired" : "Application link unavailable"}</span>}
      </div>
      {confirm && !applied && <div className="cm-actions" role="group" aria-label="Confirm application">
        <span>Did you submit your application?</span>
        <button disabled={pending} className="ch-secondary-button" onClick={() => change(job, "applications", "put")}>Yes, I applied</button>
        <button className="cm-light" onClick={() => setConfirm(false)}>Not yet</button>
      </div>}
      {applied && <div className="cm-actions">
        <span>Applied {dateOf(job.appliedAt)}</span>
        <select aria-label="Application status" disabled={pending} value={applied}
          onChange={e => change(job, "applications", "patch", e.target.value)}>
          {Object.entries(statuses).map(([key, text]) => <option key={key} value={key}>{text}</option>)}
        </select>
        <button className="cm-light" disabled={pending} onClick={() => {
          if (window.confirm("Remove this application from your tracker?")) change(job, "applications", "delete");
        }}>Remove application</button>
      </div>}
    </article>
  );
}

function results(jobs, f, now) {
  return jobs.filter(j => [j.job_title, j.employer_name, j.job_description].join(" ").toLowerCase().includes(f.query.trim().toLowerCase())
    && locationOf(j).toLowerCase().includes(f.location.trim().toLowerCase())
    && (!f.employment || j.job_employment_type === f.employment)
    && (!f.remote || j.job_is_remote || j.workMode?.toLowerCase() === "remote")
    && (!f.match || j.matchScore >= Number(f.match))
    && (!f.days || posted(j) >= now - Number(f.days) * 86400000))
    .sort((a,b) => f.sort === "recent" ? posted(b) - posted(a) : (b.matchScore ?? -1) - (a.matchScore ?? -1));
}

export default function Jobs({ view }) {
  const { resume, loading, busy, error } = useOutletContext();
  if (view === "recommended") {
    if (busy || loading) return <p role="status" className="ch-panel">Checking your profile…</p>;
    if (!resume?.analysis || error) return <section className="ch-panel">
      <h1>Find jobs</h1><p>{error || "Analyze your resume to receive personalized recommendations."}</p>
      <Link className="cm-link" to="/home">Go to overview →</Link></section>;
  }
  return <JobList key={view === "recommended" ? resume.resumeId : view} view={view} />;
}

function JobList({ view }) {
  const discover = view === "recommended";
  const [jobs, setJobs] = useState([]);
  const [filter, setFilter] = useState(defaults);
  const [count, setCount] = useState(6);
  const [pending, setPending] = useState(true);
  const [warning, setWarning] = useState("");
  const [updated, setUpdated] = useState(null);
  const [now] = useState(Date.now);

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(() => {
      const config = { signal: controller.signal };
      const request = discover ? jobsApi.post("/recommended", null, config) : jobsApi.get("/" + view, config);
      request.then(({ data }) => {
        setJobs(discover ? data.jobs : data);
        setUpdated(data.refreshedAt);
        setWarning(data.warning);
      }).catch(err => {
        if (!controller.signal.aborted) setWarning(message(err));
      }).finally(() => {
        if (!controller.signal.aborted) setPending(false);
      });
    }, 0);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [discover, view]);

  async function refresh() {
    if (pending) return;
    setPending(true);
    try {
      const { data } = await jobsApi.post("/refresh");
      setJobs(data.jobs);
      setWarning(data.warning);
      setUpdated(data.refreshedAt);
      setCount(6);
      if (!data.warning) toast.success("Jobs refreshed.");
    } catch (err) { setWarning(message(err)); }
    finally { setPending(false); }
  }

  async function change(job, path, method, status) {
    if (pending) return;
    setPending(true);
    try {
      await jobsApi.request({ url: "/" + path + "/" + job.id, method, data: status ? { status } : undefined });
      if (method === "delete" && view === path) {
        setJobs(rows => rows.filter(j => j.id !== job.id));
      } else {
        const { data } = await jobsApi.get("/" + job.id);
        setJobs(rows => rows.map(j => j.id === job.id ? data : j));
      }
      toast.success(path === "saved" ? (job.saved ? "Job removed." : "Job saved.") : "Application tracker updated.");
    } catch (err) { toast.error(message(err)); }
    finally { setPending(false); }
  }

  const visible = results(jobs,filter,now);
  return (
    <div className="cm-stack">
      <header className="ch-welcome ch-resume-heading">
        <div><h1>{titles[view]}</h1>
          <p>Match scores estimate relevance based on available requirements. They don’t predict hiring.</p>
          {updated && <p>Last refreshed {new Date(updated).toLocaleString()}</p>}
        </div>
        {discover && <button className="ch-secondary-button" onClick={refresh} disabled={pending}>Refresh Jobs</button>}
      </header>
      {discover && <p>Refresh Jobs requests new listings from JSearch. Filters and Load More use only loaded results.</p>}
      {warning && <div className="ch-panel" role="alert">{warning} <button className="cm-light" disabled={pending}
        onClick={() => window.location.reload()}>Reload</button></div>}
      {pending && <div className="ch-panel cm-processing" role="status">{jobs.length ? "Updating…" : "Loading jobs…"}</div>}
      {!!jobs.length && <Filters jobs={jobs} filter={filter} change={next => { setFilter(next); setCount(6); }} />}
      {!!jobs.length && <strong aria-live="polite">{visible.length} of {jobs.length} jobs</strong>}
      {!jobs.length && !pending && !warning && <div className="ch-panel">
        <h2>{discover ? "No current listings found" : view === "saved" ? "No saved jobs yet" : "No tracked applications yet"}</h2>
        <p>{discover ? "Try refreshing later." : view === "saved" ? "Save a listing to revisit it here." : "After applying externally, confirm your application to start tracking."}</p>
        {!discover && <Link className="cm-link" to="/jobs">Find relevant jobs →</Link>}
      </div>}
      {visible.slice(0,count).map(job => <JobCard key={job.id} job={job} pending={pending} change={change} />)}
      {visible.length > count && <button className="cm-light" onClick={() => setCount(count+6)}>Load More</button>}
    </div>
  );
}
