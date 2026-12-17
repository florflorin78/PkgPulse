import { useState } from "react";
import { Link } from "react-router-dom";
import { MANAGERS } from "../data/constants.js";
import { searchByName } from "../helpers.js";
import DistroCard from "../components/DistroCard.jsx";
import usePageTitle from "../usePageTitle.js";
import PageHero from "../components/PageHero.jsx";
import AdSlot from "../components/AdSlot.jsx";
import styles from "./DistrosPage.module.css";

const LEVELS = ["Beginner", "Intermediate", "Advanced"];

export default function DistrosPage({ distros, distroId, onChoose }) {
  usePageTitle("Distros");
  const [search, setSearch] = useState("");
  const [level, setLevel] = useState("All");
  const [manager, setManager] = useState("All");

  let shown = searchByName(distros, search);
  if (level !== "All") {
    shown = shown.filter((d) => d.level === level);
  }
  if (manager !== "All") {
    shown = shown.filter((d) => d.manager === manager);
  }

  const hasFilters = search !== "" || level !== "All" || manager !== "All";

  function clearFilters() {
    setSearch("");
    setLevel("All");
    setManager("All");
  }

  return (
    <>
      <PageHero
        title="Choose your distro"
        text="Every Linux is a little different. Real screenshots, who each one is for, and how hard it is."
        mascots={["mint", "arch", "fedora"]}
      >
        <p>
          Not sure? <Link to="/quiz">Take the 1 minute quiz</Link>, or start
          with Linux Mint if you come from Windows.
        </p>
      </PageHero>

      {/* search and filters, all in one bar */}
      <div className={styles.toolbar}>
        <div className={styles.searchBox}>
          <span className={styles.searchIcon} aria-hidden="true">
            🔍
          </span>
          <input
            type="text"
            className={styles.search}
            placeholder="Search distros..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search distros"
          />
        </div>

        <div className={styles.levels} role="group" aria-label="Level">
          {["All", ...LEVELS].map((l) => (
            <button
              key={l}
              type="button"
              className={
                level === l ? `${styles.pill} ${styles.active}` : styles.pill
              }
              onClick={() => setLevel(l)}
              aria-pressed={level === l}
            >
              {l}
            </button>
          ))}
        </div>

        <label className={styles.manager}>
          Package manager
          <select value={manager} onChange={(e) => setManager(e.target.value)}>
            <option value="All">All</option>
            {MANAGERS.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className={styles.status}>
        <span>
          Showing <strong>{shown.length}</strong> of {distros.length} distros
        </span>
        {hasFilters && (
          <button type="button" className={styles.clear} onClick={clearFilters}>
            ✕ Clear filters
          </button>
        )}
      </div>

      {shown.length === 0 ? (
        <div className={styles.empty}>
          <p className="empty">No distro matches your search.</p>
          <button
            type="button"
            className="btn-secondary"
            onClick={clearFilters}
          >
            Show all distros
          </button>
        </div>
      ) : (
        <div className={styles.grid}>
          {shown.map((d, i) => (
            <DistroCard
              key={d.id}
              distro={d}
              index={i}
              isChosen={d.id === distroId}
              onChoose={onChoose}
            />
          ))}
        </div>
      )}
      <AdSlot name="distros" />
    </>
  );
}
