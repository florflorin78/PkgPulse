import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../auth/AuthContext.jsx";
import { formatDate, getCategoryStyle } from "../helpers.js";
import usePageTitle from "../usePageTitle.js";
import styles from "./ProfilePage.module.css";

export default function ProfilePage({ packages, distro, onClearSetup }) {
  usePageTitle("My profile");
  const { user } = useAuth();
  const [clearing, setClearing] = useState(false);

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

  return (
    <>
      <section className={`card ${styles.head}`}>
        <span className={styles.avatar} aria-hidden="true">
          {user.name.charAt(0).toUpperCase()}
        </span>
        <div>
          <h2>{user.name}</h2>
          <p className="muted">
            {user.email} · member since {formatDate(user.created_at)}
          </p>
        </div>
      </section>

      <div className={styles.stats}>
        <div className="card">
          <strong>{packages.length}</strong>
          <span>packages in my list</span>
        </div>
        <div className="card">
          <strong>{selected.length}</strong>
          <span>in My Setup</span>
        </div>
        <div className="card">
          <strong>{distro ? distro.name : "-"}</strong>
          <span>my distro</span>
        </div>
      </div>

      <section className="card">
        <h3>My setup by category</h3>
        {rows.length === 0 ? (
          <p className="empty">
            Nothing selected yet. <Link to="/">Go to the feed</Link> and press "Add to My Setup".
          </p>
        ) : (
          <ul className={styles.bars}>
            {rows.map(([name, count]) => (
              <li key={name}>
                <span>
                  {getCategoryStyle(name).emoji} {name}
                </span>
                <span className={styles.track}>
                  <span
                    className={styles.fill}
                    style={{ width: `${(count / biggest) * 100}%` }}
                  />
                </span>
                <strong>{count}</strong>
              </li>
            ))}
          </ul>
        )}

        <div className={styles.actions}>
          <Link to="/setup" className="btn-primary">
            Get my install command
          </Link>
          {selected.length > 0 && (
            <button className="btn-secondary" onClick={handleClear} disabled={clearing}>
              {clearing ? "Removing..." : "Start my setup again"}
            </button>
          )}
        </div>
      </section>
    </>
  );
}
