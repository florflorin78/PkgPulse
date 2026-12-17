import { useEffect, useState } from "react";
import { AD_SLOTS, ADSENSE_CLIENT } from "../data/siteConfig.js";
import { readConsent } from "../consent.js";
import styles from "./AdSlot.module.css";

// One place for an ad. It shows an ad only when ads are turned on
// and the visitor accepted the cookies. Otherwise it takes no space.
// While you work on the site (npm run dev) an empty box shows where the ad will be.
export default function AdSlot({ name }) {
  const [consent, setConsent] = useState(readConsent);
  const slot = AD_SLOTS[name];
  const ready = ADSENSE_CLIENT !== "" && slot && consent === "yes";

  useEffect(() => {
    function handleChange() {
      setConsent(readConsent());
    }
    window.addEventListener("consent-changed", handleChange);
    return () => window.removeEventListener("consent-changed", handleChange);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      // this asks AdSense to fill the box below
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      // an ad blocker can stop it, the page works the same
    }
  }, [ready]);

  if (!ready) {
    if (import.meta.env.DEV) {
      return <div className={styles.preview}>Ad space ({name})</div>;
    }
    return null;
  }

  return (
    <aside className={styles.ad} aria-label="Advertisement">
      <span className={styles.label}>Advertisement</span>
      <ins
        className="adsbygoogle"
        style={{ display: "block" }}
        data-ad-client={ADSENSE_CLIENT}
        data-ad-slot={slot}
        data-ad-format="auto"
        data-full-width-responsive="true"
      />
    </aside>
  );
}
