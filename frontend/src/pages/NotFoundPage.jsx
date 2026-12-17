import { Link } from "react-router-dom";
import usePageTitle from "../usePageTitle.js";
import Mascot from "../components/visuals/Mascot.jsx";
import styles from "./NotFoundPage.module.css";

export default function NotFoundPage() {
  usePageTitle("Page not found");

  return (
    <section className={styles.page} data-testid="not-found">
      {/* the lost mascot, with question marks around it */}
      <div className={styles.lost} aria-hidden="true">
        <span className={styles.mark}>?</span>
        <span className={styles.mark}>?</span>
        <span className={styles.mark}>?</span>
        <Mascot id="endeavouros" size={170} />
      </div>

      <p className={styles.code}>404</p>
      <h1>Page not found</h1>
      <p className={styles.text}>
        Our astronaut looked everywhere, but this address does not lead anywhere.
      </p>

      <code className={styles.terminal}>
        <span className={styles.prompt}>$</span> sudo apt install this-page
        <br />
        <span className={styles.error}>E: Unable to locate package this-page</span>
      </code>

      <div className={styles.buttons}>
        <Link to="/" className="btn-primary">
          Back to the feed
        </Link>
        <Link to="/distros" className="btn-secondary">
          Browse distros
        </Link>
        <Link to="/learn" className="btn-secondary">
          Learn Linux
        </Link>
      </div>
    </section>
  );
}
