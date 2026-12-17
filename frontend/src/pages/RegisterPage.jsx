import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext.jsx";
import usePageTitle from "../usePageTitle.js";
import AuthSide from "../components/AuthSide.jsx";
import styles from "./AuthForm.module.css";

const PASSWORD_MIN = 8;
const STRENGTH = ["Too short", "Weak", "OK", "Good", "Strong"];

// one point for each rule the password follows (0 when it is too short)
function passwordScore(password) {
  if (password.length < PASSWORD_MIN) return 0;
  let score = 1;
  if (password.length >= 12) score++;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score++;
  if (/[0-9]/.test(password) && /[^A-Za-z0-9]/.test(password)) score++;
  return score;
}

export default function RegisterPage() {
  usePageTitle("Create account");
  const { user, register } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);

  if (user) return <Navigate to="/" replace />;

  const score = passwordScore(password);

  function validate() {
    if (!name.trim()) return "The name is required.";
    if (!email.includes("@")) return "Invalid email.";
    if (password.length < PASSWORD_MIN) {
      return `The password must have at least ${PASSWORD_MIN} characters.`;
    }
    if (password !== confirm) return "The passwords are not the same.";
    return "";
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const message = validate();
    if (message) {
      setError(message);
      return;
    }
    setError("");
    setSending(true);
    try {
      await register(name.trim(), email, password);
      navigate("/", { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setSending(false);
    }
  }

  return (
    <div className={styles.split}>
      <section className={styles.wrap}>
        <div className={styles.intro}>
          <span className={styles.logo} aria-hidden="true">
            🐧
          </span>
          <h2>Create your account</h2>
          <p>You get all the packages of PkgPulse. Pick the ones you want and get one command.</p>
        </div>

        <form className={`card ${styles.form}`} onSubmit={handleSubmit} noValidate>
          <label>
            Name
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoComplete="name"
              data-testid="register-name"
            />
          </label>
          <label>
            Email
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              data-testid="register-email"
            />
          </label>
          <label>
            Password
            <span className={styles.passwordRow}>
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="new-password"
                aria-describedby="strength"
                data-testid="register-password"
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

          {password && (
            <div className={styles.strength} id="strength">
              <span className={styles.bar}>
                <span className={styles[`level${score}`]} style={{ width: `${score * 25}%` }} />
              </span>
              <span>{STRENGTH[score]}</span>
            </div>
          )}

          <label>
            Confirm the password
            <input
              type={showPassword ? "text" : "password"}
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              autoComplete="new-password"
              data-testid="register-confirm"
            />
          </label>

          {error && (
            <p className="error" role="alert" data-testid="register-error">
              {error}
            </p>
          )}

          <button
            type="submit"
            className="btn-primary"
            disabled={sending}
            data-testid="register-submit"
          >
            {sending ? "Creating..." : "Create account"}
          </button>

          <p className={styles.alt}>
            Already have an account? <Link to="/login">Log in</Link>
          </p>
        </form>
      </section>
      <AuthSide />
    </div>
  );
}
