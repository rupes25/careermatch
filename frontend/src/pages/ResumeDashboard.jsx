import { useContext, useRef, useState } from "react";
import { Link, useOutletContext } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import toast from "react-hot-toast";
import "./Resume.css";
import "./Workspace.css";

function ResumeActions({ primary = false }) {
  const { resume, busy, process } = useOutletContext();
  const dialog = useRef(null);
  const [file, setFile] = useState(null);
  const retry = resume && resume.status !== "READY";
  const label = resume ? "Update Resume" : "Upload Resume";

  function select(e) {
    const chosen = e.target.files[0];
    e.target.value = "";
    if (!chosen) return;
    if (!/\.(pdf|docx?)$/i.test(chosen.name) || !chosen.size || chosen.size > 3 * 1024 ** 2) {
      toast.error("Choose a PDF, DOC or DOCX up to 3 MB.");
      return;
    }
    setFile(chosen);
    dialog.current.showModal();
  }

  return (
    <div className="cm-actions">
      <label className={primary ? "ch-primary-button cm-file" : "ch-secondary-button cm-file"}>
        {label}
        <input disabled={busy} type="file" accept=".pdf,.doc,.docx" onChange={select} />
      </label>
      {retry && <button className="cm-light" disabled={busy} onClick={() => {
        setFile(null);
        dialog.current.showModal();
      }}>{resume.status === "PENDING" ? "Analyze resume" : "Retry analysis"}</button>}
      <dialog ref={dialog} className="cm-dialog" aria-labelledby="consent-title">
        <h2 id="consent-title">{file ? "Analyze this resume?" : "Analyze your saved resume?"}</h2>
        <p><strong>{file?.name || (retry ? resume?.fileName : "")}</strong></p>
        <p>We store resume versions privately in Amazon S3 and save extracted profiles in your account. We remove recognized contact details before sending text to Google Gemini. Other identifying information may remain.</p>
        <p>Continuing gives permission for this analysis. Job discovery shares search terms with JSearch only when you open Find jobs.</p>
        <div className="cm-actions">
          <button className="cm-light" onClick={() => dialog.current.close()}>Cancel</button>
          <button className="ch-secondary-button" disabled={busy} onClick={() => {
            dialog.current.close();
            process(file);
          }}>Agree and analyze</button>
        </div>
      </dialog>
    </div>
  );
}

const groups = [
  ["programmingLanguages", "Languages"], ["frameworks", "Frameworks"], ["databases", "Databases"],
  ["cloud", "Cloud"], ["tools", "Tools"], ["otherSkills", "Other skills"],
];

function Tags({ items }) {
  if (!items?.length) return null;
  return <div className="cm-tags">{[...new Set(items)].map(item => <span key={item}>{item}</span>)}</div>;
}

function ProfileSections({ profile: p }) {
  const contacts = [p.fullName, p.designation, p.location, p.email, p.phone, p.seniority,
    p.preferredLocation && "Preferred location: " + p.preferredLocation,
    p.experienceInMonths != null && `${Math.floor(p.experienceInMonths / 12)} yr ${p.experienceInMonths % 12} mo experience`].filter(Boolean);
  const links = [["LinkedIn", p.linkedin], ["GitHub", p.github], ["Portfolio", p.portfolio]]
    .filter(([, href]) => /^https:\/\//i.test(href));
  const other = p.skills.filter(skill => !groups.some(([key]) => p[key]?.includes(skill)));

  return (
    <>
      <div className="cm-profile-grid">
        <div className="cm-stack">
          {p.summary && <section className="ch-panel"><h2>Professional summary</h2><p>{p.summary}</p></section>}
          {!!p.skills.length && <section className="ch-panel">
            <h2>Technical skills</h2>
            {groups.map(([key, label]) => p[key]?.length > 0 && (
              <div key={key} className="cm-skill-group"><h3>{label}</h3><Tags items={p[key]} /></div>
            ))}
            <Tags items={other} />
          </section>}
          {!!p.workExperience.length && <section className="ch-panel">
            <h2>Work experience</h2>
            {p.workExperience.map((work, index) => <article className="cm-timeline" key={index}>
              <h3>{[work.designation, work.company].filter(Boolean).join(" · ")}</h3>
              <small>{[[work.startDate, work.endDate].filter(Boolean).join(" – "), work.duration].filter(Boolean).join(" · ")}</small>
              <ul>{work.responsibilities.map((line, i) => <li key={i}>{line}</li>)}</ul>
              <Tags items={work.technologies} />
            </article>)}
          </section>}
          {!!p.projects.length && <section className="ch-panel"><h2>Projects</h2>
            {p.projects.map((project, i) => <p key={i}>{project}</p>)}
          </section>}
        </div>
        <aside className="cm-stack">
          {(contacts.length > 0 || links.length > 0) && <section className="ch-panel">
            <h2>Personal information</h2>
            {contacts.map((value,i) => <p key={i}>{value}</p>)}
            <div className="cm-actions">{links.map(([name,url]) =>
              <a className="cm-link" key={name} href={url} target="_blank" rel="noreferrer">{name} ↗</a>)}</div>
          </section>}
          {!!p.education.length && <section className="ch-panel"><h2>Education</h2>
            {p.education.map((ed,i) => <article key={i}>
              <h3>{[ed.degree, ed.specialization].filter(Boolean).join(" · ")}</h3>
              <p>{[ed.institution, ed.graduationYear].filter(Boolean).join(" · ")}</p>
            </article>)}
          </section>}
          {[["certifications","Certifications"],["achievements","Achievements"],["suitableRoles","Recommended roles"]]
            .map(([key,title]) => p[key]?.length > 0 && <section className="ch-panel" key={key}>
              <h2>{title}</h2><Tags items={p[key]} />
            </section>)}
        </aside>
      </div>
      <div className="cm-discover">
        <div><h2>Ready to explore?</h2><p>Search for roles using your resume keywords.</p></div>
        <Link className="ch-primary-button" to="/jobs">Find relevant jobs</Link>
      </div>
    </>
  );
}

export default function ResumeDashboard({ viewer, Empty }) {
  const { user } = useContext(AuthContext);
  const { resume, loading, busy, error, load } = useOutletContext();
  const profile = resume?.analysis;
  const name = profile?.fullName || user.fullName;
  if (loading) return <p role="status" className="ch-panel">Loading your profile…</p>;
  if (error) return <div className="ch-panel" role="alert">{error} <button className="cm-light" onClick={() => load()}>Try again</button></div>;

  return (
    <div className="cm-stack">
      <header className="ch-welcome ch-resume-heading">
        <div>
          <div className="ch-welcome-eyebrow"><span className="ch-status-dot" />{viewer ? "DOCUMENTS" : "YOUR CAREER WORKSPACE"}</div>
          <h1>{viewer ? "My resume" : `Welcome back, ${name}.`}</h1>
          <p>{profile?.designation || (resume ? "Review your resume and the details we extracted." : "Start with your experience and skills.")}</p>
        </div>
        {(resume || viewer) && <ResumeActions />}
      </header>
      {busy && <div role="status" className="ch-panel cm-processing">Extracting resume text and analyzing your profile…</div>}
      {!resume && !viewer && <Empty><ResumeActions primary /></Empty>}
      {!resume && viewer && <div className="ch-panel"><h2>No resume yet</h2><p>Add a PDF, DOC or DOCX up to 3 MB to build your profile and find relevant roles.</p></div>}
      {resume && <>
        <section className="ch-panel cm-file-row">
          <div>
            <strong>{resume.fileName}</strong>
            <p>{(resume.fileSize / 1024).toFixed(1)} KB · Uploaded {new Date(resume.createdAt).toLocaleDateString()}</p>
          </div>
          <span className="cm-status">{busy ? "Processing" : profile ? "Analysis complete" : resume.status === "PENDING" ? "Awaiting consent" : "Analysis failed"}</span>
          {viewer ? <a className="cm-link" href={resume.downloadUrl} rel="noreferrer">Download resume ↓</a>
            : <Link to="/resume" className="cm-link">View resume →</Link>}
        </section>
        {!busy && !profile && <p role="status" className="ch-panel">{resume.status === "PENDING"
          ? "Analyze your saved resume to see your profile and find jobs."
          : "Your resume is saved. We couldn't analyze it. Retry analysis shortly or update the file if its text is unreadable."}</p>}
        {viewer && (resume.fileName.toLowerCase().endsWith(".pdf")
          ? <><a className="cm-link" target="_blank" rel="noreferrer" href={resume.url}>Open PDF in new tab ↗</a>
            <iframe className="ch-resume-viewer" title="My resume" src={resume.url} referrerPolicy="no-referrer" /></>
          : <details className="ch-panel"><summary>Document text</summary>
            <p className="cm-pre">{resume.previewText || "Download the original file to view your resume."}</p></details>)}
        {!busy && profile && <ProfileSections profile={profile} />}
      </>}
    </div>
  );
}
