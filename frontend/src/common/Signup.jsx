import toast from "react-hot-toast";

import { useState } from "react";
import "./Signup.css";
import { authApi } from "../api/axios";
import { useNavigate } from "react-router-dom";
import { useContext } from "react";
import { AuthContext } from "../context/AuthContext";

function Icon({ name, size = 20 }) {
  const icons = {
    sparkle: (
      <path d="m12 2 3 7 7 3-7 3-3 7-3-7-7-3 7-3Z" />
    ),
    user: (
      <>
        <circle cx="12" cy="8" r="4" />
        <path d="M4 22v-3a8 8 0 0 1 16 0v3" />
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
    check: <path d="m5 12 4 4L19 6" />,
    file: (
      <>
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
        <path d="M14 2v6h6M8 13h8M8 17h5" />
      </>
    ),
    briefcase: (
      <>
        <rect x="3" y="7" width="18" height="14" rx="3" />
        <path d="M8 7V4h8v3M3 13h18" />
      </>
    ),
    shield: (
      <>
        <path d="m12 2 9 4v6c0 6-9 10-9 10S3 18 3 12V6Z" />
        <path d="m8 12 3 3 5-6" />
      </>
    ),
    chart: (
      <>
        <path d="M3 3v18h18" />
        <path d="m7 15 5-5 4 4 5-7" />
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

/* ========================================
   BRAND
======================================== */

function Brand() {
  return (
    <a href="/" className="cs-brand">
      <span className="cs-brand-icon">
        <Icon name="sparkle" size={24} />
      </span>

      <span>
        career<span className="cs-brand-accent">match.</span>
      </span>
    </a>
  );
}

/* ========================================
   CAREER JOURNEY VISUAL
======================================== */

function CareerJourney() {
  const steps = [
    {
      number: "01",
      icon: "file",
      title: "Your professional profile",
      description: "Skills, experience and ambitions",
      status: "Your starting point",
    },
    {
      number: "02",
      icon: "sparkle",
      title: "Intelligent career matching",
      description: "Discover opportunities aligned with you",
      status: "Powered by AI",
    },
    {
      number: "03",
      icon: "briefcase",
      title: "Your next opportunity",
      description: "Move forward with confidence",
      status: "Your next chapter",
    },
  ];

  return (
    <div className="cs-journey" aria-hidden="true">
      <div className="cs-journey-grid" />
      <div className="cs-journey-glow" />

      <div className="cs-journey-header">
        <span>YOUR CAREER JOURNEY</span>

        <span className="cs-journey-live">
          <span className="cs-status-dot" />
          Discover what's possible
        </span>
      </div>

      <div className="cs-journey-track">
        {steps.map((step, index) => (
          <div
            className={`cs-journey-card cs-journey-card-${index}`}
            key={step.number}
          >
            <div className="cs-journey-icon">
              <Icon name={step.icon} size={23} />
            </div>

            <div className="cs-journey-details">
              <span className="cs-journey-number">
                STEP {step.number}
              </span>

              <h3>{step.title}</h3>
              <p>{step.description}</p>
            </div>

            <div className="cs-journey-status">
              <Icon
                name={index === 2 ? "arrow" : "check"}
                size={16}
              />
            </div>
          </div>
        ))}
      </div>

      <div className="cs-floating-insight">
        <div className="cs-insight-icon">
          <Icon name="chart" size={20} />
        </div>

        <div>
          <strong>Built around your potential</strong>
          <span>Personalized career discovery</span>
        </div>
      </div>
    </div>
  );
}

/* ========================================
   LEFT SHOWCASE
======================================== */

function SignupShowcase() {
  return (
    <aside className="cs-showcase">
      <div className="cs-showcase-header">
        <Brand />

        <span className="cs-platform-label">
          CAREER INTELLIGENCE
        </span>
      </div>

      <div className="cs-showcase-content">
        <div className="cs-eyebrow">
          <span className="cs-status-dot" />
          A new chapter starts here
        </div>

        <h1>
          Your ambition.
          <br />
          Your potential.
          <br />
          <span>Your next move.</span>
        </h1>

        <p>
          Build a career that reflects your strengths.
          Discover meaningful opportunities and take
          the next step towards the future you deserve.
        </p>

        <CareerJourney />
      </div>

      <div className="cs-showcase-footer">
        <span>Designed for ambitious professionals.</span>
        <span>CareerMatchAI © 2026</span>
      </div>
    </aside>
  );
}

/* ========================================
   REUSABLE INPUT FIELD
======================================== */

function InputField({
  id,
  label,
  icon,
  type = "text",
  placeholder,
  value,
  onChange,
  autoComplete,
  minLength,
  error,
}) {
  const [visible, setVisible] = useState(false);

  const isPassword = type === "password";

  return (
    <div className="cs-field">
      <label htmlFor={id}>{label}</label>

      <div
        className={`cs-input-wrapper ${
          error ? "cs-input-invalid" : ""
        }`}
      >
        <span className="cs-input-icon">
          <Icon name={icon} size={19} />
        </span>

        <input
          id={id}
          name={id}
          type={isPassword && visible ? "text" : type}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          autoComplete={autoComplete}
          minLength={minLength}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          required
        />

        {isPassword && (
          <button
            type="button"
            className="cs-password-toggle"
            aria-label={
              visible ? "Hide password" : "Show password"
            }
            aria-pressed={visible}
            onClick={() => setVisible((previous) => !previous)}
          >
            <Icon
              name={visible ? "eyeOff" : "eye"}
              size={19}
            />
          </button>
        )}
      </div>

      {error && (
        <span
          id={`${id}-error`}
          className="cs-field-error"
          role="alert"
        >
          {error}
        </span>
      )}
    </div>
  );
}

/* ========================================
   PASSWORD STRENGTH INDICATOR
======================================== */

function PasswordStrength({ password }) {
  const rules = [
    password.length >= 8,
    /[A-Z]/.test(password),
    /[a-z]/.test(password),
    /[0-9]/.test(password),
    /[^A-Za-z0-9]/.test(password),
  ];

  const score = rules.filter(Boolean).length;

  const strength =
    score <= 2 ? "Weak" :
    score <= 4 ? "Moderate" :
    "Strong";

  if (!password) return null;

  return (
    <div className="cs-password-strength">
      <div className="cs-strength-header">
        <span>Password strength</span>

        <strong aria-live="polite">
          {strength}
        </strong>
      </div>

      <div className="cs-strength-bars">
        {rules.map((_, index) => (
          <span
            key={index}
            className={
              index < score ? "cs-strength-active" : ""
            }
          />
        ))}
      </div>

      <p>
        Use at least 8 characters with a mix of letters,
        numbers and symbols.
      </p>
    </div>
  );
}

/* ========================================
   SIGNUP FORM
======================================== */

function SignupForm() {
  const navigate = useNavigate();
  const { checkAuth } = useContext(AuthContext);

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [errors, setErrors] = useState({});
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (field, value) => {
    setFormData((previous) => ({
      ...previous,
      [field]: value,
    }));

    setErrors((previous) => ({
      ...previous,
      [field]: "",
      ...(field === "password"
        ? { confirmPassword: "" }
        : {}),
    }));

    setNotice("");
  };

  const handleSubmit = async(e) => {
    e.preventDefault();

    if (loading) return;

    const validationErrors = {};

    if (formData.fullName.trim().length < 5 ||  formData.fullName.trim().length > 30) {
      validationErrors.fullName =
        "Name must be between 5 and 30 characters.";
    }

    if (formData.password.length < 8 || formData.password.length > 64) {
      validationErrors.password =
        "Use 8 to 64 characters.";
    }

    if (formData.password !== formData.confirmPassword) {
      validationErrors.confirmPassword =
        "Passwords do not match.";
    }

    if (!acceptedTerms) {
      validationErrors.terms =
        "Please accept the terms to continue.";
    }

    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      return;
    }

   setLoading(true);

   try {
    const response = await authApi.post("/register", {
       email:formData.email,
       fullName:formData.fullName.trim(),
       password:formData.password
    });

    const user = await checkAuth();

    if (!user) {
     toast.error("Account created, but sign-in could not be verified. Please try signing in.");
     return;
    }

    setNotice(response.data.message);
    navigate("/home", { replace: true });

   } catch(err) {
    toast.error(
        err.response?.data?.message ||
        "Registration failed. Please try again."
    );


   } finally {
    setLoading(false);
   }

  };

  return (
    <main className="cs-auth-panel">
      <div className="cs-auth-header">
        <a href="/" className="cs-back-link">
          <Icon name="back" size={17} />
          Back to home
        </a>

        <div className="cs-header-login">
          <span>Already a member?</span>
          <a href="/login">Sign in</a>
        </div>
      </div>

      <div className="cs-form-container">
        <div className="cs-mobile-brand">
          <Brand />
        </div>

        <div className="cs-form-heading">
          <div className="cs-form-icon">
            <Icon name="user" size={25} />
          </div>

          <span className="cs-section-label">
            YOUR FUTURE STARTS HERE
          </span>

          <h2>Create your account.</h2>

          <p>
            Join CareerMatchAI and discover opportunities
            that are genuinely relevant to you.
          </p>
        </div>

        <form
          className="cs-form"
          onSubmit={handleSubmit}
        >
          <InputField
            id="fullName"
            label="Full name"
            icon="user"
            placeholder="Enter your full name"
            autoComplete="name"
            value={formData.fullName}
            error={errors.fullName}
            onChange={(e) =>
              handleChange("fullName", e.target.value)
            }
          />

          <InputField
            id="email"
            label="Email address"
            icon="mail"
            type="email"
            placeholder="you@example.com"
            autoComplete="email"
            value={formData.email}
            onChange={(e) =>
              handleChange("email", e.target.value)
            }
          />

          <div className="cs-password-group">
            <InputField
              id="password"
              label="Password"
              icon="lock"
              type="password"
              placeholder="Create a strong password"
              autoComplete="new-password"
              minLength={8}
              value={formData.password}
              error={errors.password}
              onChange={(e) =>
                handleChange("password", e.target.value)
              }
            />

            <PasswordStrength
              password={formData.password}
            />
          </div>

          <InputField
            id="confirmPassword"
            label="Confirm password"
            icon="lock"
            type="password"
            placeholder="Re-enter your password"
            autoComplete="new-password"
            value={formData.confirmPassword}
            error={errors.confirmPassword}
            onChange={(e) =>
              handleChange("confirmPassword", e.target.value)
            }
          />

          {formData.confirmPassword &&
            formData.password === formData.confirmPassword && (
              <div className="cs-password-match">
                <Icon name="check" size={15} />
                Passwords match
              </div>
            )}

          <div className="cs-terms-wrapper">
            <div className="cs-terms">
              <input
                id="signup-terms"
                type="checkbox"
                checked={acceptedTerms}
                aria-describedby={
                  errors.terms ? "signup-terms-error" : undefined
                }
                onChange={(e) => {
                  setAcceptedTerms(e.target.checked);
                  setErrors((previous) => ({
                    ...previous,
                    terms: "",
                  }));
                  setNotice("");
                }}
              />

              <div>
                <label htmlFor="signup-terms">
                  I agree to the
                </label>{" "}
                <a href="/terms">Terms of Service</a>
                {" "}and{" "}
                <a href="/privacy">Privacy Policy.</a>
              </div>
            </div>

            {errors.terms && (
              <span
                className="cs-field-error"
                id="signup-terms-error"
                role="alert"
              >
                {errors.terms}
              </span>
            )}
          </div>

          <button
            type="submit"
            className="cs-submit-btn"
            disabled={loading}
          >
            <span>{loading ? "Creating account..." : "Create my account"}</span>
            <Icon name="arrow" size={20} />
          </button>

          {notice && (
            <div className="cs-form-notice" role="status">
              <Icon name="check" size={18} />
              {notice}
            </div>
          )}
        </form>

        <div className="cs-form-divider">
          <span />
          <p>Already have an account?</p>
          <span />
        </div>

        <a href="/login" className="cs-login-btn">
          Sign in to your account
          <Icon name="arrow" size={18} />
        </a>

        <div className="cs-security-note">
          <Icon name="shield" size={17} />
          <span>Your next chapter begins with one step.</span>
        </div>
      </div>

      <footer className="cs-auth-footer">
        <span>© 2026 CareerMatchAI</span>

        <div>
          <a href="/privacy">Privacy</a>
          <a href="/terms">Terms</a>
        </div>
      </footer>
    </main>
  );
}

/* ========================================
   MAIN SIGNUP COMPONENT
======================================== */

function Signup() {
  return (
    <div className="cs-page">
      <SignupShowcase />
      <SignupForm />
    </div>
  );
}

export default Signup;
