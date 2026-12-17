import { Link } from "react-router-dom";
import usePageTitle from "../usePageTitle.js";
import { MASCOT_NAMES } from "../data/mascots.js";
import Mascot from "../components/visuals/Mascot.jsx";
import LoopVideo from "../components/visuals/LoopVideo.jsx";
import Reveal from "../components/Reveal.jsx";
import styles from "./AboutPage.module.css";

const REASONS = [
  {
    icon: "💸",
    title: "Free forever",
    text: "No license, no subscription. You own your computer again.",
  },
  {
    icon: "💻",
    title: "Revives old laptops",
    text: "Light distros run fast on hardware that Windows gave up on.",
  },
  {
    icon: "🔒",
    title: "Private and safe",
    text: "No ads in the start menu, no forced restarts, almost no viruses.",
  },
  {
    icon: "🎨",
    title: "Make it yours",
    text: "Change everything: the bar, the windows, the colors. This is called ricing.",
  },
];

// every step has a mascot that fits it
const STEPS = [
  { text: "Pick a distro that fits you", mascot: "zorin" },
  { text: "Choose the packages you need (we explain each one)", mascot: "opensuse" },
  { text: "Design your desktop with drag and drop", mascot: "elementary" },
  { text: "Copy one command and run it after install", mascot: "kali" },
];

// "Mint, the fresh leaf with a cup of tea" -> name "Mint", role "the fresh leaf with a cup of tea"
const FAMILY = Object.keys(MASCOT_NAMES).map((id) => {
  const parts = MASCOT_NAMES[id].split(", ");
  return { id, name: parts[0], role: parts.slice(1).join(", ") };
});

export default function AboutPage() {
  usePageTitle("About");

  return (
    <>
      <section className={styles.hero}>
        <div className={styles.heroText}>
          <p className={styles.kicker}>About PkgPulse</p>
          <h1>
            Your computer. Your rules. <span className={styles.gradient}>Try Linux.</span>
          </h1>
          <p>
            New to Linux? PkgPulse helps you pick a distro, tells you which apps to install and why,
            and gives you one command that installs everything.
          </p>
          <div className={styles.buttons}>
            <Link to="/distros" className="btn-primary">
              Find my distro
            </Link>
            <Link to="/customize" className="btn-secondary">
              Customize my desktop
            </Link>
          </div>
        </div>
        <div className={styles.heroVideo}>
          <LoopVideo name="tour" label="A short tour of the PkgPulse site" />
        </div>
      </section>

      <Reveal>
        <p className={styles.kicker}>Why Linux</p>
        <h2 className={styles.title}>Why switch to Linux?</h2>
      </Reveal>
      <div className={styles.reasons}>
        {REASONS.map((r, i) => (
          <Reveal key={r.title} delay={i * 80} className={styles.cell}>
            <div className={`card ${styles.reason}`}>
              <span className={styles.icon}>{r.icon}</span>
              <h3>{r.title}</h3>
              <p>{r.text}</p>
            </div>
          </Reveal>
        ))}
      </div>

      <Reveal>
        <p className={styles.kicker}>How it works</p>
        <h2 className={styles.title}>From a fresh install to your desktop in 4 steps</h2>
      </Reveal>
      <ol className={styles.steps}>
        {STEPS.map((step, i) => (
          <li key={step.text}>
            <Reveal delay={i * 100} className={styles.stepBox}>
              <span className={styles.stepNumber}>{i + 1}</span>
              <Mascot id={step.mascot} size={86} />
              <p>{step.text}</p>
            </Reveal>
          </li>
        ))}
      </ol>

      <Reveal>
        <p className={styles.kicker}>The mascot family</p>
        <h2 className={styles.title}>Every distro has its own character</h2>
        <p className={styles.lead}>
          Each mascot shows what its distro is known for. Click one to read about the distro.
        </p>
      </Reveal>
      <Reveal>
        <ul className={styles.family}>
          {FAMILY.map((m) => (
            <li key={m.id}>
              <Link to={`/distros/${m.id}`} className={styles.member} title={m.role}>
                <Mascot id={m.id} size={72} />
                <strong>{m.name}</strong>
                <span>{m.role}</span>
              </Link>
            </li>
          ))}
        </ul>
      </Reveal>

      <Reveal>
        <section className={`card ${styles.creditsBox}`}>
          <h2>Credits</h2>
          <ul className={styles.credits}>
            <li>The drawings and the mascots are made by the site itself, with CSS and SVG.</li>
            <li>
              The real screenshots of the distros come from Wikimedia Commons, with free licenses.
              The author and the license are written under every picture.
            </li>
            <li>The videos belong to their creators and are played from YouTube.</li>
            <li>The short looping videos of the site are screen recordings of PkgPulse itself.</li>
            <li>The data comes from our own Express server (folder backend).</li>
            <li>
              Distro names and package names belong to their projects. PkgPulse is not part of any
              of them.
            </li>
            <li>
              The trending list uses the DistroWatch page hit ranking and Linux news from November
              2026.
            </li>
          </ul>
          <p className="muted">
            Built with React, Vite and React Router, with an API made in Node.js and Express.
          </p>
        </section>
      </Reveal>
    </>
  );
}
