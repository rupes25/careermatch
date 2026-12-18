
import { useState } from "react";
import "./Dashboard.css";

function Icon({ name, size = 20, ...props }) {
  const paths = {
    arrow: (
      <>
        <path d="M7 17 17 7" />
        <path d="M7 7h10v10" />
      </>
    ),
    upload: (
      <>
        <path d="M12 16V3m-5 5 5-5 5 5" />
        <path d="M4 16v4a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-4" />
      </>
    ),
    file: (
      <>
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
        <path d="M14 2v6h6M8 13h8M8 17h6" />
      </>
    ),
    search: (
      <>
        <circle cx="11" cy="11" r="7" />
        <path d="m20 20-4-4" />
      </>
    ),
    bookmark: (
      <path d="M6 4h12v17l-6-4-6 4Z" />
    ),
    location: (
      <>
        <path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z" />
        <circle cx="12" cy="10" r="2.5" />
      </>
    ),
    briefcase: (
      <>
        <rect x="3" y="7" width="18" height="14" rx="2" />
        <path d="M8 7V4h8v3M3 13h18" />
      </>
    ),
    check: <path d="m5 12 4 4L19 6" />,
    close: <path d="m6 6 12 12M18 6 6 18" />,
    shield: (
      <>
        <path d="m12 2 9 4v6c0 6-9 10-9 10S3 18 3 12V6Z" />
        <path d="m8 12 3 3 5-6" />
      </>
    ),
    sparkle: (
      <>
        <path d="m12 2 3 7 7 3-7 3-3 7-3-7-7-3 7-3Z" />
      </>
    ),
    menu: <path d="M4 6h16M4 12h16M4 18h16" />,
    chevron: <path d="m6 9 6 6 6-6" />,
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      {paths[name]}
    </svg>
  );
}

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="cm-header">
      <nav className="cm-navbar">
        <a href="/" className="cm-brand">
          <div className="cm-brand-icon">
            <Icon name="sparkle" size={24} />
          </div>

          <span>
            career<span className="cm-brand-accent">match.</span>
          </span>
        </a>

        <div className={`cm-nav-links ${menuOpen ? "cm-nav-open" : ""}`}>
          <a href="#home" onClick={() => setMenuOpen(false)}>
            Home
          </a>
          <a href="/jobs" onClick={() => setMenuOpen(false)}>
            Explore jobs
          </a>
          <a href="#how-it-works" onClick={() => setMenuOpen(false)}>
            How it works
          </a>
        </div>

        <div className="cm-nav-actions">
          <a href="/login" className="cm-login">Log in</a>

          <a href="/signup" className="cm-primary-btn">
            Get started
            <Icon name="arrow" size={17} />
          </a>
        </div>

        <button
          className="cm-mobile-menu"
          aria-label="Toggle navigation"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen(!menuOpen)}
        >
          <Icon name={menuOpen ? "close" : "menu"} />
        </button>
      </nav>
    </header>
  );
}

function HeroVisual() {
  return (
    <div className="cm-hero-visual" aria-hidden="true">
      <div className="cm-visual-grid" />
      <div className="cm-visual-glow" />

      <svg
        className="cm-visual-lines"
        viewBox="0 0 520 430"
        fill="none"
        preserveAspectRatio="none"
      >
        <defs>
          <linearGradient id="cm-line-gradient">
            <stop stopColor="#235347" />
            <stop offset="1" stopColor="#9EB69B" />
          </linearGradient>
        </defs>

        <path
          d="M140 190H205Q230 190 230 165V105Q230 80 255 80H320"
          stroke="url(#cm-line-gradient)"
          strokeWidth="1.5"
          strokeDasharray="5 7"
        />

        <path
          d="M140 215H320"
          stroke="#9EB69B"
          strokeWidth="1.5"
          strokeDasharray="5 7"
        />

        <path
          d="M140 240H205Q230 240 230 265V325Q230 350 255 350H320"
          stroke="url(#cm-line-gradient)"
          strokeWidth="1.5"
          strokeDasharray="5 7"
        />
      </svg>

      <div className="cm-resume-preview">
        <div className="cm-preview-top">
          <div className="cm-preview-avatar">
            <Icon name="file" size={23} />
          </div>

          <div>
            <strong>Your resume</strong>
            <span>Candidate profile</span>
          </div>
        </div>

        <div className="cm-preview-divider" />

        <span className="cm-preview-label">EXPERIENCE</span>

        <div className="cm-skeleton cm-skeleton-long" />
        <div className="cm-skeleton cm-skeleton-medium" />
        <div className="cm-skeleton cm-skeleton-short" />

        <span className="cm-preview-label">TECHNICAL SKILLS</span>

        <div className="cm-preview-skills">
          <span>Java</span>
          <span>SQL</span>
          <span>Spring Boot</span>
        </div>

        <div className="cm-scan-line" />

        <div className="cm-preview-status">
          <Icon name="check" size={14} />
          Profile analyzed
        </div>
      </div>

      <div className="cm-ai-node">
        <Icon name="sparkle" size={26} />
      </div>

      {[["Profile", "Resume analysis"], ["Discovery", "Job matches"], ["Progress", "Applications"]].map(([label, text], index) => (
        <div
          key={label}
          className={`cm-floating-job cm-floating-job-${index}`}
        >
          <div className="cm-floating-company">
            <Icon name="check" size={16} />
          </div>

          <div className="cm-floating-details">
            <strong>{label}</strong>
            <span>{text}</span>
          </div>


        </div>
      ))}

      <div className="cm-visual-caption">
        <span className="cm-status-dot" />
        Intelligent career matching
      </div>
    </div>
  );
}

function Hero() {
  return (
    <section className="cm-hero" id="home">
      <div className="cm-hero-content">
        <div className="cm-eyebrow">
          <span className="cm-status-dot" />
          A smarter way to discover careers
        </div>

        <h1>
          Your next move.
          <br />
          <span>Made meaningful.</span>
        </h1>

        <p>
          Discover opportunities that align with who you are,
          what you know, and where you want to go.
          Your resume is all you need to get started.
        </p>

        <div className="cm-hero-actions">
          <a href="/home" className="cm-primary-btn cm-large-btn">
            <Icon name="upload" size={19} />
            Upload your resume
            <Icon name="arrow" size={18} />
          </a>

          <a href="/jobs" className="cm-text-btn">
            Explore jobs
            <Icon name="arrow" size={17} />
          </a>
        </div>

        <div className="cm-hero-trust">
          <Icon name="shield" size={17} />
          <span>Built around your skills and career goals.</span>
        </div>
      </div>

      <HeroVisual />
    </section>
  );
}


function HowItWorks() {
  const steps = [
    {
      number: "01",
      icon: "upload",
      title: "Upload your resume",
      description:
        "Start with your existing resume. No lengthy forms or repetitive profile creation.",
    },
    {
      number: "02",
      icon: "sparkle",
      title: "Understand your potential",
      description:
        "Your skills and experience become the foundation for intelligent job discovery.",
    },
    {
      number: "03",
      icon: "briefcase",
      title: "Discover your next role",
      description:
        "Explore relevant opportunities and move forward with greater confidence.",
    },
  ];

  return (
    <section className="cm-process" id="how-it-works">
      <div className="cm-section-heading">
        <div>
          <span className="cm-section-label">03 / THE PROCESS</span>
          <h2>Less searching. More direction.</h2>
        </div>
      </div>

      <div className="cm-process-grid">
        {steps.map((step) => (
          <article className="cm-process-card" key={step.number}>
            <div className="cm-process-top">
              <Icon name={step.icon} size={25} />
              <span>{step.number}</span>
            </div>

            <h3>{step.title}</h3>
            <p>{step.description}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="cm-footer">
      <div className="cm-footer-inner">
        <a href="/" className="cm-brand">
          <div className="cm-brand-icon">
            <Icon name="sparkle" size={21} />
          </div>
          <span>careermatch.</span>
        </a>

        <span>© 2026 CareerMatchAI. All rights reserved.</span>

        <a href="#home" className="cm-back-top">
          Back to top
          <Icon name="arrow" size={16} />
        </a>
      </div>
    </footer>
  );
}

function Dashboard() {
  return (
    <div className="cm-app">
      <Navbar />

      <main className="cm-container">
        <Hero />


        <HowItWorks />
      </main>

      <Footer />
    </div>
  );
}

export default Dashboard;
