import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { fetchDistro } from "../api.js";
import {
  installCommand,
  isAvailable,
  updateCommand,
  youtubeSearch,
} from "../helpers.js";
import DistroDesktop from "../components/visuals/DistroDesktop.jsx";
import ScreenshotGallery from "../components/visuals/ScreenshotGallery.jsx";
import { SCREENSHOTS } from "../data/screenshots.js";
import Mascot from "../components/visuals/Mascot.jsx";
import VideoPlayer from "../components/visuals/VideoPlayer.jsx";
import usePageTitle from "../usePageTitle.js";
import styles from "./DistroDetailPage.module.css";
import AdSlot from "../components/AdSlot.jsx";
import CommandBox from "../components/CommandBox.jsx";
import Reveal from "../components/Reveal.jsx";

export default function DistroDetailPage({ packages, distroId, onChoose }) {
  const { id } = useParams();
  const [distro, setDistro] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  usePageTitle(distro ? distro.name : "Distro");

  useEffect(() => {
    let ignore = false;

    async function load() {
      try {
        const data = await fetchDistro(id);
        if (!ignore) {
          setDistro(data);
          setError(null);
        }
      } catch (err) {
        if (!ignore) setError(err.message);
      } finally {
        if (!ignore) setLoading(false);
      }
    }

    load();
    return () => {
      ignore = true;
    };
  }, [id]);

  if (loading) {
    return (
      <p className="info" data-testid="loading">
        Loading...
      </p>
    );
  }

  if (error) {
    return (
      <section className="card">
        <p className="error" data-testid="error">
          The distro could not be loaded: {error}
        </p>
        <Link to="/distros">Back to the distros</Link>
      </section>
    );
  }

  const inRepos = packages.filter((p) => isAvailable(p, distro)).length;
  const isChosen = distroId === distro.id;
  const shots = SCREENSHOTS[distro.id];

  return (
    <article
      className={styles.page}
      data-testid="distro-detail"
      style={{ "--distro": distro.color }}
    >
      <Link to="/distros" className={styles.back}>
        ← All distros
      </Link>

      {/* the big colored header with the mascot */}
      <header className={styles.cover}>
        <div className={styles.mascot}>
          <Mascot id={distro.id} color={distro.color} size={170} />
        </div>

        <div className={styles.intro}>
          <div className={styles.badges}>
            <span className={styles.tag}>{distro.level}</span>
            {distro.trending && <span className={styles.tag}>🔥 Trending</span>}
            <span className={styles.tag}>📦 {distro.manager}</span>
          </div>
          <h1>{distro.name}</h1>
          <p className={styles.highlight}>★ {distro.highlight}</p>
          <p>{distro.description}</p>

          {distro.features && (
            <ul className={styles.features}>
              {distro.features.map((f) => (
                <li key={f}>✓ {f}</li>
              ))}
            </ul>
          )}

          <div className={styles.actions}>
            <button
              className={isChosen ? styles.chosenButton : styles.chooseButton}
              onClick={() => onChoose(distro.id)}
              aria-pressed={isChosen}
            >
              {isChosen ? "✓ This is your distro" : `Choose ${distro.name}`}
            </button>
            <Link to="/setup" className={styles.ghostButton}>
              Pick your apps →
            </Link>
          </div>
        </div>
      </header>

      {shots && (
        <Reveal>
          <section className={`card ${styles.section}`}>
            <h2 className={styles.title}>
              <span aria-hidden="true">📸</span> {distro.name} for real
            </h2>
            <ScreenshotGallery shots={shots} />
          </section>
        </Reveal>
      )}

      <Reveal>
        <section className={`card ${styles.section}`}>
          <h2 className={styles.title}>
            <span aria-hidden="true">🧩</span> The parts of the desktop
          </h2>
          <div className={styles.drawing}>
            <DistroDesktop distro={distro} callouts />
          </div>
          <p className="muted">
            A drawing of the default desktop ({distro.desktop}) with the name of
            every part.
          </p>
        </section>
      </Reveal>

      <Reveal>
        <div className={styles.columns}>
          <section className={`card ${styles.section}`}>
            <h2 className={styles.title}>
              <span aria-hidden="true">📋</span> Facts
            </h2>
            <dl className={styles.facts}>
              <dt>Good for</dt>
              <dd>{distro.forWho}</dd>
              <dt>Based on</dt>
              <dd>{distro.basedOn}</dd>
              <dt>Desktop</dt>
              <dd>{distro.desktop}</dd>
              <dt>Updates</dt>
              <dd>{distro.release}</dd>
              <dt>Package manager</dt>
              <dd>
                <code>{distro.manager}</code>
              </dd>
              {/* the packages are loaded only after login */}
              {packages.length > 0 && (
                <>
                  <dt>In the repos</dt>
                  <dd>
                    {inRepos} of {packages.length} PkgPulse packages
                  </dd>
                </>
              )}
              <dt>Website</dt>
              <dd>
                <a href={distro.website} target="_blank" rel="noreferrer">
                  {distro.website.replace("https://", "")} ↗
                </a>
              </dd>
            </dl>

            <button
              className={isChosen ? "btn-secondary" : "btn-primary"}
              onClick={() => onChoose(distro.id)}
            >
              {isChosen ? "✓ This is your distro" : `Choose ${distro.name}`}
            </button>
          </section>

          <section className={`card ${styles.section}`}>
            <h2 className={styles.title}>
              <span aria-hidden="true">🎬</span> How to install it
            </h2>
            {distro.video ? (
              <VideoPlayer id={distro.video} title={`Install ${distro.name}`} />
            ) : (
              <p className="muted">No video picked yet for this distro.</p>
            )}
            <p className={styles.links}>
              <a
                href={youtubeSearch(distro.name + " install")}
                target="_blank"
                rel="noreferrer"
              >
                ▶ More videos on YouTube
              </a>
              <Link to="/learn/install-linux">📖 Read the 7 step guide</Link>
            </p>
          </section>
        </div>
      </Reveal>

      <Reveal>
        <div className={styles.columns}>
          <section className={`card ${styles.section} ${styles.pros}`}>
            <h2 className={styles.title}>
              <span aria-hidden="true">👍</span> Good
            </h2>
            <ul className={styles.list}>
              {distro.pros.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
          </section>
          <section className={`card ${styles.section} ${styles.cons}`}>
            <h2 className={styles.title}>
              <span aria-hidden="true">👎</span> Not so good
            </h2>
            <ul className={styles.list}>
              {distro.cons.map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ul>
          </section>
        </div>
      </Reveal>

      <Reveal>
        <section className={`card ${styles.section}`}>
          <h2 className={styles.title}>
            <span aria-hidden="true">⌨️</span> Your first commands on{" "}
            {distro.name}
          </h2>
          <p className="muted">Open a terminal and paste them one by one.</p>
          <CommandBox command={updateCommand(distro.manager)} />
          <CommandBox
            command={installCommand(["git", "curl", "htop"], distro.manager)}
          />
          <Link to="/setup" className={styles.more}>
            Build the full command in My Setup →
          </Link>
        </section>
      </Reveal>
      <AdSlot name="distro" />
    </article>
  );
}
