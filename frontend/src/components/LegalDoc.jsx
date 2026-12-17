import { Link } from "react-router-dom";
import { LEGAL_DATE } from "../data/siteConfig.js";
import styles from "./LegalDoc.module.css";

// shows a legal page: a title, the date and numbered sections
// each section is { title, paragraphs: [...], list: [...] }
export default function LegalDoc({ title, intro, sections }) {
  return (
    <article className={`card ${styles.doc}`}>
      <h1>{title}</h1>
      <p className="muted">Last updated: {LEGAL_DATE}</p>
      <p>{intro}</p>

      <nav className={styles.toc} aria-label="Sections">
        <ol>
          {sections.map((s, i) => (
            <li key={s.title}>
              <a href={`#section-${i + 1}`}>{s.title}</a>
            </li>
          ))}
        </ol>
      </nav>

      {sections.map((s, i) => (
        <section key={s.title} id={`section-${i + 1}`}>
          <h2>
            {i + 1}. {s.title}
          </h2>
          {s.paragraphs?.map((text) => (
            <p key={text}>{text}</p>
          ))}
          {s.list && (
            <ul>
              {s.list.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          )}
        </section>
      ))}

      <p className={styles.links}>
        <Link to="/terms">Terms and Conditions</Link> · <Link to="/privacy">Privacy Policy</Link> ·{" "}
        <Link to="/donate">Support the project</Link>
      </p>
    </article>
  );
}
