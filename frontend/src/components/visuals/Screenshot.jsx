import { useState } from "react";

// A real screenshot. First our own copy is tried, then the picture on Wikimedia,
// and if both fail (no internet) the fallback drawing is shown.
export default function Screenshot({ shot, className, fallback = null, onClick, eager = false }) {
  // 0 = our copy, 1 = Wikimedia, 2 = nothing works
  const [tryNumber, setTryNumber] = useState(0);

  if (!shot || tryNumber === 2) {
    return fallback;
  }

  const src = tryNumber === 0 && shot.file ? shot.file : shot.src;

  return (
    <img
      className={className}
      src={src}
      alt={shot.caption}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setTryNumber(tryNumber + 1)}
      onClick={onClick}
    />
  );
}
