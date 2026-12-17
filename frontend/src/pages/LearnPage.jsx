import { Link } from "react-router-dom";
import { GUIDES } from "../data/learn.js";
import Playground from "../components/visuals/Playground.jsx";
import Mascot from "../components/visuals/Mascot.jsx";
import LoopVideo from "../components/visuals/LoopVideo.jsx";
import Reveal from "../components/Reveal.jsx";
import usePageTitle from "../usePageTitle.js";
import PageHero from "../components/PageHero.jsx";
import AdSlot from "../components/AdSlot.jsx";
import styles from "./LearnPage.module.css";

export default function LearnPage({ packages }) {
  usePageTitle("Learn");

  // small numbers for the top of the page
  const totalMinutes = GUIDES.reduce((sum, g) => sum + g.minutes, 0);
  const totalSteps = GUIDES.reduce((sum, g) => sum + g.steps.length, 0);

  return (
    <>
      <PageHero
        title="Learn Linux"
        text="Short guides for your first days on Linux. Try the terminal below, then start from the top."
        mascots={["debian", "elementary", "kali"]}
      >
        <ul className={styles.stats}>
          <li>
            <strong>{GUIDES.length}</strong> guides
          </li>
          <li>
            <strong>{totalSteps}</strong> steps
          </li>
          <li>
            <strong>{Math.round(totalMinutes / 60)}h</strong> of reading
          </li>
        </ul>
      </PageHero>

      <Reveal>
        <p className={styles.kicker}>Warm up</p>
        <h2 className={styles.title}>Type your first commands</h2>
        <p className={styles.lead}>
          Nothing can break here. Write <code>help</code> and press Enter to see what you can try.
        </p>
        <Playground packages={packages} start="help" />
      </Reveal>

      <Reveal>
        <Link to="/quiz" className={styles.quiz}>
          <span className={styles.quizMascots} aria-hidden="true">
            <Mascot id="mint" size={64} />
            <Mascot id="fedora" size={64} />
            <Mascot id="arch" size={64} />
          </span>
          <span className={styles.quizText}>
            <strong>Which distro fits you?</strong>
            Answer 5 quick questions and get a recommendation.
          </span>
          <span className={styles.go}>Start the quiz →</span>
        </Link>
      </Reveal>

      <Reveal>
        <p className={styles.kicker}>The guides</p>
        <h2 className={styles.title}>Start from the top, or jump to what you need</h2>
      </Reveal>

      <div className={styles.guides}>
        {GUIDES.map((g, i) => (
          // the cards come in one after the other (4 on a row)
          <Reveal key={g.slug} delay={(i % 4) * 80} className={styles.cell}>
            <Link to={`/learn/${g.slug}`} className={`card ${styles.guide}`}>
              <span className={styles.top}>
                <span className={styles.emoji}>{g.emoji}</span>
                <span className={styles.number}>{String(i + 1).padStart(2, "0")}</span>
              </span>
              <h3>{g.title}</h3>
              <p className={styles.intro}>{g.intro}</p>
              <span className={styles.meta}>
                <span className={g.level === "Beginner" ? styles.easy : styles.medium}>
                  {g.level}
                </span>
                <span>⏱ {g.minutes} min</span>
                <span>{g.steps.length} steps</span>
              </span>
              <span className={styles.read}>Read the guide →</span>
            </Link>
          </Reveal>
        ))}
      </div>

      <Reveal>
        <section className={styles.after}>
          <div>
            <p className={styles.kicker}>After the install</p>
            <h2 className={styles.title}>One command sets up everything</h2>
            <p className={styles.lead}>
              Pick your distro and your apps on PkgPulse, copy the command from My Setup and paste
              it in the terminal of your new Linux. The guides above show you how to get there.
            </p>
            <div className={styles.buttons}>
              <Link to="/distros" className="btn-primary">
                Pick my distro
              </Link>
              <Link to="/learn/install-linux" className="btn-secondary">
                How to install Linux
              </Link>
            </div>
          </div>
          <LoopVideo name="setup" label="Copying the install command on PkgPulse" />
        </section>
      </Reveal>

      <AdSlot name="learn" />
    </>
  );
}
