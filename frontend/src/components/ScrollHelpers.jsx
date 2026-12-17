import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import styles from "./ScrollHelpers.module.css";

// A thin bar under the menu shows how much of the page was read,
// and a button takes you back to the top on long pages.
export default function ScrollHelpers() {
  const [progress, setProgress] = useState(0);
  const { pathname } = useLocation();

  // a new page always starts at the top
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  useEffect(() => {
    let waiting = false;
    function update() {
      waiting = false;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(max > 0 ? window.scrollY / max : 0);
    }
    function handleScroll() {
      if (!waiting) {
        waiting = true;
        requestAnimationFrame(update);
      }
    }
    window.addEventListener("scroll", handleScroll, { passive: true });
    update();
    return () => window.removeEventListener("scroll", handleScroll);
  }, [pathname]);

  return (
    <>
      <div className={styles.bar} style={{ transform: `scaleX(${progress})` }} aria-hidden="true" />
      <button
        className={progress > 0.15 ? `${styles.top} ${styles.show}` : styles.top}
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        aria-label="Back to the top"
        tabIndex={progress > 0.15 ? 0 : -1}
      >
        ↑
      </button>
    </>
  );
}
