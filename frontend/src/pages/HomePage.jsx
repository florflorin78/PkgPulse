import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import Reveal from "../components/Reveal.jsx";
import AdSlot from "../components/AdSlot.jsx";
import Screenshot from "../components/visuals/Screenshot.jsx";
import Mascot from "../components/visuals/Mascot.jsx";
import LoopVideo from "../components/visuals/LoopVideo.jsx";
import ScrollStory from "../components/visuals/ScrollStory.jsx";
import { SCREENSHOTS } from "../data/screenshots.js";
import { MASCOT_NAMES } from "../data/mascots.js";
import usePageTitle from "../usePageTitle.js";
import styles from "./HomePage.module.css";

// the big parts of the site, each one with a short video of the real page
const SHOWCASE = [
  {
    video: "packages",
    kicker: "Browse",
    title: "200+ apps, explained like a friend would",
    text: "Search, filter by topic and see why each app is useful. Every package has its own page with the install command and a video.",
    link: "/distros",
    button: "Start with a distro",
  },
  {
    video: "customize",
    kicker: "Design",
    title: "Make your desktop yours",
    text: "Pick a ready-made rice or design your own: the bar, the windows, the colors. PkgPulse adds every package the look needs.",
    link: "/gallery",
    button: "See the rice gallery",
  },
  {
    video: "setup",
    kicker: "Install",
    title: "One command, for your package manager",
    text: "apt, dnf, pacman or zypper: the command is written for your distro. Copy it, paste it in the terminal, done.",
    link: "/register",
    button: "Make my setup",
  },
  {
    video: "quiz",
    kicker: "Decide",
    title: "Not sure which Linux? Ask the quiz",
    text: "Five quick questions about your computer and what you like. You get a distro that fits, with the reasons why.",
    link: "/quiz",
    button: "Take the quiz",
  },
];

const QUESTIONS = [
  {
    q: "Is PkgPulse really free?",
    a: "Yes. There are no paid plans and nothing is locked. A few ads and the donations keep the servers online.",
  },
  {
    q: "Do I need an account?",
    a: "Not to look around: the distros, the gallery, the quiz and the guides are open. An account keeps your own list of packages and your setup.",
  },
  {
    q: "Is it safe to run the commands?",
    a: "They are built from the packages you picked, but always read a command before you run it with sudo. The Terms explain this too.",
  },
  {
    q: "Which distro should I choose?",
    a: "If you come from Windows, Linux Mint is an easy start. Not sure? Take the quiz, it is one minute.",
  },
  {
    q: "Does it install things for me?",
    a: "No, the site never touches your computer. It only gives you the command, and you decide when to run it.",
  },
];

// a number that counts up from 0 when it comes on the screen
function CountUp({ to, suffix = "" }) {
  const ref = useRef(null);
  const [still] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (still) return;
    let frame;
    const observer = new IntersectionObserver((entries) => {
      if (!entries[0].isIntersecting) return;
      observer.disconnect();
      const start = performance.now();
      function step(now) {
        const t = Math.min(1, (now - start) / 1200);
        // fast at the start, slow at the end
        setValue(Math.round(to * (1 - Math.pow(1 - t, 3))));
        if (t < 1) frame = requestAnimationFrame(step);
      }
      frame = requestAnimationFrame(step);
    });
    observer.observe(ref.current);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [to, still]);

  return (
    <span ref={ref}>
      {still ? to : value}
      {suffix}
    </span>
  );
}

// a long row of real screenshots that moves by itself
function ShotRow({ distros, reverse }) {
  // the row is written twice, so the movement never shows a gap
  const items = [...distros, ...distros];
  return (
    <div className={styles.marquee}>
      <div className={reverse ? `${styles.track} ${styles.reverse}` : styles.track}>
        {items.map((d, i) => (
          <Link
            key={`${d.id}-${i}`}
            to={`/distros/${d.id}`}
            className={styles.shot}
            tabIndex={i < distros.length ? 0 : -1}
            aria-hidden={i >= distros.length}
          >
            <Screenshot
              shot={SCREENSHOTS[d.id]?.[0]}
              className={styles.img}
              fallback={<span className={styles.noimg} />}
            />
            <span className={styles.label}>
              <Mascot id={d.id} color={d.color} size={26} still />
              {d.name}
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}

export default function HomePage({ distros }) {
  usePageTitle("Set up Linux in minutes");

  const half = Math.ceil(distros.length / 2);
  const firstRow = distros.slice(0, half);
  const secondRow = distros.slice(half);

  function scrollDown() {
    document.getElementById("explore").scrollIntoView({ behavior: "smooth" });
  }

  return (
    <>
      <section className={styles.hero}>
        <div className={styles.heroText}>
          <p className={styles.kicker}>🐧 The setup helper for new Linux users</p>
          <h1>
            Install Linux.
            <br />
            <span className={styles.gradient}>Get all your apps in one command.</span>
          </h1>
          <p className={styles.lead}>
            Pick your distro, choose your packages, and PkgPulse writes the command that sets up
            your computer. Like Ninite, but for Linux.
          </p>
          <div className={styles.buttons}>
            <Link to="/register" className={`btn-primary ${styles.big}`}>
              Create a free account
            </Link>
            <Link to="/distros" className={`btn-secondary ${styles.big}`}>
              Browse the distros
            </Link>
          </div>
          <ul className={styles.chips}>
            <li>🆓 Free</li>
            <li>🔓 Open source</li>
            <li>⚡ apt · dnf · pacman · zypper</li>
          </ul>
        </div>

        <div className={styles.heroVisual}>
          <span className={`${styles.buddy} ${styles.buddy1}`}>
            <Mascot id="arch" color="#1793d1" size={84} />
          </span>
          <span className={`${styles.buddy} ${styles.buddy2}`}>
            <Mascot id="mint" color="#86efac" size={78} />
          </span>
          <span className={`${styles.buddy} ${styles.buddy3}`}>
            <Mascot id="pop" color="#48b9c7" size={72} />
          </span>
          <LoopVideo
            name="tour"
            label="A short video of PkgPulse: choosing packages and copying the command"
            address="pkgpulse · my setup"
          />
        </div>

        <button className={styles.scrollCue} onClick={scrollDown}>
          <span className={styles.mouse} aria-hidden="true" />
          Scroll to explore
        </button>
      </section>

      <section id="explore" className={styles.strip} aria-labelledby="strip-title">
        <Reveal>
          <h2 id="strip-title" className={styles.center}>
            {distros.length > 0 ? distros.length : "Many"} distros. Real screenshots.
          </h2>
          <p className={`muted ${styles.center}`}>
            Not drawings: every picture is a real desktop, from Wikimedia Commons. Click one to meet
            it.
          </p>
        </Reveal>
        {distros.length > 0 && (
          <>
            <ShotRow distros={firstRow} />
            <ShotRow distros={secondRow} reverse />
          </>
        )}
      </section>

      <section className={styles.stats}>
        <div>
          <strong>
            <CountUp to={distros.length || 22} />
          </strong>
          <span>distros explained</span>
        </div>
        <div>
          <strong>
            <CountUp to={200} suffix="+" />
          </strong>
          <span>packages with a reason</span>
        </div>
        <div>
          <strong>
            <CountUp to={4} />
          </strong>
          <span>package managers</span>
        </div>
        <div>
          <strong>
            <CountUp to={12} />
          </strong>
          <span>ready-made rices</span>
        </div>
      </section>

      <section className={styles.story} aria-labelledby="story-title">
        <Reveal>
          <h2 id="story-title" className={styles.center}>
            From a fresh install to ready, in 4 steps
          </h2>
          <p className={`muted ${styles.center}`}>Keep scrolling and watch it happen ↓</p>
        </Reveal>
        <ScrollStory />
      </section>

      <section className={styles.showcase}>
        {SHOWCASE.map((item, i) => (
          <div
            key={item.video}
            className={i % 2 === 1 ? `${styles.row} ${styles.flip}` : styles.row}
          >
            <Reveal className={styles.rowText}>
              <p className={styles.kickerSmall}>{item.kicker}</p>
              <h2>{item.title}</h2>
              <p className={styles.rowLead}>{item.text}</p>
              <Link to={item.link} className={styles.arrowLink}>
                {item.button} <span aria-hidden="true">→</span>
              </Link>
            </Reveal>
            <Reveal delay={120} className={styles.rowVideo}>
              <LoopVideo
                name={item.video}
                label={item.title}
                address={`pkgpulse · ${item.kicker.toLowerCase()}`}
              />
            </Reveal>
          </div>
        ))}
      </section>

      <section className={styles.family} aria-labelledby="family-title">
        <Reveal>
          <h2 id="family-title" className={styles.center}>
            Meet the family
          </h2>
          <p className={`muted ${styles.center}`}>
            Every distro has its own character. Each one shows what the distro is about.
          </p>
        </Reveal>
        <div className={styles.mascots}>
          {distros.map((d, i) => (
            <Reveal key={d.id} delay={(i % 6) * 50}>
              <Link
                to={`/distros/${d.id}`}
                className={styles.mascotCard}
                title={MASCOT_NAMES[d.id]}
              >
                <Mascot id={d.id} color={d.color} size={86} />
                <strong>{d.name}</strong>
                <span>{(MASCOT_NAMES[d.id] || "").split(", ")[1]}</span>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      <AdSlot name="home" />

      <section className={styles.faqWrap}>
        <Reveal>
          <h2 className={styles.center}>Questions</h2>
          <div className={styles.faq}>
            {QUESTIONS.map((item) => (
              <details key={item.q} className="card">
                <summary>{item.q}</summary>
                <p>{item.a}</p>
              </details>
            ))}
          </div>
        </Reveal>
      </section>

      <Reveal>
        <section className={styles.cta}>
          <div className={styles.ctaMascots} aria-hidden="true">
            <Mascot id="ubuntu" color="#f97316" size={70} />
            <Mascot id="fedora" color="#3c6eb4" size={70} />
            <Mascot id="opensuse" color="#73ba25" size={70} />
          </div>
          <h2>Ready to try Linux?</h2>
          <p>It takes 2 minutes to make an account. Or look around first with a demo account.</p>
          <div className={styles.buttons}>
            <Link to="/register" className={styles.ctaMain}>
              Create a free account
            </Link>
            <Link to="/login" className={styles.ctaSecond}>
              Try a demo account
            </Link>
          </div>
        </section>
      </Reveal>
    </>
  );
}
