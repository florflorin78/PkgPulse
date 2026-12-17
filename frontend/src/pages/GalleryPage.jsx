import { useNavigate } from "react-router-dom";
import { PRESETS, getPiece } from "../data/customize.js";
import usePageTitle from "../usePageTitle.js";
import PageHero from "../components/PageHero.jsx";
import Reveal from "../components/Reveal.jsx";
import LoopVideo from "../components/visuals/LoopVideo.jsx";
import styles from "./GalleryPage.module.css";

export default function GalleryPage() {
  usePageTitle("Gallery");
  const navigate = useNavigate();

  function openPreset(id) {
    navigate("/customize", { state: { preset: id } });
  }

  return (
    <>
      <PageHero
        title="Rice gallery"
        text="Desktops made with the PkgPulse editor. Open one in Customize, change what you want and install all its packages in one click."
        mascots={["omarchy", "garuda", "endeavouros"]}
      >
        <div className={styles.heroNote}>
          <strong>{PRESETS.length}</strong> ready made desktops · tiling and floating
        </div>
      </PageHero>

      <div className={styles.gallery}>
        {PRESETS.map((preset, i) => (
          // the cards come in one after the other (3 on a row)
          <Reveal key={preset.id} delay={(i % 3) * 90} className={styles.cell}>
            <figure className={`card ${styles.item}`}>
              <button
                className={styles.picture}
                onClick={() => openPreset(preset.id)}
                aria-label={`Open ${preset.name} in Customize`}
              >
                <img
                  src={`/img/rices/${preset.id}.png`}
                  alt={`${preset.name} desktop`}
                  loading="lazy"
                  className={styles.image}
                />
                <span className={styles.overlay} aria-hidden="true">
                  Open in the editor →
                </span>
              </button>
              <figcaption>
                <h3>
                  <span className={styles.emoji}>{preset.emoji}</span> {preset.name}
                </h3>
                <ul className={styles.pieces}>
                  <li>{getPiece(preset.rice.wm).name}</li>
                  <li>{getPiece(preset.rice.bar).name}</li>
                  <li>{getPiece(preset.rice.terminal).name}</li>
                  <li>{getPiece(preset.rice.colors).name}</li>
                </ul>
                <button className="btn-primary" onClick={() => openPreset(preset.id)}>
                  Try it in Customize
                </button>
              </figcaption>
            </figure>
          </Reveal>
        ))}
      </div>

      <Reveal>
        <section className={styles.own}>
          <LoopVideo name="customize" label="Making a desktop in the PkgPulse editor" />
          <div>
            <p className={styles.kicker}>Make your own</p>
            <h2>Drag, drop, done</h2>
            <p className={styles.lead}>
              Pick a window manager, a bar, the colors and the gaps. The preview changes live and
              PkgPulse writes the install command for you.
            </p>
            <button className="btn-primary" onClick={() => navigate("/customize")}>
              Start from zero
            </button>
          </div>
        </section>
      </Reveal>
    </>
  );
}
