import { useEffect, useRef, useState } from "react";
import styles from "./Reveal.module.css";

// true if the visitor asked the system for less movement
function lessMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

// the content slides in when it comes into view while scrolling
export default function Reveal({ children, delay = 0, className = "" }) {
  const ref = useRef(null);
  // with less motion, or in an old browser, everything is shown at once
  const [seen, setSeen] = useState(() => lessMotion() || !("IntersectionObserver" in window));

  useEffect(() => {
    if (seen) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setSeen(true);
          observer.disconnect();
        }
      },
      // it starts a bit before the element is on the screen, so nothing looks empty
      { threshold: 0, rootMargin: "0px 0px -8% 0px" }
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [seen]);

  return (
    <div
      ref={ref}
      className={`${styles.reveal} ${seen ? styles.seen : ""} ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
}
