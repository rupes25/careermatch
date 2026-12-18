import { Link } from "react-router-dom";

export default function Info({ privacy }) {
  return (
    <main className="ch-home">
      <article className="ch-panel ch-resume-text">
        <Link to="/">← CareerMatchAI</Link>
        <h1>{privacy ? "Privacy" : "Using CareerMatchAI"}</h1>
        {privacy ? <>
          <p>Account information, uploaded resume versions, extracted profiles, saved jobs and application records are retained for your workspace. Files are stored privately in Amazon S3. Treat temporary viewing links as confidential.</p>
          <p>With your consent we send resume text to Google Gemini for analysis. We remove recognized contact details first, but personal information may remain. Job discovery sends search terms to JSearch. Employer sites have their own privacy practices.</p>
          <p>We use cookies for sign-in and request protection. Sign out on shared devices. Contact your platform administrator for account data or removal requests.</p>
        </> : <>
          <p>Only upload documents you are authorized to share. Check the extracted profile before relying on it. Scores estimate relevance and cannot predict hiring decisions.</p>
          <p>Verify job details directly with employers. You apply on the external site and confirm your progress separately here.</p>
        </>}
      </article>
    </main>
  );
}
