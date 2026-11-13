
import { useEffect, useState } from "react";
import {
  ShieldCheck,
  ArrowRight,
  LockKeyhole,
  BookOpenCheck,
  Award,
} from "lucide-react";

import Dashboard from "./Dashboard";
import AdminApp from "./admin/AdminApp";
import ActivateInvitation from "./ActivateInvitation";
import "./App.css";

const API_URL = "http://127.0.0.1:8000";
const TOKEN_KEY = "access_token";

const EMPTY_FORM = {
  firstName: "",
  lastName: "",
  email: "",
  password: "",
  confirmPassword: "",
  professionalPosition: "",
  dateOfBirth: "",
  phoneNumber: "",
};

const POSITIONS = [
  ["employee", "Employee"],
  ["manager", "Manager"],
  ["team_leader", "Team Leader"],
  ["it_security", "IT / Security Staff"],
  ["student", "Student"],
  ["other", "Other"],
];

export default function App() {
  const isInvitationPage = ["/activate-invitation", "/activate-account"].includes(
    window.location.pathname.replace(/\/$/, "")
  );

  const [page, setPage] = useState("welcome");

  const [token, setToken] = useState(
    () => localStorage.getItem(TOKEN_KEY) || ""
  );

  const [user, setUser] = useState(null);
  const [checkingSession, setCheckingSession] = useState(true);

  const [form, setForm] = useState({ ...EMPTY_FORM });
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  // ==========================================
  // RESTORE EXISTING SESSION
  // ==========================================

  useEffect(() => {
    if (isInvitationPage) {
      setCheckingSession(false);
      return;
    }

    let cancelled = false;

    async function restoreSession() {
      const saved = localStorage.getItem(TOKEN_KEY);

      if (!saved) {
        if (!cancelled) {
          setCheckingSession(false);
        }
        return;
      }

      try {
        const response = await fetch(`${API_URL}/users/me`, {
          headers: {
            Authorization: `Bearer ${saved}`,
          },
        });

        if (!response.ok) {
          throw new Error("Invalid session");
        }

        const profile = await response.json();

        if (!cancelled) {
          setToken(saved);
          setUser(profile);
          setPage("dashboard");
        }
      } catch {
        if (!cancelled) {
          localStorage.removeItem(TOKEN_KEY);
          setToken("");
          setUser(null);
          setPage("welcome");
        }
      } finally {
        if (!cancelled) {
          setCheckingSession(false);
        }
      }
    }

    restoreSession();

    return () => {
      cancelled = true;
    };
  }, []);

  // ==========================================
  // FORM HELPERS
  // ==========================================

  function updateField(event) {
    const { name, value } = event.target;

    setForm((old) => ({
      ...old,
      [name]: value,
    }));
  }

  function changePage(next) {
    setPage(next);
    setMessage("");
    setSuccess(false);
    setShowPassword(false);
    setShowConfirm(false);

    setForm((old) => ({
      ...old,
      password: "",
      confirmPassword: "",
    }));
  }

  // ==========================================
  // REGISTER - REGULAR USER ACCOUNT
  // ==========================================

  async function handleRegister(event) {
    event.preventDefault();
    setMessage("");
    setSuccess(false);

    if (!form.firstName.trim() || !form.lastName.trim()) {
      setMessage("Please enter your full name.");
      return;
    }

    if (!form.professionalPosition) {
      setMessage("Please select your professional position.");
      return;
    }

    if (form.password.length < 12) {
      setMessage("Password must contain at least 12 characters.");
      return;
    }

    if (form.password !== form.confirmPassword) {
      setMessage("Passwords do not match.");
      return;
    }

    if (
      form.dateOfBirth &&
      form.dateOfBirth > new Date().toISOString().slice(0, 10)
    ) {
      setMessage("Date of birth cannot be in the future.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          full_name:
            `${form.firstName.trim()} ${form.lastName.trim()}`,
          email: form.email.trim().toLowerCase(),
          password: form.password,
          professional_position: form.professionalPosition,
          date_of_birth: form.dateOfBirth || null,
          phone_number: form.phoneNumber.trim() || null,
        }),
      });

      const body = await response.json().catch(() => ({}));

      if (response.status === 409) {
        setMessage("This email is already registered.");
        return;
      }

      if (!response.ok) {
        setMessage(
          typeof body.detail === "string"
            ? body.detail
            : "Registration failed. Check your details."
        );
        return;
      }

      setForm({
        ...EMPTY_FORM,
        email: form.email,
      });

      setPage("login");
      setSuccess(true);
      setShowPassword(false);
      setShowConfirm(false);
      setMessage(
        "Account created successfully. Please sign in."
      );
    } catch {
      setMessage("Cannot connect to the backend server.");
    } finally {
      setLoading(false);
    }
  }

  // ==========================================
  // LOGIN - USER AND ADMIN
  // ==========================================

  async function handleLogin(event) {
    event.preventDefault();
    setMessage("");
    setSuccess(false);
    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: form.email.trim().toLowerCase(),
          password: form.password,
        }),
      });

      if (response.status === 401) {
        setMessage("Invalid email or password.");
        return;
      }

      if (!response.ok) {
        setMessage("Login failed. Please try again.");
        return;
      }

      const data = await response.json();

      if (!data.access_token) {
        setMessage("Invalid authentication response.");
        return;
      }

      const profileResponse = await fetch(
        `${API_URL}/users/me`,
        {
          headers: {
            Authorization: `Bearer ${data.access_token}`,
          },
        }
      );

      if (!profileResponse.ok) {
        setMessage("Could not verify your session.");
        return;
      }

      const profile = await profileResponse.json();

      localStorage.setItem(TOKEN_KEY, data.access_token);
      localStorage.removeItem("token");
      localStorage.removeItem("auth_token");

      setUser(profile);
      setToken(data.access_token);

      setForm((old) => ({
        ...old,
        password: "",
        confirmPassword: "",
      }));

      setShowPassword(false);
      setShowConfirm(false);
      setPage("dashboard");
    } catch {
      setMessage("Cannot reach the backend. Check FastAPI.");
    } finally {
      setLoading(false);
    }
  }

  // ==========================================
  // LOGOUT
  // ==========================================

  function handleLogout() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem("token");
    localStorage.removeItem("auth_token");

    setToken("");
    setUser(null);
    setPage("welcome");

    setForm({ ...EMPTY_FORM });
    setMessage("");
    setSuccess(false);
    setShowPassword(false);
    setShowConfirm(false);
  }

  // ==========================================
  // INVITATION ACTIVATION FROM EMAIL LINK
  // ==========================================

  // The activation page takes priority even if an admin is already logged in.
  // This allows an invited user to open their invitation on the same browser.
  if (isInvitationPage) {
    const leaveInvitation = (destination) => {
      window.history.replaceState({}, "", "/");
      changePage(destination);
    };

    return (
      <ActivateInvitation
        onLogin={() => leaveInvitation("login")}
        onWelcome={() => leaveInvitation("welcome")}
      />
    );
  }

  // ==========================================
  // CHECK SESSION
  // ==========================================

  if (checkingSession) {
    return (
      <div className="login-page">
        <div className="login-card auth-loading">
          <h1>Security Awareness</h1>

          <p className="subtitle">
            Checking your session...
          </p>
        </div>
      </div>
    );
  }

  // ==========================================
  // REDIRECT BASED ON BACKEND ROLE
  // ==========================================

  if (page === "dashboard" && token && user) {
    if (user.role === "admin") {
      return (
        <AdminApp
          user={user}
          token={token}
          onLogout={handleLogout}
        />
      );
    }

    return (
      <Dashboard
        user={user}
        token={token}
        onLogout={handleLogout}
      />
    );
  }

  // ==========================================
  // WELCOME LANDING PAGE
  // ==========================================

  if (page === "welcome") {
    return (
      <div className="welcome-landing">
        <header className="welcome-navbar">
          <div className="welcome-brand">
            <div className="welcome-brand-icon">
              <ShieldCheck
                size={29}
                strokeWidth={2}
              />
            </div>

            <span className="welcome-brand-name">
              Security Awareness Tool
            </span>
          </div>

          <nav
            className="welcome-nav-actions"
            aria-label="Account navigation"
          >
            <button
              type="button"
              onClick={() => changePage("login")}
            >
              Login
            </button>

            <button
              type="button"
              onClick={() => changePage("register")}
            >
              Register
            </button>
          </nav>
        </header>

        <main className="welcome-hero">
          <div className="welcome-hero-content">
            <h1>
              Welcome to{" "}
              <span>Security Awareness</span>
            </h1>

            <p className="welcome-description">
              Learn to recognize cyber threats,
              protect your digital identity,
              and build the knowledge to stay
              safe in an increasingly connected world.
            </p>

            <button
              type="button"
              className="welcome-get-started"
              onClick={() => changePage("login")}
            >
              Get Started
              <ArrowRight size={19} />
            </button>

            <div className="welcome-features">
              <div className="welcome-feature">
                <LockKeyhole size={18} />
                <span>Stay Secure</span>
              </div>

              <div className="welcome-feature">
                <BookOpenCheck size={18} />
                <span>Interactive Learning</span>
              </div>

              <div className="welcome-feature">
                <Award size={18} />
                <span>Earn Certificates</span>
              </div>
            </div>
          </div>
        </main>

        <footer className="welcome-footer">
          © 2026 Security Awareness Tool
        </footer>
      </div>
    );
  }

  // ==========================================
  // LOGIN AND REGISTER - ORIGINAL FORMS
  // ==========================================

  const register = page === "register";

  return (
    <div className="login-page">
      <div
        className={`login-card ${register ? "register-card" : ""
          }`}
      >
        <h1>Security Awareness</h1>

        <p className="subtitle">
          {register
            ? "Create your account to start learning"
            : "Protect your digital world"}
        </p>

        <form
          onSubmit={
            register ? handleRegister : handleLogin
          }
        >
          {register && (
            <div className="name-row">
              <div>
                <label htmlFor="firstName">
                  First Name
                </label>

                <input
                  id="firstName"
                  name="firstName"
                  value={form.firstName}
                  onChange={updateField}
                  placeholder="First name"
                  autoComplete="given-name"
                  required
                />
              </div>

              <div>
                <label htmlFor="lastName">
                  Last Name
                </label>

                <input
                  id="lastName"
                  name="lastName"
                  value={form.lastName}
                  onChange={updateField}
                  placeholder="Last name"
                  autoComplete="family-name"
                  required
                />
              </div>
            </div>
          )}

          <label htmlFor="email">
            Email Address
          </label>

          <input
            id="email"
            name="email"
            type="email"
            value={form.email}
            onChange={updateField}
            placeholder="name@company.com"
            autoComplete="email"
            required
          />

          {register && (
            <>
              <label htmlFor="professionalPosition">
                Professional Position
              </label>

              <select
                id="professionalPosition"
                name="professionalPosition"
                value={form.professionalPosition}
                onChange={updateField}
                required
              >
                <option value="">
                  Select your position
                </option>

                {POSITIONS.map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>

              <div className="name-row">
                <div>
                  <label htmlFor="dateOfBirth">
                    Date of Birth{" "}
                    <span className="optional">
                      Optional
                    </span>
                  </label>

                  <input
                    id="dateOfBirth"
                    name="dateOfBirth"
                    type="date"
                    value={form.dateOfBirth}
                    max={new Date()
                      .toISOString()
                      .slice(0, 10)}
                    onChange={updateField}
                  />
                </div>

                <div>
                  <label htmlFor="phoneNumber">
                    Phone Number{" "}
                    <span className="optional">
                      Optional
                    </span>
                  </label>

                  <input
                    id="phoneNumber"
                    name="phoneNumber"
                    type="tel"
                    value={form.phoneNumber}
                    onChange={updateField}
                    placeholder="+212 6..."
                    autoComplete="tel"
                    maxLength={25}
                  />
                </div>
              </div>
            </>
          )}

          <label htmlFor="password">
            Password
          </label>

          <div className="password-field">
            <input
              id="password"
              name="password"
              type={
                showPassword ? "text" : "password"
              }
              value={form.password}
              onChange={updateField}
              placeholder="Enter your password"
              autoComplete={
                register
                  ? "new-password"
                  : "current-password"
              }
              minLength={
                register ? 12 : undefined
              }
              required
            />

            <button
              type="button"
              className="password-toggle"
              onClick={() =>
                setShowPassword((value) => !value)
              }
              aria-label={
                showPassword
                  ? "Hide password"
                  : "Show password"
              }
              aria-pressed={showPassword}
            >
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>

          {register && (
            <>
              <p className="password-help">
                Use at least 12 characters.
              </p>

              <label htmlFor="confirmPassword">
                Confirm Password
              </label>

              <div className="password-field">
                <input
                  id="confirmPassword"
                  name="confirmPassword"
                  type={
                    showConfirm
                      ? "text"
                      : "password"
                  }
                  value={form.confirmPassword}
                  onChange={updateField}
                  placeholder="Confirm password"
                  autoComplete="new-password"
                  required
                />

                <button
                  type="button"
                  className="password-toggle"
                  onClick={() =>
                    setShowConfirm((value) => !value)
                  }
                  aria-label={
                    showConfirm
                      ? "Hide confirmation"
                      : "Show confirmation"
                  }
                  aria-pressed={showConfirm}
                >
                  {showConfirm ? "Hide" : "Show"}
                </button>
              </div>
            </>
          )}

          {message && (
            <p
              className={`login-message ${success ? "success" : ""
                }`}
              role="status"
            >
              {message}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
          >
            {loading
              ? "Please wait..."
              : register
                ? "Create Account"
                : "Sign In"}
          </button>

          <p className="register-link">
            {register
              ? "Already have an account? "
              : "Don't have an account? "}

            <a
              href={
                register ? "#login" : "#register"
              }
              onClick={(event) => {
                event.preventDefault();

                changePage(
                  register ? "login" : "register"
                );
              }}
            >
              {register ? "Sign In" : "Sign Up"}
            </a>
          </p>

          <p className="register-link">
            <a
              href="#welcome"
              onClick={(event) => {
                event.preventDefault();
                changePage("welcome");
              }}
            >
              Back to Welcome
            </a>
          </p>
        </form>
      </div>
    </div>
  );
}
