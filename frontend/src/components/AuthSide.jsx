import LoopVideo from "./visuals/LoopVideo.jsx";
import Mascot from "./visuals/Mascot.jsx";
import styles from "./AuthSide.module.css";

const POINTS = [
  "Your own list of 200+ packages, with a reason for each one",
  "One install command for apt, dnf, pacman or zypper",
  "A desktop designer and 12 ready-made rices",
];

// the right half of the login and register pages: what you get with an account
export default function AuthSide() {
  return (
    <aside className={styles.side}>
      <span className={styles.buddy} aria-hidden="true">
        <Mascot id="ubuntu" size={80} />
      </span>
      <h2>Your Linux setup, saved.</h2>
      <ul>
        {POINTS.map((p) => (
          <li key={p}>{p}</li>
        ))}
      </ul>
      <LoopVideo name="tour" label="A short video of PkgPulse" address="pkgpulse · feed" />
    </aside>
  );
}
