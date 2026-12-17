import Mascot from "./visuals/Mascot.jsx";
import styles from "./PageHero.module.css";

// The colored band at the top of a page: a title, a short text and three mascots.
// "children" can be buttons or a small tip under the text.
export default function PageHero({ title, text, mascots = [], children }) {
  return (
    <section className={styles.hero}>
      <div className={styles.text}>
        <h1>{title}</h1>
        <p>{text}</p>
        {children}
      </div>
      <div className={styles.mascots} aria-hidden="true">
        {mascots.map((id, i) => (
          <span key={id} className={styles[`m${i}`]}>
            <Mascot id={id} size={i === 1 ? 110 : 84} />
          </span>
        ))}
      </div>
    </section>
  );
}
