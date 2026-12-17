import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext.jsx";
import usePageTitle from "../usePageTitle.js";
import AuthSide from "../components/AuthSide.jsx";
import styles from "./AuthForm.module.css";

const DEMO_ACCOUNTS = [
  { name: "Ana", email: "ana@pkgpulse.local" },
  { name: "Bogdan", email: "bogdan@pkgpulse.local" },
];
const DEMO_PASSWORD = "parola123";

export default function LoginPage() {
  usePageTitle("Log in");
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);

  // the page the visitor wanted before he was sent here
  const target = location.state?.from?.pathname || "/";

  if (user) return <Navigate to={target} replace />;

  async function handleSubmit(e) {
    e.preventDefault();
    if (!email.trim() || !password) {
      setError("Fill in the email and the password.");
      return;
    }
    setError("");
    setSending(true);
    try {
      await login(email, password);
      navigate(target, { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setSending(false);
    }
  }

  // fills the form with a demo account
  function fillDemo(demoEmail) {
    setEmail(demoEmail);
    setPassword(DEMO_PASSWORD);
    setError("");
  }

  return (
    <div className={styles.split}>
      <section className={styles.wrap}>
        <div className={styles.intro}>
          <span className={styles.logo} aria-hidden="true">
            🐧
          </span>
          <h2>Welcome back</h2>
          <p>Log in to see your packages, your setup and your install command.</p>
        </div>

        <form className={`card ${styles.form}`} onSubmit={handleSubmit} noValidate>
          <label>
            Email
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              data-testid="login-email"
            />
          </label>
          <label>
            Password
            <span className={styles.passwordRow}>
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                data-testid="login-password"
              />
              <button
                type="button"
                className={styles.show}
                onClick={() => setShowPassword(!showPassword)}
                aria-pressed={showPassword}
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </span>
          </label>

          {error && (
            <p className="error" role="alert" data-testid="login-error">
              {error}
            </p>
          )}

          <button
            type="submit"
            className="btn-primary"
            disabled={sending}
            data-testid="login-submit"
          >
            {sending ? "Checking..." : "Log in"}
          </button>

          <p className={styles.alt}>
            No account? <Link to="/register">Create one</Link>
          </p>
        </form>

        <div className={styles.demo}>
          <p>Just looking? Try a demo account</p>
          {DEMO_ACCOUNTS.map((a) => (
            <button
              key={a.email}
              type="button"
              className="btn-secondary"
              onClick={() => fillDemo(a.email)}
            >
              {a.name}
            </button>
          ))}
        </div>
      </section>
      <AuthSide />
    </div>
  );
}
