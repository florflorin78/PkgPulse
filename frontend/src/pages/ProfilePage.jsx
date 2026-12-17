import { useState } from "react";
import { Link } from "react-router-dom";
import { deleteAccount, exportMyData } from "../api.js";
import { useAuth } from "../auth/AuthContext.jsx";
import { formatDate, getCategoryStyle } from "../helpers.js";
import Mascot from "../components/visuals/Mascot.jsx";
import usePageTitle from "../usePageTitle.js";
import styles from "./ProfilePage.module.css";

export default function ProfilePage({ packages, distro, onClearSetup }) {
  usePageTitle("My profile");
  const { user, logout } = useAuth();
  const [clearing, setClearing] = useState(false);
  // the "my data" part of the page
  const [deleting, setDeleting] = useState(false);
  const [password, setPassword] = useState("");
  const [dataMessage, setDataMessage] = useState("");
  const [dataError, setDataError] = useState("");

  const selected = packages.filter((p) => p.selected);

  // how many selected packages in each category, the biggest first
  const counts = {};
  for (const p of selected) {
    const name = p.category || "No category";
    counts[name] = (counts[name] || 0) + 1;
  }
  const rows = Object.entries(counts).sort((a, b) => b[1] - a[1]);
  const biggest = rows.length > 0 ? rows[0][1] : 1;

  async function handleClear() {
    const ok = window.confirm(`Remove all ${selected.length} packages from My Setup?`);
    if (!ok) return;
    setClearing(true);
    await onClearSetup();
    setClearing(false);
  }

  // downloads a JSON file with everything the server stores about the user
  async function handleDownload() {
    setDataError("");
    setDataMessage("");
    try {
      const data = await exportMyData();
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = "pkgpulse-my-data.json";
      link.click();
      URL.revokeObjectURL(link.href);
      setDataMessage("The file was downloaded.");
    } catch (err) {
      setDataError(err.message);
    }
  }

  async function handleDelete(e) {
    e.preventDefault();
    setDataError("");
    setDataMessage("");
    const ok = window.confirm("Delete your account and all your data? This cannot be undone.");
    if (!ok) return;
    try {
      await deleteAccount(password);
      logout();
      // the whole page is loaded again, so nothing of the old account stays in memory
      window.location.assign("/");
    } catch (err) {
      setDataError(err.message);
    }
  }

  return (
    <div className={styles.page}>
      <section className={styles.head}>
        <div className={styles.banner} aria-hidden="true" />
        <div className={styles.headBody}>
          <span className={styles.avatar} aria-hidden="true">
            {user.name.charAt(0).toUpperCase()}
          </span>
          <div className={styles.who}>
            <h2>{user.name}</h2>
            <p className="muted">
              {user.email} · member since {formatDate(user.created_at)}
            </p>
          </div>
          {distro && (
            <Link to={`/distros/${distro.id}`} className={styles.distro} title={distro.name}>
              <Mascot id={distro.id} color={distro.color} size={56} />
            </Link>
          )}
        </div>
      </section>

      <div className={styles.stats}>
        <div className={styles.stat}>
          <span className={styles.statIcon} aria-hidden="true">
            📦
          </span>
          <strong>{packages.length}</strong>
          <span>packages in my list</span>
        </div>
        <div className={styles.stat}>
          <span className={styles.statIcon} aria-hidden="true">
            ✅
          </span>
          <strong>{selected.length}</strong>
          <span>in My Setup</span>
        </div>
        <div className={styles.stat}>
          <span className={styles.statIcon} aria-hidden="true">
            🐧
          </span>
          <strong>{distro ? distro.name : "-"}</strong>
          <span>my distro</span>
        </div>
      </div>

      <section className={styles.card}>
        <h3>My setup by category</h3>
        {rows.length === 0 ? (
          <div className={styles.empty}>
            <span aria-hidden="true">🌱</span>
            <p>Nothing selected yet.</p>
            <p className="muted">
              <Link to="/">Go to the feed</Link> and press &quot;Add to My Setup&quot;.
            </p>
          </div>
        ) : (
          <ul className={styles.bars}>
            {rows.map(([name, count]) => (
              <li key={name}>
                <span>
                  {getCategoryStyle(name).emoji} {name}
                </span>
                <span className={styles.track}>
                  <span className={styles.fill} style={{ width: `${(count / biggest) * 100}%` }} />
                </span>
                <strong>{count}</strong>
              </li>
            ))}
          </ul>
        )}

        <div className={styles.actions}>
          <Link to="/setup" className="btn-primary">
            Get my install command →
          </Link>
          {selected.length > 0 && (
            <button className="btn-secondary" onClick={handleClear} disabled={clearing}>
              {clearing ? "Removing..." : "Start my setup again"}
            </button>
          )}
        </div>
      </section>

      <section className={styles.card}>
        <h3>My data</h3>
        <p className="muted">
          We store your name, your email, a hash of your password and your list of packages. Read
          the <Link to="/privacy">Privacy Policy</Link>.
        </p>

        <button className="btn-secondary" onClick={handleDownload}>
          ⬇ Download my data
        </button>

        {dataMessage && (
          <p className="ok" role="status">
            {dataMessage}
          </p>
        )}
        {dataError && !deleting && (
          <p className="error" role="alert">
            {dataError}
          </p>
        )}
      </section>

      <section className={`${styles.card} ${styles.dangerZone}`}>
        <h3>Delete my account</h3>
        {deleting ? (
          <form onSubmit={handleDelete} className={styles.deleteForm}>
            <label htmlFor="delete-password">Type your password to confirm</label>
            <input
              id="delete-password"
              type="password"
              className={styles.password}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              required
            />
            {dataError && (
              <p className="error" role="alert">
                {dataError}
              </p>
            )}
            <div className={styles.actions}>
              <button type="submit" className={styles.danger}>
                Delete everything
              </button>
              <button type="button" className="btn-secondary" onClick={() => setDeleting(false)}>
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <>
            <p className="muted">Your account and your packages are deleted at once.</p>
            <button className={styles.danger} onClick={() => setDeleting(true)}>
              Delete my account
            </button>
          </>
        )}
      </section>
    </div>
  );
}
