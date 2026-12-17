import { useEffect, useRef } from "react";
import styles from "./LoopVideo.module.css";

// A short silent video of the site, in a browser window.
// It plays only while it is on the screen, so it does not use the computer for nothing.
export default function LoopVideo({ name, label, address = "pkgpulse" }) {
  const ref = useRef(null);

  useEffect(() => {
    const video = ref.current;
    // with less motion the video waits for a click on Play
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!("IntersectionObserver" in window)) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          // play() gives an error if the browser does not allow it, we ignore it
          video.play().catch(() => {});
        } else {
          video.pause();
        }
      },
      { threshold: 0.3 }
    );
    observer.observe(video);
    return () => observer.disconnect();
  }, []);

  return (
    <figure className={styles.window}>
      <div className={styles.bar} aria-hidden="true">
        <span />
        <span />
        <span />
        <em>{address}</em>
      </div>
      <video
        ref={ref}
        className={styles.video}
        poster={`/video/${name}.webp`}
        muted
        loop
        playsInline
        preload="none"
        aria-label={label}
        controls={window.matchMedia("(prefers-reduced-motion: reduce)").matches}
      >
        <source src={`/video/${name}.mp4`} type="video/mp4" />
      </video>
    </figure>
  );
}
