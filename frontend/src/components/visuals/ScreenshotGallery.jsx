import { useEffect, useState } from "react";
import Screenshot from "./Screenshot.jsx";
import styles from "./ScreenshotGallery.module.css";

// one big picture, small ones under it, and the picture in full screen on click
export default function ScreenshotGallery({ shots }) {
  const [index, setIndex] = useState(0);
  const [zoom, setZoom] = useState(false);

  // Escape closes the full screen picture, the arrows change it
  useEffect(() => {
    if (!zoom) return;
    function handleKey(e) {
      if (e.key === "Escape") setZoom(false);
      if (e.key === "ArrowRight") setIndex((i) => (i + 1) % shots.length);
      if (e.key === "ArrowLeft") setIndex((i) => (i - 1 + shots.length) % shots.length);
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [zoom, shots.length]);

  const shot = shots[index];

  return (
    <div className={styles.gallery}>
      <button className={styles.main} onClick={() => setZoom(true)} title="Click to see it bigger">
        <Screenshot
          key={shot.src}
          shot={shot}
          className={styles.picture}
          eager
          fallback={<span className={styles.offline}>The picture needs internet to load.</span>}
        />
      </button>

      <p className={styles.caption}>{shot.caption}</p>
      <p className={styles.credit}>
        Screenshot: {shot.author} · {shot.license} ·{" "}
        <a href={shot.source} target="_blank" rel="noreferrer">
          Wikimedia Commons
        </a>
      </p>

      {shots.length > 1 && (
        <div className={styles.thumbs}>
          {shots.map((s, i) => (
            <button
              key={s.src}
              className={i === index ? `${styles.thumb} ${styles.current}` : styles.thumb}
              onClick={() => setIndex(i)}
              aria-label={s.caption}
              aria-pressed={i === index}
            >
              <Screenshot shot={s} />
            </button>
          ))}
        </div>
      )}

      {zoom && (
        <div
          className={styles.zoom}
          role="dialog"
          aria-modal="true"
          aria-label={shot.caption}
          onClick={() => setZoom(false)}
        >
          <Screenshot key={shot.src} shot={shot} eager />
          <p>
            {shot.caption} ({index + 1} / {shots.length}) · Esc to close
          </p>
        </div>
      )}
    </div>
  );
}
