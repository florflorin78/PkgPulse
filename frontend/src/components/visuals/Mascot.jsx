import { MASCOT_NAMES } from "../../data/mascots.js";
import styles from "./Mascot.module.css";

function Eyes({ type }) {
  if (type === "happy") {
    return (
      <g className={styles.line}>
        <path d="M40 64 q7 -8 14 0" />
        <path d="M66 64 q7 -8 14 0" />
      </g>
    );
  }
  if (type === "sleepy") {
    return (
      <g className={styles.line}>
        <path d="M40 63 q7 6 14 0" />
        <path d="M66 63 q7 6 14 0" />
      </g>
    );
  }
  if (type === "cool") {
    return (
      <g>
        <rect x="36" y="56" width="22" height="12" rx="4" fill="#111827" />
        <rect x="62" y="56" width="22" height="12" rx="4" fill="#111827" />
        <path d="M58 60 h4" stroke="#111827" strokeWidth="3" />
        <path d="M40 59 l6 0" stroke="#fff" strokeWidth="2" opacity="0.6" />
      </g>
    );
  }
  if (type === "glasses") {
    return (
      <g>
        <circle cx="47" cy="62" r="9" fill="#fff" stroke="#111827" strokeWidth="3" />
        <circle cx="73" cy="62" r="9" fill="#fff" stroke="#111827" strokeWidth="3" />
        <path d="M56 62 h8" stroke="#111827" strokeWidth="3" />
        <circle className={styles.pupil} cx="47" cy="63" r="3.5" fill="#111827" />
        <circle className={styles.pupil} cx="73" cy="63" r="3.5" fill="#111827" />
      </g>
    );
  }
  if (type === "star") {
    return (
      <g fill="#fde047" stroke="#111827" strokeWidth="1.5">
        <path d="M47 53 l3 7 7 1 -5 5 1 7 -6 -3 -6 3 1 -7 -5 -5 7 -1z" />
        <path d="M73 53 l3 7 7 1 -5 5 1 7 -6 -3 -6 3 1 -7 -5 -5 7 -1z" />
      </g>
    );
  }
  return (
    <g className={styles.blink}>
      <ellipse cx="47" cy="62" rx="7" ry="8" fill="#fff" />
      <ellipse cx="73" cy="62" rx="7" ry="8" fill="#fff" />
      <circle className={styles.pupil} cx="48" cy="63" r="4" fill="#111827" />
      <circle className={styles.pupil} cx="74" cy="63" r="4" fill="#111827" />
      <circle cx="50" cy="60" r="1.5" fill="#fff" />
      <circle cx="76" cy="60" r="1.5" fill="#fff" />
    </g>
  );
}

function Mouth({ type }) {
  if (type === "open") {
    return <path d="M52 78 q8 12 16 0 z" fill="#7f1d1d" stroke="#111827" strokeWidth="2" />;
  }
  if (type === "cat") {
    return <path className={styles.line} d="M50 78 q5 5 10 0 q5 5 10 0" />;
  }
  if (type === "flat") {
    return <path className={styles.line} d="M53 80 h14" />;
  }
  return <path className={styles.line} d="M50 77 q10 9 20 0" />;
}

const INK = "#111827";
// the outline that every drawing uses
const LINE = { stroke: INK, strokeWidth: 2.5, strokeLinejoin: "round", strokeLinecap: "round" };

// a face (eyes and mouth) moved to x, y and made bigger or smaller with s
function Face({ x = 0, y = 0, s = 1, eyes = "round", mouth = "smile", blush = true }) {
  return (
    <g transform={`translate(${x} ${y}) translate(60 70) scale(${s}) translate(-60 -70)`}>
      {blush && (
        <g fill="#fb7185" opacity="0.55">
          <ellipse cx="38" cy="74" rx="5" ry="3" />
          <ellipse cx="82" cy="74" rx="5" ry="3" />
        </g>
      )}
      <Eyes type={eyes} />
      <Mouth type={mouth} />
    </g>
  );
}

// a round body, the most used shape
function Blob({ color, cx = 60, cy = 72, rx = 36, ry = 33 }) {
  return <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill={color} {...LINE} />;
}

function Feet({ color, y = 104 }) {
  return (
    <g fill={color} {...LINE}>
      <ellipse cx="46" cy={y} rx="9" ry="5.5" />
      <ellipse cx="74" cy={y} rx="9" ry="5.5" />
    </g>
  );
}

// Every distro is a small caricature of what it means.
const DRAW = {
  // Linux Mint: comfortable like Windows, a fresh mint leaf and a cup of tea
  mint: () => (
    <g>
      <Feet color="#4ade80" />
      <Blob color="#86efac" />
      <path d="M60 40 v-12" stroke="#166534" strokeWidth="3" />
      <path d="M60 30 q-18 -16 -26 -2 q14 9 26 2z" fill="#22c55e" {...LINE} />
      <path d="M60 30 q-12 -6 -20 -3" fill="none" stroke="#166534" strokeWidth="1.5" />
      <Face eyes="happy" mouth="smile" />
      <g className={styles.wave} style={{ transformOrigin: "26px 74px" }}>
        <path
          d="M26 74 q-12 -6 -14 -20"
          fill="none"
          stroke={INK}
          strokeWidth="6"
          strokeLinecap="round"
        />
        <path
          d="M26 74 q-12 -6 -14 -20"
          fill="none"
          stroke="#86efac"
          strokeWidth="3"
          strokeLinecap="round"
        />
      </g>
      <g transform="translate(86 80)">
        <rect x="0" y="0" width="16" height="16" rx="3" fill="#fff" {...LINE} />
        <path d="M16 4 q8 0 6 6 q-2 4 -6 3" fill="none" stroke={INK} strokeWidth="2.5" />
        <path
          className={styles.steam}
          d="M5 -4 q-3 -5 0 -9 M11 -4 q-3 -5 0 -9"
          fill="none"
          stroke="#9ca3af"
          strokeWidth="2"
        />
      </g>
    </g>
  ),

  // Ubuntu: "I am because we are", a ring of friends that turns around it
  ubuntu: () => (
    <g>
      <g className={styles.spinSlow} style={{ transformOrigin: "60px 70px" }}>
        <circle
          cx="60"
          cy="70"
          r="50"
          fill="none"
          stroke="#fdba74"
          strokeWidth="4"
          strokeDasharray="56 22"
        />
        <circle cx="60" cy="20" r="7" fill="#fff" {...LINE} />
        <circle cx="103" cy="95" r="7" fill="#fff" {...LINE} />
        <circle cx="17" cy="95" r="7" fill="#fff" {...LINE} />
      </g>
      <Feet color="#ea580c" />
      <Blob color="#f97316" />
      <Face eyes="round" mouth="open" />
    </g>
  ),

  // Pop!_OS: made by a company with a space theme, so it is a rocket
  pop: () => (
    <g className={styles.hover}>
      <g className={styles.flame} style={{ transformOrigin: "60px 100px" }}>
        <path d="M48 100 q12 30 24 0z" fill="#f97316" />
        <path d="M53 100 q7 18 14 0z" fill="#fde047" />
      </g>
      <path d="M38 92 l-14 14 v-26z M82 92 l14 14 v-26z" fill="#f59e0b" {...LINE} />
      <path d="M60 6 q30 26 24 94 h-48 q-6 -68 24 -94z" fill="#48b9c7" {...LINE} />
      <circle cx="60" cy="56" r="20" fill="#e0f2fe" {...LINE} />
      <Face y={-10} s={0.62} eyes="round" mouth="open" blush={false} />
      <path d="M44 86 h32" stroke="#0e7490" strokeWidth="4" />
    </g>
  ),

  // Debian: the old wise wizard, very stable and a bit slow
  debian: () => (
    <g>
      <path d="M28 108 l12 -62 h40 l12 62z" fill="#a51d2d" {...LINE} />
      <path d="M34 42 l26 -40 26 40z" fill="#a51d2d" {...LINE} />
      <path d="M24 44 h72" stroke="#7f1d1d" strokeWidth="7" strokeLinecap="round" />
      <path
        d="M58 20 a6 6 0 1 1 -2 10 a3 3 0 1 0 1 -5"
        fill="none"
        stroke="#fda4af"
        strokeWidth="2.5"
      />
      <ellipse cx="60" cy="64" rx="20" ry="16" fill="#fde2c4" {...LINE} />
      <Face y={-6} s={0.6} eyes="sleepy" mouth="flat" blush={false} />
      <path
        className={styles.sway}
        style={{ transformOrigin: "60px 70px" }}
        d="M42 70 q18 50 36 0 q-18 10 -36 0z"
        fill="#f3f4f6"
        {...LINE}
      />
      <path d="M100 30 v80" stroke="#78350f" strokeWidth="4" strokeLinecap="round" />
      <path
        className={styles.glow}
        d="M100 22 a7 7 0 1 1 -3 12 a4 4 0 1 0 2 -7"
        fill="none"
        stroke="#d70a53"
        strokeWidth="3"
      />
    </g>
  ),

  // Fedora: new technology first, a scientist that wears a fedora hat
  fedora: () => (
    <g>
      <Feet color="#1e3a8a" />
      <Blob color="#3c6eb4" />
      <path d="M24 42 q36 10 72 0" fill="none" stroke={INK} strokeWidth="7" strokeLinecap="round" />
      <path
        d="M24 42 q36 10 72 0"
        fill="none"
        stroke="#6b7280"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <path d="M38 42 q-2 -26 22 -26 q24 0 22 26 q-22 -6 -44 0z" fill="#4b5563" {...LINE} />
      <path d="M39 36 q21 -5 42 0" stroke="#3c6eb4" strokeWidth="5" fill="none" />
      <Face eyes="glasses" mouth="smile" />
      <g transform="translate(90 62)">
        <path d="M0 0 h12 v26 a6 6 0 0 1 -12 0z" fill="#d9f99d" {...LINE} />
        <path d="M0 14 h12 v12 a6 6 0 0 1 -12 0z" fill="#84cc16" />
        <circle className={styles.bubble} cx="6" cy="10" r="2.5" fill="#bef264" />
        <circle className={`${styles.bubble} ${styles.late}`} cx="4" cy="16" r="2" fill="#bef264" />
      </g>
    </g>
  ),

  // openSUSE: the chameleon Geeko, holding a wrench for the YaST settings
  opensuse: () => (
    <g>
      <path
        className={styles.tail}
        style={{ transformOrigin: "92px 80px" }}
        d="M90 82 q26 4 22 22 q-4 12 -14 6 q-6 -6 2 -10"
        fill="none"
        stroke="#5a9e1d"
        strokeWidth="8"
        strokeLinecap="round"
      />
      <path
        d="M20 80 q2 -40 46 -40 q30 0 30 34 q0 28 -40 28 q-38 0 -36 -22z"
        fill="#73ba25"
        {...LINE}
      />
      <path d="M30 52 l8 -10 8 8 8 -10 8 8 8 -8" fill="none" stroke="#5a9e1d" strokeWidth="4" />
      <circle cx="44" cy="64" r="11" fill="#fff" {...LINE} />
      <circle className={styles.look} cx="46" cy="64" r="5" fill={INK} />
      <path
        d="M22 82 q10 6 22 2"
        fill="none"
        stroke={INK}
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <g transform="rotate(-30 92 100)">
        <rect x="88" y="84" width="6" height="26" rx="2" fill="#9ca3af" {...LINE} />
        <path d="M84 82 q7 -10 14 0 l-3 6 h-8z" fill="#9ca3af" {...LINE} />
      </g>
    </g>
  ),

  // Manjaro: Arch made easy, the green blocks and a shield because updates are tested first
  manjaro: () => (
    <g>
      <Feet color="#15803d" />
      <rect x="26" y="38" width="68" height="66" rx="14" fill="#35bf5c" {...LINE} />
      <path d="M40 38 v30 M60 52 v52 M80 38 v66" stroke="#15803d" strokeWidth="5" opacity="0.6" />
      <Face y={2} eyes="round" mouth="smile" />
      <g className={styles.bounce}>
        <path
          d="M90 66 q12 -2 18 -8 q6 6 0 26 q-4 10 -9 12 q-5 -2 -9 -12 q-6 -12 0 -18z"
          fill="#e5e7eb"
          {...LINE}
        />
        <path
          d="M94 76 l4 4 7 -9"
          fill="none"
          stroke="#16a34a"
          strokeWidth="3"
          strokeLinecap="round"
        />
      </g>
    </g>
  ),

  // EndeavourOS: named after a space ship, an astronaut that explores Arch
  endeavouros: () => (
    <g className={styles.hover}>
      <rect x="34" y="78" width="52" height="30" rx="12" fill="#e5e7eb" {...LINE} />
      <rect x="50" y="86" width="20" height="10" rx="2" fill="#7f3fbf" />
      <circle cx="60" cy="56" r="34" fill="#ddd6fe" {...LINE} />
      <circle cx="60" cy="58" r="25" fill="#c4b5fd" />
      <Face y={-12} s={0.66} eyes="happy" mouth="open" blush={false} />
      <path
        d="M46 40 q6 -6 14 -6"
        fill="none"
        stroke="#fff"
        strokeWidth="3"
        strokeLinecap="round"
        opacity="0.7"
      />
      <path d="M98 108 v-50" stroke={INK} strokeWidth="3" />
      <path
        className={styles.flag}
        style={{ transformOrigin: "98px 60px" }}
        d="M98 58 l18 6 -18 6z M98 70 l14 5 -14 5z"
        fill="#de5b2b"
        {...LINE}
      />
      <circle className={styles.twinkle} cx="16" cy="24" r="2" fill="#fde047" />
      <circle
        className={`${styles.twinkle} ${styles.late}`}
        cx="104"
        cy="20"
        r="2.5"
        fill="#fde047"
      />
    </g>
  ),

  // Arch: the "I use Arch, btw" one, with sunglasses and the wiki under the arm
  arch: () => (
    <g>
      <Feet color="#0e6ea0" y={106} />
      <path
        d="M60 18 q8 0 14 16 l24 62 q2 10 -10 10 h-56 q-12 0 -10 -10 l24 -62 q6 -16 14 -16z"
        fill="#1793d1"
        {...LINE}
      />
      <path d="M50 96 q10 -20 20 0" fill="#0e6ea0" />
      <Face y={4} s={0.85} eyes="cool" mouth="flat" blush={false} />
      <g transform="rotate(-12 22 84)">
        <rect x="8" y="70" width="26" height="32" rx="3" fill="#f3f4f6" {...LINE} />
        <path d="M14 80 h14 M14 86 h14 M14 92 h9" stroke="#1793d1" strokeWidth="2.5" />
      </g>
      <g className={styles.pop}>
        <rect x="78" y="4" width="38" height="20" rx="9" fill="#fff" {...LINE} />
        <path d="M86 24 l-4 8 10 -8" fill="#fff" {...LINE} />
        <text
          x="97"
          y="18"
          textAnchor="middle"
          fontSize="11"
          fontWeight="700"
          fill={INK}
          fontFamily="monospace"
        >
          btw
        </text>
      </g>
    </g>
  ),

  // Kubuntu: Ubuntu with KDE, the body is the KDE gear
  kubuntu: () => (
    <g>
      <g className={styles.spinSlow} style={{ transformOrigin: "60px 70px" }}>
        <path
          d="M60 28 l7 -2 3 9 8 4 8 -5 6 6 -5 8 4 8 9 3 -1 8 1 8 -9 3 -4 8 5 8 -6 6 -8 -5 -8 4 -3 9 -7 2 -7 -2 -3 -9 -8 -4 -8 5 -6 -6 5 -8 -4 -8 -9 -3 1 -8 -1 -8 9 -3 4 -8 -5 -8 6 -6 8 5 8 -4 3 -9z"
          fill="#0079c1"
          {...LINE}
        />
      </g>
      <circle cx="60" cy="70" r="27" fill="#3b9de0" {...LINE} />
      <Face y={-2} s={0.75} eyes="round" mouth="cat" />
    </g>
  ),

  // Zorin OS: for people who move from Windows, it comes with its suitcase
  zorin: () => (
    <g>
      <Feet color="#0b7bb5" />
      <Blob color="#15a6f0" />
      <path d="M52 92 l8 -10 8 10 -8 10z" fill="#1e3a8a" {...LINE} />
      <Face y={-6} eyes="happy" mouth="smile" />
      <g className={styles.bounce}>
        <rect x="80" y="80" width="34" height="26" rx="4" fill="#92400e" {...LINE} />
        <path d="M90 80 v-6 h14 v6" fill="none" stroke={INK} strokeWidth="2.5" />
        <rect x="86" y="88" width="22" height="10" rx="2" fill="#fef3c7" />
        <path d="M89 93 h12 l-3 -3 M101 93 l-3 3" fill="none" stroke="#0b7bb5" strokeWidth="2" />
      </g>
    </g>
  ),

  // elementary OS: the designer, very clean, with a beret and a brush
  elementary: () => (
    <g>
      <ellipse cx="60" cy="74" rx="34" ry="34" fill="#f3f4f6" {...LINE} />
      <ellipse cx="50" cy="60" rx="10" ry="6" fill="#fff" opacity="0.9" />
      <path d="M30 44 q24 -22 56 -6 q4 6 -6 8 q-24 -6 -50 -2z" fill="#1f2937" {...LINE} />
      <circle cx="58" cy="30" r="3" fill="#1f2937" />
      <g transform="translate(0 6)">
        <circle cx="48" cy="66" r="3.5" fill={INK} />
        <circle cx="72" cy="66" r="3.5" fill={INK} />
        <path
          d="M54 78 q6 4 12 0"
          fill="none"
          stroke={INK}
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      </g>
      <g className={styles.wave} style={{ transformOrigin: "92px 96px" }}>
        <path d="M92 96 l16 -30" stroke="#a16207" strokeWidth="4" strokeLinecap="round" />
        <path d="M106 70 l6 -12 4 4z" fill="#64baff" {...LINE} />
      </g>
    </g>
  ),

  // LMDE: Linux Mint on top of Debian, the mint leaf with the Debian swirl on the belly
  lmde: () => (
    <g>
      <Feet color="#4ade80" />
      <Blob color="#a7f3d0" />
      <path d="M60 40 v-14" stroke="#166534" strokeWidth="3" />
      <path
        d="M60 28 q-12 -10 -16 0 q8 5 16 0z M60 28 q12 -10 16 0 q-8 5 -16 0z"
        fill="#22c55e"
        {...LINE}
      />
      <circle cx="60" cy="92" r="9" fill="#fff" {...LINE} />
      <path
        d="M62 88 a4 4 0 1 1 -2 6 a2 2 0 1 0 1 -3"
        fill="none"
        stroke="#d70a53"
        strokeWidth="2"
      />
      <Face y={-6} eyes="glasses" mouth="smile" />
    </g>
  ),

  // MX Linux: gives old computers a second life, so it is an old computer that feels great
  mx: () => (
    <g>
      <path d="M44 104 h32 l-4 -10 h-24z" fill="#d6d3d1" {...LINE} />
      <rect x="18" y="22" width="84" height="72" rx="10" fill="#e7e5e4" {...LINE} />
      <rect x="28" y="32" width="64" height="48" rx="6" fill="#1c1917" {...LINE} />
      <g transform="translate(0 -10) scale(1)">
        <circle cx="50" cy="56" r="4" fill="#4ade80" />
        <circle cx="70" cy="56" r="4" fill="#4ade80" />
        <path
          d="M52 66 q8 6 16 0"
          fill="none"
          stroke="#4ade80"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      </g>
      <path
        className={styles.pulse}
        d="M30 70 h14 l4 -8 6 14 5 -10 3 4 h28"
        fill="none"
        stroke="#4ade80"
        strokeWidth="2"
        strokeDasharray="90"
      />
      <circle className={styles.glow} cx="92" cy="86" r="3" fill="#22c55e" />
    </g>
  ),

  // Kali Linux: for security tests, the hacker in a hood with a laptop
  kali: () => (
    <g>
      <path d="M16 110 q0 -82 44 -88 q44 6 44 88z" fill="#1f2937" {...LINE} />
      <ellipse cx="60" cy="64" rx="24" ry="22" fill="#0b0f19" />
      <g className={styles.glow}>
        <ellipse cx="51" cy="62" rx="5" ry="3" fill="#22c55e" />
        <ellipse cx="69" cy="62" rx="5" ry="3" fill="#22c55e" />
      </g>
      <path d="M30 26 q-14 -6 -20 4 q10 -2 14 6" fill="#367bf0" {...LINE} />
      <rect x="28" y="88" width="64" height="24" rx="3" fill="#374151" {...LINE} />
      <g className={styles.code}>
        <path
          d="M34 94 h20 M58 94 h12 M34 100 h10 M48 100 h26 M34 106 h18"
          stroke="#4ade80"
          strokeWidth="2"
        />
      </g>
    </g>
  ),

  // Nobara: Fedora tuned for games, a gamer with a headset and a controller
  nobara: () => (
    <g className={styles.bounce}>
      <Feet color="#4c1d95" />
      <Blob color="#a78bfa" />
      <path d="M26 64 q0 -42 34 -42 q34 0 34 42" fill="none" stroke={INK} strokeWidth="6" />
      <rect x="18" y="58" width="14" height="22" rx="6" fill="#ef4444" {...LINE} />
      <rect x="88" y="58" width="14" height="22" rx="6" fill="#ef4444" {...LINE} />
      <path d="M32 74 q-4 14 10 16" fill="none" stroke={INK} strokeWidth="2.5" />
      <Face y={-6} eyes="star" mouth="open" />
      <path
        d="M38 92 q22 -10 44 0 q8 14 -4 14 q-6 0 -8 -6 h-20 q-2 6 -8 6 q-12 0 -4 -14z"
        fill="#374151"
        {...LINE}
      />
      <path d="M48 96 v6 M45 99 h6" stroke="#fff" strokeWidth="2" />
      <circle cx="72" cy="97" r="2" fill="#22c55e" />
      <circle cx="76" cy="101" r="2" fill="#ef4444" />
    </g>
  ),

  // Rocky Linux: for servers, solid as a rock, with a hard hat
  rocky: () => (
    <g>
      <path d="M20 96 l6 -36 18 -18 30 -4 20 16 8 30 -8 18 -64 2z" fill="#9ca3af" {...LINE} />
      <path
        d="M40 54 l8 10 -4 8 M84 70 l-8 4 2 10"
        fill="none"
        stroke="#6b7280"
        strokeWidth="2.5"
      />
      <path d="M30 46 q30 -36 60 0z" fill="#10b981" {...LINE} />
      <path d="M24 46 h72" stroke="#047857" strokeWidth="6" strokeLinecap="round" />
      <Face y={6} eyes="round" mouth="smile" blush={false} />
      <g transform="translate(92 78)">
        <rect x="0" y="4" width="14" height="14" rx="4" fill="#9ca3af" {...LINE} />
        <rect x="3" y="-8" width="7" height="14" rx="3.5" fill="#9ca3af" {...LINE} />
      </g>
    </g>
  ),

  // AlmaLinux: "alma" means soul, a server with a heart
  alma: () => (
    <g>
      <rect x="28" y="18" width="64" height="90" rx="10" fill="#334155" {...LINE} />
      <rect x="36" y="26" width="48" height="40" rx="8" fill="#e2e8f0" {...LINE} />
      <Face y={-24} s={0.6} eyes="happy" mouth="smile" />
      <g stroke="#64748b" strokeWidth="3">
        <path d="M38 78 h30 M38 88 h30 M38 98 h30" />
      </g>
      <circle className={styles.blinkLed} cx="78" cy="78" r="3" fill="#22c55e" />
      <circle
        className={`${styles.blinkLed} ${styles.late}`}
        cx="78"
        cy="88"
        r="3"
        fill="#22c55e"
      />
      <path
        className={styles.beat}
        style={{ transformOrigin: "100px 34px" }}
        d="M100 44 q-14 -10 -8 -18 q5 -5 8 2 q3 -7 8 -2 q6 8 -8 18z"
        fill="#ff4b5c"
        {...LINE}
      />
    </g>
  ),

  // openSUSE Leap: the calm chameleon in a tie, one big update a year
  leap: () => (
    <g>
      <path
        d="M90 84 q22 6 16 20 q-6 8 -12 2"
        fill="none"
        stroke="#4d7c0f"
        strokeWidth="8"
        strokeLinecap="round"
      />
      <path
        d="M22 80 q2 -40 44 -40 q30 0 30 34 q0 28 -40 28 q-36 0 -34 -22z"
        fill="#65a30d"
        {...LINE}
      />
      <circle cx="44" cy="64" r="10" fill="#fff" stroke={INK} strokeWidth="3" />
      <circle cx="68" cy="64" r="10" fill="#fff" stroke={INK} strokeWidth="3" />
      <path d="M54 64 h4" stroke={INK} strokeWidth="3" />
      <circle cx="45" cy="65" r="4" fill={INK} />
      <circle cx="69" cy="65" r="4" fill={INK} />
      <path d="M48 82 q8 4 16 0" fill="none" stroke={INK} strokeWidth="2.5" strokeLinecap="round" />
      <path d="M58 88 l-5 16 5 4 5 -4z" fill="#1e40af" {...LINE} />
      <g transform="translate(88 30)">
        <rect x="0" y="0" width="24" height="22" rx="3" fill="#fff" {...LINE} />
        <rect x="0" y="0" width="24" height="7" rx="3" fill="#ef4444" {...LINE} />
        <text x="12" y="19" textAnchor="middle" fontSize="10" fontWeight="700" fill={INK}>
          1
        </text>
      </g>
    </g>
  ),

  // Garuda: named after the mythical bird, colorful and flashy
  garuda: () => (
    <g>
      <path
        className={styles.flapLeft}
        style={{ transformOrigin: "34px 70px" }}
        d="M34 70 q-30 -20 -28 -46 q14 18 30 22 q-12 4 -2 24z"
        fill="#f472b6"
        {...LINE}
      />
      <path
        className={styles.flapRight}
        style={{ transformOrigin: "86px 70px" }}
        d="M86 70 q30 -20 28 -46 q-14 18 -30 22 q12 4 2 24z"
        fill="#a78bfa"
        {...LINE}
      />
      <path d="M48 34 l4 -20 6 14 4 -18 4 18 6 -14 2 20z" fill="#fb923c" {...LINE} />
      <Feet color="#f59e0b" />
      <ellipse cx="60" cy="70" rx="30" ry="34" fill="url(#garuda-body)" {...LINE} />
      <Face y={-6} s={0.85} eyes="star" mouth="smile" blush={false} />
      <path d="M54 72 l6 10 6 -10z" fill="#f59e0b" {...LINE} />
      <defs>
        <linearGradient id="garuda-body" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#c084fc" />
          <stop offset="1" stopColor="#f472b6" />
        </linearGradient>
      </defs>
    </g>
  ),

  // CachyOS: made to be fast, a racer with a helmet and speed lines
  cachy: () => (
    <g>
      <g className={styles.speed} stroke="#22d3ee" strokeWidth="4" strokeLinecap="round">
        <path d="M2 56 h16 M6 72 h12 M2 88 h18" />
      </g>
      <Feet color="#0e7490" />
      <Blob color="#00b4d8" cx={62} />
      <path d="M26 66 q0 -40 36 -40 q36 0 36 40z" fill="#f97316" {...LINE} />
      <rect x="34" y="52" width="56" height="20" rx="10" fill="#0f172a" {...LINE} />
      <path d="M40 58 h20" stroke="#fff" strokeWidth="3" opacity="0.6" strokeLinecap="round" />
      <path d="M52 86 q10 8 20 0" fill="none" stroke={INK} strokeWidth="3" strokeLinecap="round" />
      <path
        className={styles.glow}
        d="M98 12 l-12 18 h9 l-5 14 14 -20 h-9 l5 -12z"
        fill="#fde047"
        {...LINE}
      />
    </g>
  ),

  // Omarchy: a keyboard ninja that lives in tiled windows (Hyprland)
  omarchy: () => (
    <g>
      <g className={styles.tiles}>
        <rect
          x="4"
          y="8"
          width="30"
          height="22"
          rx="3"
          fill="#1e293b"
          stroke="#64748b"
          strokeWidth="2"
        />
        <rect
          x="86"
          y="8"
          width="30"
          height="10"
          rx="3"
          fill="#1e293b"
          stroke="#64748b"
          strokeWidth="2"
        />
        <rect
          x="86"
          y="20"
          width="30"
          height="10"
          rx="3"
          fill="#1e293b"
          stroke="#64748b"
          strokeWidth="2"
        />
      </g>
      <Feet color="#111827" />
      <Blob color="#1f2937" />
      <path d="M26 58 q34 -8 68 0 v16 q-34 -8 -68 0z" fill="#e5e7eb" {...LINE} />
      <circle cx="47" cy="66" r="4" fill={INK} />
      <circle cx="73" cy="66" r="4" fill={INK} />
      <path
        className={styles.sway}
        style={{ transformOrigin: "92px 60px" }}
        d="M92 60 l16 -6 -4 12z"
        fill="#ef4444"
        {...LINE}
      />
      <rect x="32" y="86" width="56" height="16" rx="3" fill="#374151" {...LINE} />
      <g fill="#9ca3af">
        <rect x="37" y="90" width="6" height="4" rx="1" />
        <rect x="46" y="90" width="6" height="4" rx="1" />
        <rect x="55" y="90" width="6" height="4" rx="1" />
        <rect x="64" y="90" width="6" height="4" rx="1" />
        <rect x="73" y="90" width="10" height="4" rx="1" />
        <rect x="42" y="96" width="36" height="3" rx="1" />
      </g>
    </g>
  ),
};

// a simple character for a distro that has no drawing yet
function DefaultMascot({ color }) {
  return (
    <g>
      <Feet color={color} />
      <Blob color={color} />
      <Face />
    </g>
  );
}

export default function Mascot({ id, color, size = 64, still }) {
  const draw = DRAW[id];
  const classes = [styles.mascot, still ? styles.still : styles.float].join(" ");

  return (
    <svg
      className={classes}
      width={size}
      height={size}
      viewBox="0 0 120 120"
      role="img"
      aria-label={`${MASCOT_NAMES[id] || id} mascot`}
    >
      <ellipse cx="60" cy="114" rx="30" ry="4.5" fill="rgba(0, 0, 0, 0.18)" />
      {draw ? draw() : <DefaultMascot color={color || "#7c3aed"} />}
    </svg>
  );
}
