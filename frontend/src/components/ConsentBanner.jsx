import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { adsEnabled, loadAdsScript, readConsent, saveConsent } from "../consent.js";
import styles from "./ConsentBanner.module.css";

// Asks the visitor about the ad cookies (needed by the law in the EU).
// It appears only if ads are turned on in siteConfig.js.
export default function ConsentBanner() {
  const [answer, setAnswer] = useState(readConsent);

  // the "Cookie settings" link in the footer opens the banner again
  useEffect(() => {
    function handleOpen() {
      setAnswer(null);
    }
    window.addEventListener("open-consent", handleOpen);
    return () => window.removeEventListener("open-consent", handleOpen);
  }, []);

  useEffect(() => {
    if (answer === "yes") loadAdsScript();
  }, [answer]);

  if (!adsEnabled() || answer !== null) return null;

  function choose(value) {
    saveConsent(value);
    setAnswer(value);
  }

  return (
    <div className={styles.banner} role="dialog" aria-label="Cookies">
      <p>
        🍪 PkgPulse is free because of a few ads. The ads use cookies, only if you agree. Read the{" "}
        <Link to="/privacy">Privacy Policy</Link>.
      </p>
      <div className={styles.buttons}>
        <button className="btn-secondary" onClick={() => choose("no")}>
          No, thanks
        </button>
        <button className="btn-primary" onClick={() => choose("yes")}>
          Accept
        </button>
      </div>
    </div>
  );
}
