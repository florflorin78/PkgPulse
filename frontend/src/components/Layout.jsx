import { Suspense, useState } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext.jsx";
import { CONTACT_EMAIL, OWNER_NAME, REPO_URL, SITE_NAME } from "../data/siteConfig.js";
import ConsentBanner from "./ConsentBanner.jsx";
import ScrollHelpers from "./ScrollHelpers.jsx";
import { adsEnabled } from "../consent.js";
import styles from "./Layout.module.css";

// private: only for logged in users
const USER_LINKS = [
  { to: "/", label: "Feed" },
  { to: "/customize", label: "Customize" },
  { to: "/setup", label: "My Setup" },
];

const PUBLIC_LINKS = [
  { to: "/distros", label: "Distros" },
  { to: "/gallery", label: "Gallery" },
  { to: "/learn", label: "Learn" },
  { to: "/about", label: "About" },
];

// start with the OS theme
function startTheme() {
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function navClass({ isActive }) {
  return isActive ? `${styles.link} ${styles.active}` : styles.link;
}

export default function Layout({ total, selected, error, waking, onRetry }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [theme, setTheme] = useState(startTheme);
  // on a phone the menu is closed until the button is pressed
  const [menuOpen, setMenuOpen] = useState(false);

  function handleTheme() {
    const newTheme = theme === "dark" ? "light" : "dark";
    setTheme(newTheme);
    document.documentElement.dataset.theme = newTheme;
  }

  function handleLogout() {
    logout();
    setMenuOpen(false);
    navigate("/login");
  }

  const links = user ? [...USER_LINKS, ...PUBLIC_LINKS] : PUBLIC_LINKS;

  return (
    <>
      <ScrollHelpers />
      <ConsentBanner />
      <a href="#main" className="skip-link">
        Skip to content
      </a>

      <header className={styles.header}>
        <Link to="/" className={styles.brand}>
          🐧 PkgPulse
        </Link>

        <button
          className={styles.menuButton}
          onClick={() => setMenuOpen(!menuOpen)}
          aria-expanded={menuOpen}
          aria-controls="main-menu"
        >
          {menuOpen ? "✕ Close" : "☰ Menu"}
        </button>

        <nav
          id="main-menu"
          className={menuOpen ? `${styles.nav} ${styles.open}` : styles.nav}
          aria-label="Main menu"
          data-testid="nav"
        >
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.to === "/"}
              className={navClass}
              onClick={() => setMenuOpen(false)}
            >
              {l.label}
            </NavLink>
          ))}
        </nav>

        <div className={styles.right}>
          {user ? (
            <>
              <span className={styles.count}>
                {total} packages, {selected} selected
              </span>
              <NavLink to="/profile" className={styles.user} title="My profile">
                <span className={styles.avatar} aria-hidden="true">
                  {user.name.charAt(0).toUpperCase()}
                </span>
                {user.name}
              </NavLink>
              <button className={styles.outline} onClick={handleLogout} data-testid="logout">
                Log out
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login" className={navClass}>
                Log in
              </NavLink>
              <NavLink to="/register" className={styles.signup}>
                Sign up
              </NavLink>
            </>
          )}
          <button
            className={styles.outline}
            onClick={handleTheme}
            aria-pressed={theme === "dark"}
            title={theme === "dark" ? "Light mode" : "Dark mode"}
          >
            {theme === "dark" ? "☀️" : "🌙"}
          </button>
        </div>
      </header>

      <main id="main" className={styles.main} tabIndex={-1}>
        {waking && !error && (
          <p className="tip" role="status">
            The server was sleeping (free hosting) and it is waking up now. This can take up to a
            minute, only the first time.
          </p>
        )}
        {error && (
          <div className={`error ${styles.errorBox}`} role="alert" data-testid="error">
            <p>
              Something went wrong: {error}. Is the API running? (
              <code>cd backend && npm run dev</code>)
            </p>
            <button className="btn-secondary" onClick={onRetry}>
              Try again
            </button>
          </div>
        )}
        {/* the pages that load later show this text for a moment */}
        <Suspense fallback={<p className="empty">Loading the page...</p>}>
          <Outlet />
        </Suspense>
      </main>

      <footer className={styles.footer}>
        <div className={styles.columns}>
          <div>
            <strong>🐧 {SITE_NAME}</strong>
            <p>
              Pick your distro and your apps, get one command. Free for everybody, no account needed to look around.
            </p>
          </div>
          <nav aria-label="Explore">
            <h3>Explore</h3>
            <Link to="/distros">Distros</Link>
            <Link to="/quiz">Quiz</Link>
            <Link to="/learn">Learn</Link>
            <Link to="/gallery">Gallery</Link>
          </nav>
          <nav aria-label="Project">
            <h3>Project</h3>
            <Link to="/about">About</Link>
            <Link to="/donate">Support us ❤️</Link>
            <a href={REPO_URL} target="_blank" rel="noreferrer">
              GitHub
            </a>
            <a href={`mailto:${CONTACT_EMAIL}`}>Contact</a>
          </nav>
          <nav aria-label="Legal">
            <h3>Legal</h3>
            <Link to="/terms">Terms and Conditions</Link>
            <Link to="/privacy">Privacy Policy</Link>
            {adsEnabled() && (
              <button
                className={styles.linkButton}
                onClick={() => window.dispatchEvent(new Event("open-consent"))}
              >
                Cookie settings
              </button>
            )}
          </nav>
        </div>
        <p className={styles.small}>
          © 2026 {SITE_NAME} by {OWNER_NAME}. Linux distros and packages belong to their projects,
          this site is not part of them.
        </p>
      </footer>
    </>
  );
}
