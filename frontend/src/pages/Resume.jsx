import { useContext, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { authApi } from "../api/axios";
import { AuthContext } from "../context/AuthContext";
import "./Resume.css";

function Resume() {
  const { setUser } = useContext(AuthContext);
  const [resume, setResume] = useState(null);
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    const controller = new AbortController();

    authApi.get("/resume", { signal: controller.signal })
      .then(({ data }) => setResume(data))
      .catch((error) => {
        if (controller.signal.aborted) return;

        if (error.response?.status === 401) {
          setUser(null);
          return;
        }

        setStatus(error.response?.status === 404 ? "empty" : "error");
      });

    return () => controller.abort();
  }, [setUser]);

  const isPdf = resume?.fileName.toLowerCase().endsWith(".pdf");

  return (
    <>
      <div className="ch-welcome ch-resume-heading">
        <div>
          <h1>My resume</h1>
          {resume && <p>{resume.fileName}</p>}
        </div>
        {resume && (
          <a className="ch-secondary-button" href={resume.url}
             target="_blank" rel="noopener noreferrer">
            {isPdf ? "Open PDF" : "Download original"}
          </a>
        )}
      </div>

      {!resume ? (
        <div className="ch-panel ch-resume-message" role="status">
          {status === "loading" && <p>Loading your resume…</p>}
          {status === "empty" && (
            <>
              <h2>No resume uploaded yet</h2>
              <p>Upload a PDF or Word document from your overview to see it here.</p>
              <Link className="ch-secondary-button" to="/home">Go to overview</Link>
            </>
          )}
          {status === "error" && (
            <>
              <p>We couldn't load your resume.</p>
              <a className="ch-secondary-button" href="/resume">Try again</a>
            </>
          )}
        </div>
      ) : isPdf ? (
        <iframe
          className="ch-resume-viewer"
          title="My resume"
          src={resume.url}
          referrerPolicy="no-referrer"
        />
      ) : (
        <article className="ch-panel ch-resume-text">
          {resume.previewText?.trim() ? (
            <>
              <h2 className="ch-welcome-eyebrow">TEXT PREVIEW</h2>
              <p>{resume.previewText}</p>
            </>
          ) : (
            <p>Preview unavailable. Download the original to view your resume.</p>
          )}
        </article>
      )}
    </>
  );
}

export default Resume;
