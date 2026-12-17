import { Link } from "react-router-dom";
import DistroDesktop from "./visuals/DistroDesktop.jsx";
import Screenshot from "./visuals/Screenshot.jsx";
import { SCREENSHOTS } from "../data/screenshots.js";
import Mascot from "./visuals/Mascot.jsx";
import styles from "./DistroCard.module.css";

const LEVEL_CLASS = {
  Beginner: styles.levelBeginner,
  Intermediate: styles.levelIntermediate,
  Advanced: styles.levelAdvanced,
};

// "index" is the place of the card in the list, so the cards come in one after the other
export default function DistroCard({ distro, isChosen, onChoose, index = 0 }) {
  let classes = `card ${styles.distro}`;
  if (isChosen) classes += ` ${styles.chosen}`;

  // the color of the distro is used by the CSS (top line, glow on hover)
  // after 12 cards the delay stops growing, so the last ones don't wait too long
  const cardStyle = {
    "--distro": distro.color,
    animationDelay: `${Math.min(index, 12) * 45}ms`,
  };

  return (
    <div className={classes} style={cardStyle}>
      <div className={styles.cover}>
        {/* a real screenshot; the drawing only if there is no internet */}
        <Screenshot
          shot={SCREENSHOTS[distro.id]?.[0]}
          className={styles.real}
          fallback={<DistroDesktop distro={distro} />}
        />
        <span className={styles.mascot}>
          <Mascot id={distro.id} color={distro.color} size={58} />
        </span>
        {distro.trending && <span className={styles.hot}>🔥 Trending</span>}
        {isChosen && <span className={styles.yours}>✓ Your distro</span>}
      </div>

      <div className={styles.body}>
        <div className={styles.top}>
          <h3 className={styles.name}>{distro.name}</h3>
          <span className={`${styles.level} ${LEVEL_CLASS[distro.level]}`}>
            {distro.level}
          </span>
        </div>

        <p className={styles.highlight}>★ {distro.highlight}</p>
        <p className={styles.description}>{distro.description}</p>

        <p className={styles.forWho}>
          <span>Best for</span> {distro.forWho}
        </p>

        <div className={styles.chips}>
          <span title="Package manager">📦 {distro.manager}</span>
          {/* only the first part, "KDE Plasma (many others)" becomes "KDE Plasma" */}
          {distro.desktop && (
            <span title={distro.desktop}>
              🖥️ {distro.desktop.split(" (")[0]}
            </span>
          )}
        </div>

        <div className={styles.buttons}>
          <button
            className={isChosen ? "btn-secondary" : "btn-primary"}
            onClick={() => onChoose(distro.id)}
            aria-pressed={isChosen}
          >
            {isChosen ? "✓ Your choice" : "Choose"}
          </button>
          <Link to={`/distros/${distro.id}`} className="btn-secondary">
            Details →
          </Link>
        </div>
      </div>
    </div>
  );
}
