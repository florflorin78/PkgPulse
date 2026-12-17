import { ADSENSE_CLIENT, GOOGLE_CONSENT_TOOL } from "./data/siteConfig.js";

// The choice of the visitor about the ad cookies, saved in the browser.
// "yes" = ads can use cookies, "no" = no ads at all, null = not asked yet
const KEY = "pkgpulse_consent";

export function readConsent() {
  // with the Google tool, Google asks the visitor itself
  if (GOOGLE_CONSENT_TOOL) return "yes";
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
}

export function saveConsent(answer) {
  try {
    localStorage.setItem(KEY, answer);
  } catch {
    // the browser does not allow storage, the banner will come back next time
  }
  // the ad boxes on the page listen for this, so they appear without a reload
  window.dispatchEvent(new Event("consent-changed"));
}

export function adsEnabled() {
  return ADSENSE_CLIENT !== "";
}

// the AdSense script is added only once, and only after the visitor said yes
let scriptAdded = false;
export function loadAdsScript() {
  if (scriptAdded || !adsEnabled()) return;
  scriptAdded = true;
  const script = document.createElement("script");
  script.async = true;
  script.crossOrigin = "anonymous";
  script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}`;
  document.head.appendChild(script);
}
