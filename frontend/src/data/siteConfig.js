// The details of the site are in one place. Change them here, not in every page.

export const SITE_NAME = "PkgPulse";

// TODO: your address after the site is online (without / at the end)
export const SITE_URL = "https://pkgpulse.example.com";

// TODO: your real email (privacy questions, deleting data, bugs)
export const CONTACT_EMAIL = "contact@pkgpulse.example.com";

export const REPO_URL = "https://github.com/florflorin78/PkgPulse";

// The name of the person who runs the site (shown in Terms and Privacy)
export const OWNER_NAME = "Florin Budacu";

// Donation links.
// TODO: these 3 addresses are examples, change them with your own pages
// (make a free account on the site, then copy your page address here).
// An empty text ("") hides that button.
export const DONATE_LINKS = [
  {
    id: "kofi",
    name: "Ko-fi",
    icon: "☕",
    text: "One time support, no account needed for you",
    url: "https://ko-fi.com/CHANGE_ME",
  },
  {
    id: "paypal",
    name: "PayPal",
    icon: "💳",
    text: "Pay with your PayPal account or with a card",
    url: "https://www.paypal.com/paypalme/CHANGE_ME",
  },
  {
    id: "github",
    name: "GitHub Sponsors",
    icon: "💜",
    text: "Monthly support, for developers",
    url: "https://github.com/sponsors/CHANGE_ME",
  },
];

// Last change of the legal pages
export const LEGAL_DATE = "December 2026";

// ADS (Google AdSense)
// TODO: after AdSense approves the site, write your publisher id here, like "ca-pub-1234567890123456",
// and the ids of the ad units you make in AdSense. With an empty id there are no ads and no cookie banner.
export const ADSENSE_CLIENT = "";
// true = you turned on the free consent message of Google (AdSense > Privacy & messaging).
// Then Google asks the visitors in the EU, and our own cookie banner is not shown.
// false = our banner asks first, and the ads are loaded only after "Accept".
export const GOOGLE_CONSENT_TOOL = false;
export const AD_SLOTS = {
  home: "",
  distros: "",
  learn: "",
  guide: "",
  distro: "",
};
