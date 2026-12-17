import { useEffect, useRef, useState } from "react";
import styles from "./ScrollStory.module.css";

// The story is played by the scrollbar: the further you scroll, the more is written.
// "at" is the moment (0 = start, 1 = end) when the line appears.
// type "cmd" is typed letter by letter, "out" and "ok" appear at once.
const LINES = [
  { at: 0.02, type: "cmd", text: "$ pkgpulse pick-distro" },
  { at: 0.1, type: "out", text: "? Do you come from Windows?  yes" },
  { at: 0.14, type: "ok", text: "✔ Recommended: Linux Mint (beginner friendly)" },

  { at: 0.27, type: "cmd", text: "$ pkgpulse add firefox vlc git gimp htop" },
  { at: 0.36, type: "out", text: "+ firefox   web browser" },
  { at: 0.39, type: "out", text: "+ vlc       plays every video" },
  { at: 0.42, type: "out", text: "+ git       version control" },
  { at: 0.45, type: "ok", text: "✔ 5 packages in My Setup" },

  { at: 0.52, type: "cmd", text: "$ pkgpulse command" },
  { at: 0.61, type: "out", text: "sudo apt install -y firefox vlc git gimp htop" },
  { at: 0.64, type: "ok", text: "✔ Copied. Paste it in the terminal." },

  { at: 0.74, type: "cmd", text: "$ sudo apt install -y firefox vlc git gimp htop" },
  { at: 0.83, type: "out", text: "Reading package lists... Done" },
  { at: 0.86, type: "out", text: "Setting up firefox ... vlc ... git ..." },
  { at: 0.9, type: "out", text: "[##########################] 100%" },
  { at: 0.94, type: "ok", text: "✔ Done. Welcome to Linux! 🐧" },
];

const STEPS = [
  { title: "Pick your distro", text: "Answer one question, or take the quiz. We tell you where to start." },
  { title: "Choose your apps", text: "Browse the packages, read why you need each one, add them to My Setup." },
  { title: "Copy one command", text: "The command is made for your distro and your package manager." },
  { title: "Install and relax", text: "Run it once after the install, and your computer is ready." },
];

function clamp(n, min, max) {
  return Math.min(max, Math.max(min, n));
}

function lessMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export default function ScrollStory() {
  const trackRef = useRef(null);
  // with less motion the whole story is shown at once, without scrolling effects
  const [still] = useState(lessMotion);
  const [progress, setProgress] = useState(still ? 1 : 0);

  useEffect(() => {
    if (still) return;
    let waiting = false;

    function update() {
      waiting = false;
      const box = trackRef.current.getBoundingClientRect();
      // how far we scrolled through the tall box, from 0 to 1
      const total = box.height - window.innerHeight;
      setProgress(clamp(-box.top / total, 0, 1));
    }

    // many scroll events come each second, we calculate only once per frame
    function handleScroll() {
      if (!waiting) {
        waiting = true;
        requestAnimationFrame(update);
      }
    }

    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleScroll);
    requestAnimationFrame(update);
    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);
    };
  }, [still]);

  const step = clamp(Math.floor(progress * STEPS.length), 0, STEPS.length - 1);
  const visible = LINES.filter((l) => progress >= l.at);

  // the text of a line; the commands are typed
  function textOf(line) {
    if (line.type !== "cmd") return line.text;
    const done = clamp((progress - line.at) / 0.07, 0, 1);
    return line.text.slice(0, Math.round(line.text.length * done));
  }

  return (
    <div ref={trackRef} className={still ? styles.trackStill : styles.track}>
      <div className={still ? styles.stageStill : styles.stage}>
        <ol className={styles.steps} aria-label="The 4 steps">
          {STEPS.map((s, i) => (
            <li key={s.title} className={i === step ? `${styles.step} ${styles.on}` : styles.step}>
              <span className={styles.num}>{i + 1}</span>
              <div>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </div>
            </li>
          ))}
        </ol>

        <div className={styles.window} aria-hidden="true">
          <div className={styles.bar}>
            <span />
            <span />
            <span />
            <em>pkgpulse - bash</em>
          </div>
          <div className={styles.screen}>
            {visible.map((line) => (
              <p key={line.at} className={styles[line.type]}>
                {textOf(line)}
              </p>
            ))}
            <span className={styles.cursor}>▋</span>
          </div>
          <div className={styles.progress}>
            <span style={{ width: `${progress * 100}%` }} />
          </div>
        </div>
      </div>
    </div>
  );
}
