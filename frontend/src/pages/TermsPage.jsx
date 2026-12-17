import LegalDoc from "../components/LegalDoc.jsx";
import { CONTACT_EMAIL, OWNER_NAME, SITE_NAME } from "../data/siteConfig.js";
import usePageTitle from "../usePageTitle.js";

const SECTIONS = [
  {
    title: "What this site is",
    paragraphs: [
      `${SITE_NAME} is a free website that helps people who install Linux. You choose a distro and some packages, and the site writes the commands for you. The site is made and run by ${OWNER_NAME}, as a personal project.`,
      "By using the site you agree with these terms. If you do not agree, please do not use it.",
    ],
  },
  {
    title: "Your account",
    list: [
      "You do not need an account to look at the distros, the gallery and the guides.",
      "An account is needed to keep your own list of packages. Use a real email and a password that you do not use anywhere else.",
      "You are responsible for what happens with your account. Do not share your password.",
      "The demo accounts (Ana and Bogdan) are used by everybody. Do not write private things there. They cannot be deleted.",
      "You can delete your account any time from your profile page. Your data is deleted with it.",
    ],
  },
  {
    title: "The commands are used at your own risk",
    paragraphs: [
      "The install commands are made automatically from the packages you choose. We try to keep them correct, but the package names and the repositories change often, and your computer is different from every other computer.",
      "Read a command before you run it, especially when it starts with sudo. Make a backup of the important files before you change your system. We are not responsible for lost data, broken installs or any other damage that comes from running a command.",
    ],
  },
  {
    title: "Using the site in a fair way",
    paragraphs: ["Please do not:"],
    list: [
      "try to break into the site, the server or the accounts of other people;",
      "send automatic requests in a large number, or anything else that makes the site slow for others;",
      "use the site to spread viruses, spam or illegal content.",
    ],
  },
  {
    title: "Names, pictures and code",
    list: [
      "The names of the distros and of the packages belong to their projects and companies. PkgPulse is not part of them and they do not endorse it.",
      "The real screenshots of the distros come from Wikimedia Commons, with free licenses. Every picture has its author and its license written under it, and a link to its page.",
      "Videos are played from YouTube, they belong to their creators.",
      "The code of the site is public on GitHub.",
    ],
  },
  {
    title: "Donations",
    paragraphs: [
      "The site is free and it stays free. If you want, you can support the project with a donation.",
      "A donation is a voluntary gift. It does not buy anything: there are no extra features and no special treatment. The payments are made on the websites of other companies (for example Ko-fi, PayPal or GitHub Sponsors) and their own terms apply. We never see your card details.",
      `If you donated by mistake, write to ${CONTACT_EMAIL} and we will look at it.`,
    ],
  },
  {
    title: "Ads",
    paragraphs: [
      "To pay for the servers, the site can show a few ads from Google AdSense. They are always marked as Advertisement. Ads that use cookies are loaded only if you accept them in the cookie banner.",
      "We do not choose every ad and we do not recommend the products in them. If an ad looks wrong or dangerous, tell us.",
    ],
  },
  {
    title: "The site can stop or change",
    paragraphs: [
      "The site runs on free hosting, so it can be slow, it can go offline for a while, and the first page load after a break can take up to a minute. We do not promise that it works all the time.",
      "We can change or remove features, or close the site, at any time. If we close it, the accounts and the data will be deleted.",
    ],
  },
  {
    title: "No warranty and limited responsibility",
    paragraphs: [
      "The site is given as it is, without any warranty. As far as the law allows, we are not responsible for damages that come from using the site. This does not remove the rights that you have by law and that cannot be removed.",
    ],
  },
  {
    title: "Changes to these terms",
    paragraphs: [
      "We can change these terms. The date at the top of the page shows the last change. If you keep using the site after a change, it means that you accept the new terms.",
    ],
  },
  {
    title: "Law and contact",
    paragraphs: [
      "These terms follow the law of Romania. For questions, write to " + CONTACT_EMAIL + ".",
    ],
  },
];

export default function TermsPage() {
  usePageTitle("Terms and Conditions");

  return (
    <LegalDoc
      title="Terms and Conditions"
      intro="Please read these short rules before you use the site. We tried to write them in simple words."
      sections={SECTIONS}
    />
  );
}
