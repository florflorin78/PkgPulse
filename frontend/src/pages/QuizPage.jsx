import { useState } from "react";
import { Link } from "react-router-dom";
import { QUESTIONS } from "../data/learn.js";
import Mascot from "../components/visuals/Mascot.jsx";
import usePageTitle from "../usePageTitle.js";
import styles from "./QuizPage.module.css";

// the most points a distro can get: the best answer of every question
const MAX_POINTS = QUESTIONS.reduce((sum, q) => {
  const best = Math.max(...q.answers.map((a) => Math.max(...Object.values(a.points))));
  return sum + best;
}, 0);

// a different mascot asks every question
const HOSTS = ["zorin", "pop", "mx", "debian", "arch", "elementary", "fedora"];

// what the mascot says after you answer something
const CHEERS = ["Good start!", "Nice pick!", "Got it!", "Almost there!", "Last one!"];

export default function QuizPage({ distros, onChoose }) {
  usePageTitle("Distro quiz");
  // the index of the chosen answer, one for each question
  const [answers, setAnswers] = useState([]);
  const step = answers.length;

  if (step < QUESTIONS.length) {
    const question = QUESTIONS[step];
    const host = HOSTS[step % HOSTS.length];
    const greeting = step === 0 ? "Hi! Let's find your distro." : CHEERS[step - 1];

    return (
      <section className={styles.quiz}>
        <div className={styles.top}>
          <p className={styles.counter}>
            Question {step + 1} of {QUESTIONS.length}
          </p>
          {/* one dot for every question */}
          <ol className={styles.dots} aria-hidden="true">
            {QUESTIONS.map((q, i) => (
              <li
                key={q.id}
                className={i < step ? styles.dotDone : i === step ? styles.dotNow : ""}
              ></li>
            ))}
          </ol>
        </div>
        <div className={styles.progress}>
          <div
            className={styles.fill}
            style={{ width: `${(step / QUESTIONS.length) * 100}%` }}
          ></div>
        </div>

        {/* key={step} makes React draw the card again, so the animation plays every time */}
        <div key={step} className={styles.card}>
          <div className={styles.host}>
            <Mascot id={host} size={120} />
            <p className={styles.bubble}>{greeting}</p>
          </div>

          <div className={styles.body}>
            <h2>{question.text}</h2>
            <div className={styles.answers}>
              {question.answers.map((a, i) => (
                <button
                  key={a.text}
                  className={styles.answer}
                  style={{ animationDelay: `${i * 70}ms` }}
                  onClick={() => setAnswers([...answers, i])}
                >
                  {a.text}
                  <span className={styles.arrow} aria-hidden="true">
                    →
                  </span>
                </button>
              ))}
            </div>
            {step > 0 && (
              <button className="btn-secondary" onClick={() => setAnswers(answers.slice(0, -1))}>
                ← Back
              </button>
            )}
          </div>
        </div>

        <p className={styles.note}>
          There are no wrong answers. You can always change your distro later.
        </p>
      </section>
    );
  }

  const ranked = distros
    .map((d) => ({
      distro: d,
      score: answers.reduce((sum, a, q) => sum + (QUESTIONS[q].answers[a].points[d.id] || 0), 0),
    }))
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score);

  if (ranked.length === 0) {
    return <p className="info">Loading the distros...</p>;
  }

  const best = ranked[0];
  const others = ranked.slice(1, 3);
  const bestPercent = Math.round((best.score / MAX_POINTS) * 100);

  return (
    <section className={styles.quiz} data-testid="quiz-result">
      <p className={styles.counter}>Your result</p>
      <div
        className={styles.winner}
        style={{ background: `linear-gradient(135deg, ${best.distro.color}, #111827)` }}
      >
        {/* small colored pieces of paper that fall down */}
        <span className={styles.confetti} aria-hidden="true">
          <i></i>
          <i></i>
          <i></i>
          <i></i>
          <i></i>
          <i></i>
          <i></i>
          <i></i>
        </span>
        <div className={styles.winnerMascot}>
          <Mascot id={best.distro.id} color={best.distro.color} size={150} />
        </div>
        <div className={styles.winnerText}>
          <p className={styles.badge}>⭐ Best match for you</p>
          <h2>{best.distro.name}</h2>
          <p>{best.distro.description}</p>
          <div className={styles.match}>
            <div className={styles.matchBar}>
              <div style={{ width: `${bestPercent}%` }}></div>
            </div>
            <strong>{bestPercent}% match</strong>
          </div>
        </div>
      </div>

      <div className={styles.buttons}>
        <button className="btn-primary" onClick={() => onChoose(best.distro.id)}>
          Choose {best.distro.name}
        </button>
        <Link to={`/distros/${best.distro.id}`} className="btn-secondary">
          Read more
        </Link>
        <button className="btn-secondary" onClick={() => setAnswers([])}>
          Try again
        </button>
      </div>

      {others.length > 0 && (
        <>
          <h3 className={styles.alsoTitle}>Also a good fit</h3>
          <ul className={styles.others}>
            {others.map((r) => {
              const percent = Math.round((r.score / MAX_POINTS) * 100);
              return (
                <li key={r.distro.id}>
                  <Link to={`/distros/${r.distro.id}`} className={`card ${styles.other}`}>
                    <Mascot id={r.distro.id} color={r.distro.color} size={64} still />
                    <span className={styles.otherText}>
                      <strong>{r.distro.name}</strong>
                      <span className={styles.matchBar}>
                        <span style={{ width: `${percent}%` }}></span>
                      </span>
                      <span className="muted">{percent}% match</span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </section>
  );
}
