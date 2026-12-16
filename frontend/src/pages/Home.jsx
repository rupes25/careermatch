import { useContext, useRef, useState } from "react";
import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import "../pages/Home.css";
import { authApi } from "../api/axios";
import { AuthContext } from "../context/AuthContext";
import Profile from "../components/Profile";
import toast from "react-hot-toast";

function Icon({ name, size = 20 }) {
  const icons = {
    sparkle: (
      <path d="m12 2 3 7 7 3-7 3-3 7-3-7-7-3 7-3Z" />
    ),
    dashboard: (
      <>
        <rect x="3" y="3" width="7" height="7" rx="2" />
        <rect x="14" y="3" width="7" height="7" rx="2" />
        <rect x="3" y="14" width="7" height="7" rx="2" />
        <rect x="14" y="14" width="7" height="7" rx="2" />
      </>
    ),
    briefcase: (
      <>
        <rect x="3" y="7" width="18" height="14" rx="3" />
        <path d="M8 7V4h8v3M3 13h18" />
      </>
    ),
    file: (
      <>
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
        <path d="M14 2v6h6M8 13h8M8 17h5" />
      </>
    ),
    bookmark: (
      <path d="M6 4h12v17l-6-4-6 4Z" />
    ),
    applications: (
      <>
        <rect x="5" y="4" width="14" height="17" rx="2" />
        <path d="M9 4V2h6v2M9 10h6M9 14h6M9 18h4" />
      </>
    ),
    settings: (
      <>
        <circle cx="12" cy="12" r="3" />
        <path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2" />
        <circle cx="12" cy="12" r="8" />
      </>
    ),
    search: (
      <>
        <circle cx="10.5" cy="10.5" r="6.5" />
        <path d="m16 16 5 5" />
      </>
    ),
    bell: (
      <>
        <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4" />
      </>
    ),
    upload: (
      <>
        <path d="M12 16V3m-5 5 5-5 5 5" />
        <path d="M4 15v5h16v-5" />
      </>
    ),
    arrow: (
      <path d="M4 12h16m-6-6 6 6-6 6" />
    ),
    chevron: (
      <path d="m9 18 6-6-6-6" />
    ),
    check: (
      <path d="m5 12 4 4L19 6" />
    ),
    menu: (
      <path d="M4 6h16M4 12h16M4 18h16" />
    ),
    close: (
      <path d="m6 6 12 12M6 18 18 6" />
    ),
    logout: (
      <>
        <path d="M10 4H4v16h6M10 12h11m-4-4 4 4-4 4" />
      </>
    ),
    clock: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
      </>
    ),
    shield: (
      <>
        <path d="m12 2 9 4v6c0 6-9 10-9 10S3 18 3 12V6Z" />
        <path d="m8 12 3 3 5-6" />
      </>
    ),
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
    >
      {icons[name]}
    </svg>
  );
}

const navigation = [
  { label: "Overview", icon: "dashboard", path: "/home" },
  { label: "Find jobs", icon: "briefcase", path: "/jobs" },
  { label: "My resume", icon: "file", path: "/resume" },
  { label: "Saved jobs", icon: "bookmark", path: "/saved-jobs" },
  {
    label: "Applications",
    icon: "applications",
    path: "/applications",
  },
];

function Brand() {
  return (
    <Link to="/home" className="ch-brand">
      <span className="ch-brand-icon">
        <Icon name="sparkle" size={23} />
      </span>

      <span>
        career<span>match.</span>
      </span>
    </Link>
  );
}

function Sidebar({ open, onClose, userName }) {
  const { pathname } = useLocation();
  return (
    <>
      {open && (
        <button
          className="ch-overlay"
          onClick={onClose}
          aria-label="Close navigation"
        />
      )}

      <aside className={`ch-sidebar ${open ? "ch-sidebar-open" : ""}`}>
        <div className="ch-sidebar-top">
          <Brand />

          <button
            className="ch-mobile-close"
            onClick={onClose}
            aria-label="Close menu"
          >
            <Icon name="close" />
          </button>
        </div>

        <div className="ch-workspace-label">
          PERSONAL WORKSPACE
        </div>

        <nav className="ch-navigation" aria-label="Main navigation">
          <span className="ch-nav-heading">WORKSPACE</span>

          {navigation.map((item) => (
            <Link
              key={item.label}
              to={item.path}
              onClick={onClose}
              aria-current={
                item.path === pathname ? "page" : undefined
              }
              className={`ch-nav-item ${item.path === pathname ? "ch-nav-active" : ""
                }`}
            >
              <Icon name={item.icon} size={19} />

              <span>{item.label}</span>

              {item.path === pathname && (
                <span className="ch-active-indicator" />
              )}
            </Link>
          ))}

          <span className="ch-nav-heading ch-preference-heading">
            PREFERENCES
          </span>

          <Link to="/settings" className="ch-nav-item">
            <Icon name="settings" size={19} />
            <span>Settings</span>
          </Link>
        </nav>

        <div className="ch-sidebar-bottom">
          <div className="ch-sidebar-note">
            <div className="ch-note-icon">
              <Icon name="sparkle" size={18} />
            </div>

            <strong>Built for your potential.</strong>

            <p>
              A smarter approach to finding your next opportunity.
            </p>
          </div>

          <Link to="/profile" className="ch-account">
            <div className="ch-avatar">
              {userName?.charAt(0).toUpperCase() || "U"}
            </div>

            <div className="ch-account-info">
              <strong>{userName || "Your account"}</strong>
              <span>Personal workspace</span>
            </div>

            <Icon name="chevron" size={16} />
          </Link>
        </div>
      </aside>
    </>
  );
}

function Header({ onMenu, onLogout, loggingOut }) {
  const { pathname } = useLocation();
  const [search, setSearch] = useState("");
  const [showNotifications, setShowNotifications] = useState(false);

  const handleSearch = (e) => {
    e.preventDefault();

    // Connect job search logic here.
  };

  return (
    <header className="ch-header">
      <div className="ch-header-left">
        <button
          className="ch-icon-button ch-menu-button"
          onClick={onMenu}
          aria-label="Open navigation"
        >
          <Icon name="menu" />
        </button>

        <div className="ch-breadcrumb">
          <span>Workspace</span>
          <Icon name="chevron" size={14} />
          <strong>{navigation.find(item => item.path === pathname)?.label}</strong>
        </div>
      </div>

      <div className="ch-header-actions">
        <form className="ch-search" onSubmit={handleSearch}>
          <Icon name="search" size={18} />

          <input
            type="search"
            placeholder="Search opportunities..."
            aria-label="Search opportunities"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </form>

        <div className="ch-notification-wrapper">
          <button
            className="ch-icon-button"
            aria-label="Notifications"
            aria-expanded={showNotifications}
            onClick={() => setShowNotifications(!showNotifications)}
          >
            <Icon name="bell" size={21} />
          </button>

          {showNotifications && (
            <div className="ch-notification-panel">
              <h3>Notifications</h3>

              <div className="ch-notification-empty">
                <Icon name="bell" size={24} />
                <p>You're all caught up.</p>
                <span>New updates will appear here.</span>
              </div>
            </div>
          )}
        </div>

        <Profile />

        <button
          className="ch-icon-button"
          onClick={onLogout}
          disabled={loggingOut}
          aria-label="Sign out"
          title={loggingOut ? "Signing out..." : "Sign out"}
        >
          <Icon name="logout" size={19} />
        </button>
      </div>
    </header>
  );
}



function ResumeVisual() {
  return (
    <div className="ch-hero-visual" aria-hidden="true">
      <div className="ch-visual-glow" />

      <div className="ch-orbit ch-orbit-one" />
      <div className="ch-orbit ch-orbit-two" />
      <div className="ch-orbit ch-orbit-three" />

      <div className="ch-visual-document">
        <div className="ch-document-top">
          <div className="ch-document-avatar">
            <Icon name="file" size={23} />
          </div>

          <div className="ch-document-title">
            <strong>Candidate profile</strong>
            <span>Professional resume</span>
          </div>
        </div>

        <div className="ch-document-divider" />

        <span className="ch-document-label">
          PROFESSIONAL SUMMARY
        </span>

        <div className="ch-document-line ch-line-full" />
        <div className="ch-document-line ch-line-medium" />
        <div className="ch-document-line ch-line-short" />

        <span className="ch-document-label">
          CORE SKILLS
        </span>

        <div className="ch-document-skills">
          <span>Skills</span>
          <span>Experience</span>
          <span>Expertise</span>
        </div>
      </div>

      <div className="ch-floating-card ch-floating-ai">
        <div className="ch-floating-icon">
          <Icon name="sparkle" size={19} />
        </div>

        <div>
          <strong>Intelligent matching</strong>
          <span>Discover relevant roles</span>
        </div>
      </div>

      <div className="ch-floating-card ch-floating-job">
        <div className="ch-floating-icon">
          <Icon name="briefcase" size={19} />
        </div>

        <div>
          <strong>Career opportunities</strong>
          <span>Built around your skills</span>
        </div>
      </div>
    </div>
  );
}

function Hero({ onUpload }) {
  return (
    <section className="ch-hero">
      <div className="ch-hero-grid" />

      <div className="ch-hero-content">
        <div className="ch-hero-eyebrow">
          <Icon name="sparkle" size={16} />
          AI-POWERED CAREER DISCOVERY
        </div>

        <h2>
          Your resume.
          <br />
          <span>Your next opportunity.</span>
        </h2>

        <p>
          Let your skills lead the way. Upload your resume
          and discover career opportunities aligned with
          your experience and ambitions.
        </p>

        <button className="ch-primary-button" onClick={onUpload}>
          <Icon name="upload" size={19} />
          Upload your resume
          <Icon name="arrow" size={18} />
        </button>

        <div className="ch-hero-security">
          <Icon name="shield" size={15} />
          You choose which resume to submit.
        </div>
      </div>

      <ResumeVisual />
    </section>
  );
}

function Stats({ stats }) {
  const items = [
    {
      label: "Matched jobs",
      value: stats.matched,
      icon: "sparkle",
      description: "Relevant to your profile",
      path: "/jobs",
    },
    {
      label: "Saved jobs",
      value: stats.saved,
      icon: "bookmark",
      description: "Opportunities to revisit",
      path: "/saved-jobs",
    },
    {
      label: "Applications",
      value: stats.applied,
      icon: "applications",
      description: "Track your career progress",
      path: "/applications",
    },
  ];

  return (
    <section className="ch-stats">
      {items.map((item) => (
        <Link
          to={item.path}
          className="ch-stat-card"
          key={item.label}
        >
          <div className="ch-stat-top">
            <div className="ch-stat-icon">
              <Icon name={item.icon} size={21} />
            </div>

            <Icon name="arrow" size={17} />
          </div>

          <span className="ch-stat-label">{item.label}</span>

          <strong className="ch-stat-value">{item.value}</strong>

          <span className="ch-stat-description">
            {item.description}
          </span>
        </Link>
      ))}
    </section>
  );
}

function RecommendedJobs({ onUpload }) {
  return (
    <section className="ch-recommendations">
      <div className="ch-section-header">
        <div>
          <h2>Recommended opportunities</h2>
          <p>Personalized around your professional profile.</p>
        </div>

        <Link to="/jobs" className="ch-text-link">
          Explore jobs
          <Icon name="arrow" size={17} />
        </Link>
      </div>

      <div className="ch-empty-state">
        <div className="ch-empty-visual">
          <div className="ch-empty-ring ch-empty-ring-one" />
          <div className="ch-empty-ring ch-empty-ring-two" />

          <div className="ch-empty-icon">
            <Icon name="briefcase" size={32} />
          </div>
        </div>

        <h3>Your opportunities start here.</h3>

        <p>
          Upload your resume to discover relevant jobs
          based on your skills, qualifications and experience.
        </p>

        <button className="ch-secondary-button" onClick={onUpload}>
          Get started
          <Icon name="arrow" size={17} />
        </button>
      </div>
    </section>
  );
}

function ResumeCard({ resume, onUpload }) {
  return (
    <section className="ch-panel ch-resume-panel">
      <div className="ch-panel-header">
        <div className="ch-panel-icon">
          <Icon name="file" size={21} />
        </div>

        <h3>Your resume</h3>
      </div>

      <Link to="/resume" className="ch-resume-status">
        <span className="ch-status-dot" />
        View my resume
        <Icon name="chevron" size={14} />
      </Link>

      {resume ? (
        <div className="ch-selected-file">
          <Icon name="file" size={22} />

          <div>
            <strong>{resume.name}</strong>
            <span>
              {(resume.size / 1024).toFixed(1)} KB
            </span>
          </div>
        </div>
      ) : (
        <p>
          Add your resume to start discovering
          opportunities that match your profile.
        </p>
      )}

      <button className="ch-outline-button" onClick={onUpload}>
        <Icon name="upload" size={17} />
        {resume ? "Change resume" : "Upload resume"}
      </button>
    </section>
  );
}

function GettingStarted({ resume }) {
  const steps = [
    {
      title: "Upload your resume",
      description: "Add your professional profile.",
      completed: false,
    },
    {
      title: "Discover matching jobs",
      description: "Find roles aligned with your skills.",
      completed: false,
    },
    {
      title: "Apply with confidence",
      description: "Take your next career step.",
      completed: false,
    },
  ];

  return (
    <section className="ch-panel ch-guide-panel">
      <div className="ch-panel-header">
        <div className="ch-panel-icon">
          <Icon name="sparkle" size={20} />
        </div>

        <h3>Getting started</h3>
      </div>

      <div className="ch-guide-progress">
        <span>Your career journey</span>
        <strong>0 of 3 completed</strong>
      </div>

      <div className="ch-progress-track">
        <div style={{ width: "0%" }} />
      </div>

      <div className="ch-steps">
        {steps.map((step, index) => (
          <div className="ch-step" key={step.title}>
            <div
              className={`ch-step-number ${step.completed ? "ch-step-completed" : ""
                }`}
            >
              {step.completed ? (
                <Icon name="check" size={15} />
              ) : (
                index + 1
              )}
            </div>

            <div>
              <strong>{step.title}</strong>

              <p>
                {index === 0 && resume
                  ? "Resume uploaded."
                  : step.description}
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export function Workspace() {
  const navigate = useNavigate();
  const { user, setUser } = useContext(AuthContext);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = async () => {
    if (loggingOut) return;

    setLoggingOut(true);

    try {
      await authApi.post("/logout");
      setUser(null);
      navigate("/login", { replace: true });
    } catch (error) {
      console.error(error);
      alert(error.response?.data?.message || "Logout failed. Please try again.");
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <div className="ch-home">
      <Sidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        userName={user?.fullName || ""}
      />

      <div className="ch-main">
        <Header
          onMenu={() => setSidebarOpen(true)}
          onLogout={handleLogout}
          loggingOut={loggingOut}
        />

        <main className="ch-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

function Home() {
  const { user } = useContext(AuthContext);
  const [resume, setResume] = useState(null);
  const [fileError, setFileError] = useState("");
  const fileInputRef = useRef(null);

  const userName = user?.fullName || "";

  // Replace with actual statistics from backend.
  const stats = {
    matched: 0,
    saved: 0,
    applied: 0,
  };

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e) => {

    const file = e.target.files?.[0];

    if (!file) return;

    setFileError("");

    const extension = file.name.split(".").pop()?.toLowerCase();

    if (!["pdf", "doc", "docx"].includes(extension)) {
      setFileError("Invalid file format.");
      e.target.value = "";
      return;
    }

    if (file.size > 3 * 1024 * 1024 || file.size === 0) {
      setFileError("Invalid file size. Maximum 3 MB.");
      e.target.value = "";
      return;
    }

    try {
      const formData = new FormData();
      formData.append("resume", file);

      const res = await authApi.post("/resume", formData, {
        headers: {
          "Content-Type": "multipart/form-data"
        }
      });

      setResume(file);

      toast.success(res.data.message);

    } catch (error) {

      toast.error("Resume upload failed!");
      console.error(error);

    } finally {

      e.target.value = "";
    }
  };

  return (
    <>
      <div className="ch-welcome">
        <div>
          <div className="ch-welcome-eyebrow">
            <span className="ch-status-dot" />
            YOUR CAREER WORKSPACE
          </div>

          <h1>
            {userName
              ? `Welcome back, ${userName}.`
              : "Your next career move."}
          </h1>

          <p>
            Discover opportunities built around your potential.
          </p>
        </div>

        <div className="ch-date">
          <Icon name="clock" size={17} />

          {new Intl.DateTimeFormat("en-US", {
            weekday: "long",
            month: "long",
            day: "numeric",
          }).format(new Date())}
        </div>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf,.doc,.docx"
        onChange={handleFileChange}
        hidden
      />

      <Hero onUpload={handleUploadClick} />

      {fileError && (
        <div className="ch-file-error" role="alert">
          {fileError}

          <button
            onClick={() => setFileError("")}
            aria-label="Dismiss error"
          >
            <Icon name="close" size={17} />
          </button>
        </div>
      )}

      <Stats stats={stats} />

      <div className="ch-workspace-grid">
        <RecommendedJobs onUpload={handleUploadClick} />

        <aside className="ch-right-column">
          <ResumeCard
            resume={resume}
            onUpload={handleUploadClick}
          />

          <GettingStarted resume={resume} />
        </aside>
      </div>

      <footer className="ch-footer">
        <span>© 2026 CareerMatchAI</span>

        <span>Designed for your next chapter.</span>

        <div>
          <Link to="/privacy">Privacy</Link>
          <Link to="/terms">Terms</Link>
        </div>
      </footer>
    </>
  );
}

export default Home;
