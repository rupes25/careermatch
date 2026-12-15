import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { authApi } from "../api/axios";
import { useContext } from "react";
import { AuthContext } from "../context/AuthContext.jsx";
import "./Login.css";

function Icon({ name, size = 20 }) {
  const icons = {
    sparkle: (
      <path d="m12 2 3 7 7 3-7 3-3 7-3-7-7-3 7-3Z" />
    ),

    arrow: (
      <>
        <path d="M5 12h14" />
        <path d="m13 6 6 6-6 6" />
      </>
    ),

    back: (
      <>
        <path d="M19 12H5" />
        <path d="m11 6-6 6 6 6" />
      </>
    ),

    mail: (
      <>
        <rect x="3" y="5" width="18" height="14" rx="3" />
        <path d="m3 7 9 6 9-6" />
      </>
    ),

    lock: (
      <>
        <rect x="5" y="10" width="14" height="11" rx="3" />
        <path d="M8 10V7a4 4 0 0 1 8 0v3" />
      </>
    ),

    eye: (
      <>
        <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" />
        <circle cx="12" cy="12" r="3" />
      </>
    ),

    eyeOff: (
      <>
        <path d="m3 3 18 18" />
        <path d="M10.5 5.1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-3 3.8" />
        <path d="M6.5 6.5C3.5 8.5 2 12 2 12s3.5 7 10 7a10 10 0 0 0 5.5-1.5" />
      </>
    ),

    file: (
      <>
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
        <path d="M14 2v6h6M8 13h8M8 17h5" />
      </>
    ),

    check: <path d="m5 12 4 4L19 6" />,

    shield: (
      <>
        <path d="m12 2 9 4v6c0 6-9 10-9 10S3 18 3 12V6Z" />
        <path d="m8 12 3 3 5-6" />
      </>
    ),

    briefcase: (
      <>
        <rect x="3" y="7" width="18" height="14" rx="3" />
        <path d="M8 7V4h8v3M3 13h18" />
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


// BRAND COMPONENT

function Brand() {
  return (
    <a href="/" className="cl-brand">
      <span className="cl-brand-icon">
        <Icon name="sparkle" size={24} />
      </span>

      <span>
        career<span className="cl-brand-accent">match.</span>
      </span>
    </a>
  );
}


// CAREER VISUAL COMPONENT

function CareerVisual() {
  return (
    <div className="cl-visual" aria-hidden="true">

      <div className="cl-visual-grid" />
      <div className="cl-visual-glow" />

      <div className="cl-orbit cl-orbit-one" />
      <div className="cl-orbit cl-orbit-two" />
      <div className="cl-orbit cl-orbit-three" />

      {/* Resume preview */}

      <div className="cl-resume-card">

        <div className="cl-resume-header">

          <div className="cl-document-icon">
            <Icon name="file" size={24} />
          </div>

          <div>
            <strong>Candidate profile</strong>
            <span>Resume.pdf</span>
          </div>

          <span className="cl-verified">
            <Icon name="check" size={13} />
          </span>

        </div>

        <div className="cl-resume-divider" />

        <span className="cl-card-label">
          PROFESSIONAL SUMMARY
        </span>

        <div className="cl-skeleton cl-line-long" />
        <div className="cl-skeleton cl-line-medium" />
        <div className="cl-skeleton cl-line-short" />

        <span className="cl-card-label">
          CORE SKILLS
        </span>

        <div className="cl-skill-tags">
          <span>Java</span>
          <span>Spring Boot</span>
          <span>SQL</span>
        </div>

        <div className="cl-resume-footer">
          <span className="cl-status-dot" />
          Profile ready for matching
        </div>

      </div>

      {/* Floating match score */}

      <div className="cl-score-card">

        <div className="cl-score-heading">
          <Icon name="sparkle" size={15} />
          <span>AI MATCH SCORE</span>
        </div>

        <div className="cl-score-value">
          96<span>%</span>
        </div>

        <div className="cl-score-track">
          <div />
        </div>

        <span className="cl-score-caption">
          Excellent alignment
        </span>

      </div>

      {/* Floating opportunity card */}

      <div className="cl-opportunity-card">

        <div className="cl-opportunity-icon">
          <Icon name="briefcase" size={21} />
        </div>

        <div className="cl-opportunity-details">
          <strong>Backend Developer</strong>
          <span>Relevant opportunity</span>
        </div>

        <span className="cl-opportunity-check">
          <Icon name="check" size={17} />
        </span>

      </div>

      <div className="cl-visual-caption">
        <span className="cl-status-dot" />
        Illustrative AI matching experience
      </div>

    </div>
  );
}


// SHOWCASE COMPONENT

function Showcase() {
  return (
    <aside className="cl-showcase">

      <div className="cl-showcase-top">

        <Brand />

        <span className="cl-platform-label">
          CAREER INTELLIGENCE
        </span>

      </div>

      <div className="cl-showcase-content">

        <div className="cl-eyebrow">
          <span className="cl-status-dot" />
          Your potential. Our purpose.
        </div>

        <h1>
          Great careers
          <br />
          begin with
          <br />
          <span>the right match.</span>
        </h1>

        <p>
          Discover opportunities that understand your skills,
          recognize your experience and align with your ambitions.
        </p>

        <CareerVisual />

      </div>

      <div className="cl-showcase-footer">
        <span>Built for your next chapter.</span>
        <span>CareerMatchAI © 2026</span>
      </div>

    </aside>
  );
}


// LOGIN FORM COMPONENT

function LoginForm() {

  const navigate = useNavigate();
  const { setAuthenticatedUser } = useContext(AuthContext);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);


  // LOGIN API INTEGRATION

 const handleSubmit = async (e) => {

    e.preventDefault();

    if (loading) return;

    setLoading(true);

    try {

        const response = await authApi.post("/login", {
            email: email.trim(),
            password: password
        });

        setAuthenticatedUser(response.data);

        setEmail("");
        setPassword("");

        navigate("/home", { replace: true });

    } catch (err) {

        console.error(err);

        alert(
            err.response?.data?.message || "Login failed."
        );

    } finally {

        setLoading(false);
    }
};


  return (
    <main className="cl-auth-panel">

      <div className="cl-auth-header">

        <a href="/" className="cl-back-link">
          <Icon name="back" size={17} />
          Back to home
        </a>

        <div className="cl-header-signup">
          <span>New here?</span>
          <a href="/signup">Create an account</a>
        </div>

      </div>


      <div className="cl-form-container">

        <div className="cl-mobile-brand">
          <Brand />
        </div>


        <div className="cl-form-heading">

          <div className="cl-form-icon">
            <Icon name="lock" size={25} />
          </div>

          <span className="cl-section-label">
            YOUR CAREER WORKSPACE
          </span>

          <h2>Welcome back.</h2>

          <p>
            Sign in to continue discovering opportunities
            built around your potential.
          </p>

        </div>


        <form className="cl-form" onSubmit={handleSubmit}>

          {/* Email field */}

          <div className="cl-field">

            <label htmlFor="login-email">
              Email address
            </label>

            <div className="cl-input-wrapper">

              <span className="cl-input-icon">
                <Icon name="mail" size={19} />
              </span>

              <input
                id="login-email"
                name="email"
                type="email"
                placeholder="you@example.com"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />

            </div>

          </div>


          {/* Password field */}

          <div className="cl-field">

            <div className="cl-field-heading">

              <label htmlFor="login-password">
                Password
              </label>

              <a
                href="/forgot-password"
                className="cl-forgot-link"
              >
                Forgot password?
              </a>

            </div>


            <div className="cl-input-wrapper">

              <span className="cl-input-icon">
                <Icon name="lock" size={19} />
              </span>

              <input
                id="login-password"
                name="password"
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />

              <button
                type="button"
                className="cl-password-toggle"
                aria-label={
                  showPassword ? "Hide password" : "Show password"
                }
                aria-pressed={showPassword}
                onClick={() => setShowPassword(!showPassword)}
              >

                <Icon
                  name={showPassword ? "eyeOff" : "eye"}
                  size={19}
                />

              </button>

            </div>

          </div>


          {/* Remember me */}

          <label className="cl-remember">

            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
            />

            <span>Keep me signed in</span>

          </label>


          {/* Submit button */}

          <button
            type="submit"
            className="cl-submit-btn"
            disabled={loading}
          >

            <span>
              {loading
                ? "Signing in..."
                : "Sign in to your account"}
            </span>

            <Icon name="arrow" size={20} />

          </button>

        </form>


        <div className="cl-form-divider">
          <span />
          <p>New to CareerMatchAI?</p>
          <span />
        </div>


        <a href="/signup" className="cl-create-account">

          Create your free account

          <Icon name="arrow" size={18} />

        </a>


        <div className="cl-security-note">

          <Icon name="shield" size={17} />

          <span>Your career journey starts with you.</span>

        </div>

      </div>


      <footer className="cl-auth-footer">

        <span>© 2026 CareerMatchAI</span>

        <div>
          <a href="/privacy">Privacy</a>
          <a href="/terms">Terms</a>
        </div>

      </footer>

    </main>
  );
}


// MAIN LOGIN COMPONENT

function Login() {
  return (
    <div className="cl-page">
      <Showcase />
      <LoginForm />
    </div>
  );
}

export default Login;