import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  FLATHUB_COMMAND,
  canUseFlatpak,
  flatpakCommand,
  getCategoryStyle,
  installCommand,
  isAvailable,
  updateCommand,
} from "../helpers.js";
import Mascot from "../components/visuals/Mascot.jsx";
import usePageTitle from "../usePageTitle.js";
import styles from "./SetupPage.module.css";

export default function SetupPage({ packages, distros, distro, onChangeDistro, onToggle }) {
  usePageTitle("My Setup");
  // "", "copied" or "failed"
  const [copyState, setCopyState] = useState("");

  const selected = packages.filter((p) => p.selected);

  let script = "";
  let available = [];
  let missing = [];
  let flatpakApps = [];
  if (distro) {
    available = selected.filter((p) => isAvailable(p, distro));
    flatpakApps = selected.filter((p) => canUseFlatpak(p, distro));
    missing = selected.filter((p) => !isAvailable(p, distro) && !canUseFlatpak(p, distro));
    let names = available.map((p) => p.install);
    // the apps from Flathub need flatpak itself
    if (flatpakApps.length > 0 && !names.includes("flatpak")) {
      names = [...names, "flatpak"];
    }
    script = updateCommand(distro.manager) + "\n" + installCommand(names, distro.manager);
    if (flatpakApps.length > 0) {
      const ids = flatpakApps.map((p) => p.flatpak);
      script = script + "\n" + FLATHUB_COMMAND + "\n" + flatpakCommand(ids);
    }
  }

  // the "Copied" message goes away after 2 seconds
  useEffect(() => {
    if (copyState === "") return;
    const timer = setTimeout(() => setCopyState(""), 2000);
    return () => clearTimeout(timer);
  }, [copyState]);

  // saves the commands as a file that can be run with bash
  function handleDownload() {
    const file = new Blob(["#!/bin/bash\nset -e\n\n" + script + "\n"], { type: "text/x-sh" });
    const url = URL.createObjectURL(file);
    const link = document.createElement("a");
    link.href = url;
    link.download = "pkgpulse-setup.sh";
    link.click();
    URL.revokeObjectURL(url);
  }

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(script);
      setCopyState("copied");
    } catch {
      // the browser did not allow the clipboard, the text can still be selected by hand
      setCopyState("failed");
    }
  }

  let copyLabel = "📋 Copy command";
  if (copyState === "copied") copyLabel = "✓ Copied!";
  if (copyState === "failed") copyLabel = "Select it by hand";

  return (
    <div className={styles.page}>
      <section className={styles.hero}>
        <div className={styles.heroText}>
          <p className={styles.kicker}>The finish line 🏁</p>
          <h2>My Setup</h2>
          <p>
            {selected.length === 0
              ? "Pick a few apps and your install command shows up here."
              : `${selected.length} packages, one command. Paste it in a terminal and you are done.`}
          </p>

          <label className={styles.distroSelect}>
            <span>My distro</span>
            <select
              value={distro ? distro.id : ""}
              onChange={(e) => onChangeDistro(e.target.value)}
            >
              <option value="" disabled>
                Choose a distro
              </option>
              {distros.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
          </label>
        </div>

        {distro && (
          <div className={styles.heroMascot}>
            <Mascot id={distro.id} color={distro.color} size={130} />
          </div>
        )}
      </section>

      {/* the 3 steps of the site, the last one is this page */}
      <ol className={styles.progress}>
        <li className={distro ? styles.done : ""}>
          <span>{distro ? "✓" : "1"}</span> Choose a distro
        </li>
        <li className={selected.length > 0 ? styles.done : ""}>
          <span>{selected.length > 0 ? "✓" : "2"}</span> Pick your apps
        </li>
        <li className={styles.current}>
          <span>3</span> Copy and run
        </li>
      </ol>

      <div className={styles.setup}>
        <section className={styles.card}>
          <div className={styles.cardHead}>
            <h3>Selected packages</h3>
            <span className={styles.pill}>{selected.length}</span>
          </div>
          {selected.length === 0 ? (
            <div className={styles.empty}>
              <span aria-hidden="true">📦</span>
              <p>Nothing selected yet.</p>
              <p className="muted">
                Go to the <Link to="/">feed</Link> or build a desktop in{" "}
                <Link to="/customize">Customize</Link>.
              </p>
            </div>
          ) : (
            <ul className={styles.selectedList}>
              {selected.map((p) => (
                <li key={p.id}>
                  <span className={styles.emoji} aria-hidden="true">
                    {getCategoryStyle(p.category).emoji}
                  </span>
                  <Link to={`/packages/${p.id}`} className={styles.name}>
                    {p.name}
                  </Link>
                  <button
                    className={styles.remove}
                    onClick={() => onToggle(p.id)}
                    aria-label={`Remove ${p.name} from setup`}
                    title="Remove"
                  >
                    ✕
                  </button>
                </li>
              ))}
            </ul>
          )}
          <Link to="/" className={styles.addMore}>
            ＋ Add more packages
          </Link>
        </section>

        <section className={styles.card}>
          <h3>Your install command</h3>
          {!distro && <p className="empty">Choose your distro above to get the command.</p>}
          {distro && selected.length === 0 && (
            <p className="empty">Add some packages first, the command is made from them.</p>
          )}
          {distro && selected.length > 0 && (
            <>
              <div className={styles.stats}>
                <span className={styles.statOk}>✓ {available.length} from the repos</span>
                {flatpakApps.length > 0 && (
                  <span className={styles.statFlat}>📦 {flatpakApps.length} from Flathub</span>
                )}
                {missing.length > 0 && (
                  <span className={styles.statMissing}>⚠ {missing.length} not available</span>
                )}
              </div>

              <div className={styles.terminal}>
                <div className={styles.terminalBar}>
                  <span className={styles.dots} aria-hidden="true">
                    <i />
                    <i />
                    <i />
                  </span>
                  <span className={styles.file}>pkgpulse-setup.sh</span>
                  <button
                    className={
                      copyState === "copied" ? `${styles.copy} ${styles.copied}` : styles.copy
                    }
                    onClick={handleCopy}
                  >
                    {copyState === "copied" ? "✓ Copied" : "Copy"}
                  </button>
                </div>
                <pre className={styles.script}>
                  {script.split("\n").map((line, i) => (
                    <span key={i} className={styles.line}>
                      {line}
                    </span>
                  ))}
                </pre>
              </div>

              <div className={styles.buttons}>
                <button className={`btn-primary ${styles.bigButton}`} onClick={handleCopy}>
                  {copyLabel}
                </button>
                <button className="btn-secondary" onClick={handleDownload}>
                  ⬇ Download .sh
                </button>
              </div>
              <p className="muted" role="status">
                {copyState === "copied"
                  ? "The command is in your clipboard. Paste it in the terminal."
                  : "Or run the file with: bash pkgpulse-setup.sh"}
              </p>

              {flatpakApps.length > 0 && (
                <p className="tip">
                  Not in the {distro.name} repos, so they are installed with Flatpak:{" "}
                  {flatpakApps.map((p) => p.name).join(", ")}.
                </p>
              )}
              {missing.length > 0 && (
                <p className={styles.warning}>
                  Not in the {distro.name} repos: {missing.map((p) => p.name).join(", ")}. Skip them
                  or install them by hand.
                </p>
              )}
            </>
          )}

          <h3 className={styles.howTitle}>How to run it</h3>
          <ol className={styles.howSteps}>
            <li>
              After installing Linux, open the Terminal (<kbd>Ctrl</kbd> + <kbd>Alt</kbd> +{" "}
              <kbd>T</kbd>).
            </li>
            <li>
              Paste the command with <kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>V</kbd> and press{" "}
              <kbd>Enter</kbd>.
            </li>
            <li>Type your password. You will not see it while typing, that is normal.</li>
            <li>
              When it asks, press <kbd>Y</kbd> and <kbd>Enter</kbd>. Done! 🎉
            </li>
          </ol>
        </section>
      </div>
    </div>
  );
}
