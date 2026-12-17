import { Link } from "react-router-dom";
import { DONATE_LINKS, REPO_URL } from "../data/siteConfig.js";
import usePageTitle from "../usePageTitle.js";
import Mascot from "../components/visuals/Mascot.jsx";
import Reveal from "../components/Reveal.jsx";
import styles from "./DonatePage.module.css";

const PROMISES = [
  { icon: "🆓", text: "The site is free for everybody, and it stays free." },
  { icon: "🍪", text: "Only a few ads, and their cookies only if you say yes." },
  { icon: "🔓", text: "The code is open on GitHub, you can read every line." },
];

// what a donation helps with, nothing here is a promise of a price
const HELPS = [
  {
    icon: "🖥️",
    text: "Keeping the server and the database online (the free hosting has limits)",
  },
  { icon: "🌐", text: "A domain name, like pkgpulse.com, so the address is easy to remember" },
  { icon: "⏳", text: "Time to add new distros, packages and guides" },
];

// the mascots that say thank you at the end of the page
const THANKS = ["mint", "ubuntu", "fedora", "debian", "arch", "pop", "nobara"];

export default function DonatePage() {
  usePageTitle("Support PkgPulse");

  // only the links that were filled in siteConfig.js are shown
  const links = DONATE_LINKS.filter((l) => l.url);

  return (
    <>
      <section className={styles.hero}>
        <div className={styles.heroText}>
          <span className={styles.heart} aria-hidden="true">
            ❤️
          </span>
          <h1>Support PkgPulse</h1>
          <p>
            PkgPulse is made by one student, in his free time. Everything on the site is free. If it
            helped you to install Linux, you can say thank you with a small donation.
          </p>
        </div>
        {/* Alma is "the server with a heart", it fits this page */}
        <div className={styles.heroMascot} aria-hidden="true">
          <span className={styles.floatHeart}>💜</span>
          <span className={styles.floatHeart}>💖</span>
          <span className={styles.floatHeart}>💜</span>
          <Mascot id="alma" size={170} />
        </div>
      </section>

      <div className={styles.promises}>
        {PROMISES.map((p, i) => (
          <Reveal key={p.text} delay={i * 90} className={styles.cell}>
            <div className={`card ${styles.promise}`}>
              <span className={styles.icon}>{p.icon}</span>
              <p>{p.text}</p>
            </div>
          </Reveal>
        ))}
      </div>

      <Reveal>
        <p className={styles.kicker}>Donate</p>
        <h2 className={styles.title}>How you can help</h2>
      </Reveal>
      {links.length === 0 ? (
        <p className="tip" data-testid="donate-soon">
          The donation page is coming soon. Until then, the best help is to tell a friend about the
          site, or to give the project a star on{" "}
          <a href={REPO_URL} target="_blank" rel="noreferrer">
            GitHub
          </a>
          .
        </p>
      ) : (
        <div className={styles.ways}>
          {links.map((l, i) => (
            <Reveal key={l.id} delay={i * 90} className={styles.cell}>
              <a
                href={l.url}
                target="_blank"
                rel="noreferrer noopener"
                className={`card ${styles.way} ${styles[l.id] || ""}`}
              >
                <span className={styles.wayIcon}>{l.icon}</span>
                <h3>{l.name}</h3>
                <p>{l.text}</p>
                <span className="btn-primary">Donate with {l.name}</span>
              </a>
            </Reveal>
          ))}
        </div>
      )}

      <div className={styles.twoColumns}>
        <Reveal className={styles.cell}>
          <section className={`card ${styles.box}`}>
            <h2>What a donation helps with</h2>
            <ul className={styles.list}>
              {HELPS.map((h) => (
                <li key={h.text}>
                  <span className={styles.listIcon} aria-hidden="true">
                    {h.icon}
                  </span>
                  {h.text}
                </li>
              ))}
            </ul>
          </section>
        </Reveal>

        <Reveal delay={100} className={styles.cell}>
          <section className={`card ${styles.box}`}>
            <h2>Other ways to help (free)</h2>
            <ul className={styles.list}>
              <li>
                <span className={styles.listIcon} aria-hidden="true">
                  🗣️
                </span>
                Tell a friend who wants to try Linux.
              </li>
              <li>
                <span className={styles.listIcon} aria-hidden="true">
                  ⭐
                </span>
                <span>
                  Give the project a star on{" "}
                  <a href={REPO_URL} target="_blank" rel="noreferrer">
                    GitHub
                  </a>
                  .
                </span>
              </li>
              <li>
                <span className={styles.listIcon} aria-hidden="true">
                  🐞
                </span>
                Found a mistake in a command? Tell us, it helps everybody.
              </li>
            </ul>
          </section>
        </Reveal>
      </div>

      <Reveal>
        <section className={styles.thanks}>
          <div className={styles.thanksRow} aria-hidden="true">
            {THANKS.map((id) => (
              <Mascot key={id} id={id} size={64} />
            ))}
          </div>
          <p>
            <strong>Thank you!</strong> Every star, share and coffee keeps the mascots happy.
          </p>
        </section>
      </Reveal>

      <p className={`muted ${styles.legal}`}>
        A donation is a voluntary gift and it does not buy anything. It is paid on the website of
        the provider, we never see your card. Read the <Link to="/terms">Terms</Link> and the{" "}
        <Link to="/privacy">Privacy Policy</Link>.
      </p>
    </>
  );
}
