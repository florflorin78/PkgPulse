import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { GUIDES } from "../data/learn.js";
import { youtubeSearch } from "../helpers.js";
import usePageTitle from "../usePageTitle.js";
import styles from "./GuidePage.module.css";
import AdSlot from "../components/AdSlot.jsx";
import CommandBox from "../components/CommandBox.jsx";
import Mascot from "../components/visuals/Mascot.jsx";
import Reveal from "../components/Reveal.jsx";

// which mascot explains which guide
const GUIDE_MASCOTS = {
  "install-linux": "mint",
  "dual-boot": "zorin",
  terminal: "kali",
  "package-managers": "debian",
  flatpak: "fedora",
  "after-install": "ubuntu",
  ricing: "omarchy",
  gaming: "nobara",
};

export default function GuidePage() {
  const { slug } = useParams();
  const guide = GUIDES.find((g) => g.slug === slug);
  const [done, setDone] = useState([]);

  usePageTitle(guide ? guide.title : "Guide not found");

  if (!guide) {
    return (
      <section className={`card ${styles.missing}`} data-testid="not-found">
        <Mascot id="debian" size={110} />
        <h2>Guide not found</h2>
        <p className="muted">Even the old wizard could not find this one.</p>
        <Link to="/learn" className="btn-primary">
          Back to the guides
        </Link>
      </section>
    );
  }

  function toggleStep(i) {
    if (done.includes(i)) {
      setDone(done.filter((d) => d !== i));
    } else {
      setDone([...done, i]);
    }
  }

  const percent = Math.round((done.length / guide.steps.length) * 100);
  const mascot = GUIDE_MASCOTS[guide.slug] || "mint";

  // the next guide in the list (after the last one we go back to the first)
  const index = GUIDES.indexOf(guide);
  const next = GUIDES[(index + 1) % GUIDES.length];

  return (
    <article className={styles.page}>
      <Link to="/learn" className={styles.back}>
        ← All guides
      </Link>

      <header className={styles.head}>
        <div className={styles.headText}>
          <span className={styles.bigEmoji} aria-hidden="true">
            {guide.emoji}
          </span>
          <h1>{guide.title}</h1>
          <p className={styles.intro}>{guide.intro}</p>
          <p className={styles.facts}>
            <span>{guide.level}</span>
            <span>⏱ about {guide.minutes} minutes</span>
            <span>{guide.steps.length} steps</span>
          </p>
        </div>
        <div className={styles.headMascot} aria-hidden="true">
          <Mascot id={mascot} size={130} />
        </div>
      </header>

      <div className={styles.layout}>
        <div>
          <ol className={styles.steps}>
            {guide.steps.map((step, i) => (
              <li key={step.title}>
                <Reveal delay={Math.min(i, 3) * 60}>
                  <div className={`card ${styles.step} ${done.includes(i) ? styles.done : ""}`}>
                    <label className={styles.check}>
                      <input
                        type="checkbox"
                        checked={done.includes(i)}
                        onChange={() => toggleStep(i)}
                      />
                      <span className={styles.number} aria-hidden="true">
                        {done.includes(i) ? "✓" : i + 1}
                      </span>
                      <strong>{step.title}</strong>
                    </label>
                    <p>{step.text}</p>
                    {step.command && <CommandBox command={step.command} />}
                  </div>
                </Reveal>
              </li>
            ))}
          </ol>

          {percent === 100 && (
            <div className={styles.finished}>
              <Mascot id={mascot} size={80} />
              <p>
                <strong>🎉 Well done! You finished this guide.</strong>
                <br />
                Ready for the next one? <Link to={`/learn/${next.slug}`}>{next.title} →</Link>
              </p>
            </div>
          )}
        </div>

        {/* the side box stays on the screen while you scroll (on big screens) */}
        <aside className={styles.side}>
          <div className={`card ${styles.sideCard}`}>
            <p className={styles.sideTitle}>Your progress</p>
            <div className={styles.progress} aria-label={`${percent}% done`}>
              <div className={styles.fill} style={{ width: `${percent}%` }}></div>
            </div>
            <p className="muted">
              {done.length} of {guide.steps.length} steps done
            </p>
            <p className={styles.hint}>Tick a step when you finish it.</p>
          </div>

          <a
            href={youtubeSearch(guide.title)}
            target="_blank"
            rel="noreferrer"
            className={`card ${styles.youtube}`}
          >
            <span className={styles.play} aria-hidden="true">
              ▶
            </span>
            <span>
              <strong>Watch videos about this on YouTube</strong>
              <span className="muted">Opens in a new tab</span>
            </span>
          </a>

          <Link to={`/learn/${next.slug}`} className={`card ${styles.next}`}>
            <span className="muted">Next guide</span>
            <strong>
              {next.emoji} {next.title}
            </strong>
          </Link>
        </aside>
      </div>

      <AdSlot name="guide" />
    </article>
  );
}
