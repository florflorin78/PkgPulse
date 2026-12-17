import LegalDoc from "../components/LegalDoc.jsx";
import { CONTACT_EMAIL, OWNER_NAME, SITE_NAME } from "../data/siteConfig.js";
import usePageTitle from "../usePageTitle.js";

const SECTIONS = [
  {
    title: "Who we are",
    paragraphs: [
      `${SITE_NAME} is run by ${OWNER_NAME} (Romania). For any question about your data, write to ${CONTACT_EMAIL}.`,
    ],
  },
  {
    title: "What we store",
    paragraphs: ["If you only look at the site, we do not ask for anything. If you make an account, we store:"],
    list: [
      "your name and your email;",
      "your password, but only as a hash (bcrypt). We cannot read it, not even we;",
      "the date when the account was made;",
      "your list of packages: the packages that you selected, and the ones you added or changed.",
    ],
  },
  {
    title: "What we do not do",
    list: [
      "We do not use analytics or tracking scripts of our own.",
      "We do not sell or share your data.",
      "We do not send newsletters. Your email is used only to log in.",
    ],
  },
  {
    title: "Cookies and the browser storage",
    paragraphs: [
      "PkgPulse itself does not set cookies. It saves a few small things in the storage of your browser (localStorage):",
      "If the site shows ads, they are loaded only after you press Accept in the cookie banner. Then Google can set its own cookies to show and measure ads. If you press No, thanks, no ad is loaded. You can change your answer any time with Cookie settings, at the bottom of every page.",
    ],
    list: [
      "a login token, so you stay logged in. It is deleted when you press Log out and it stops working after 2 hours;",
      "the distro that you chose, so the site remembers it;",
      "your answer in the cookie banner (yes or no), so we do not ask you on every page.",
    ],
  },
  {
    title: "Other companies that see your visit",
    paragraphs: [
      "Some parts of the site are loaded from other companies. Like on every website, they can see your IP address when your browser asks them for a file:",
    ],
    list: [
      "YouTube: the preview picture of a video is loaded from YouTube. The video itself is loaded only after you click Play, and it uses the youtube-nocookie.com address;",
      "the hosting companies of the website, of the server and of the database keep technical logs (IP address, time, address of the page), as every host does;",
      "Google AdSense: only after you accept the ad cookies. Google can use cookies and your IP address to show ads, also ads based on your interests. Read how Google uses data at policies.google.com/technologies/partner-sites;",
      "the donation websites (Ko-fi, PayPal, GitHub) have their own privacy rules. Donations are paid on their websites, not here.",
    ],
  },
  {
    title: "Why we may use your data",
    paragraphs: [
      "We use the data of your account to give you the account (a contract between you and the site), the technical logs to keep the site safe (a legitimate interest), and the ad cookies only with your consent, which you can take back at any time.",
    ],
  },
  {
    title: "How long we keep it",
    paragraphs: [
      "We keep your data until you delete your account. You can do that yourself, any time, on the profile page. Everything is deleted at once. The logs of the hosting companies are deleted by them, after the time they decide.",
    ],
  },
  {
    title: "Your rights",
    paragraphs: ["By the European law (GDPR) you have the right to:"],
    list: [
      "see your data: the button Download my data on the profile page gives you everything in a file;",
      "correct it, or delete it: the profile page has Delete my account;",
      "ask us to stop using it, or to give it to you in a readable format;",
      "complain to the authority of your country. In Romania it is ANSPDCP (dataprotection.ro).",
    ],
  },
  {
    title: "Security",
    paragraphs: [
      "Passwords are stored as hashes, the connection to the site uses HTTPS, and the server blocks too many wrong passwords. No site is perfectly safe, so use a password that you do not use elsewhere.",
    ],
  },
  {
    title: "Children",
    paragraphs: [
      "The site is not made for children under 16. If you are under 16, ask a parent before you make an account.",
    ],
  },
  {
    title: "Changes",
    paragraphs: ["If we change this page, the date at the top changes too."],
  },
];

export default function PrivacyPage() {
  usePageTitle("Privacy Policy");

  return (
    <LegalDoc
      title="Privacy Policy"
      intro="Short version: we store only what the account needs, we do not track you, and you can delete everything with one button."
      sections={SECTIONS}
    />
  );
}
