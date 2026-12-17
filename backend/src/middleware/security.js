// Small protections for the public site

// headers that tell the browser to be careful
export function securityHeaders(req, res, next) {
  // the browser must not guess the type of a file
  res.set("X-Content-Type-Options", "nosniff");
  // nobody can show the API in an iframe
  res.set("X-Frame-Options", "DENY");
  res.set("Referrer-Policy", "no-referrer");
  res.set("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  // the API sends only JSON, so the browser must not run or load anything from it
  res.set("Content-Security-Policy", "default-src 'none'; frame-ancestors 'none'");
  // online (https) the browser must always use https for the API
  if (req.secure) {
    res.set("Strict-Transport-Security", "max-age=31536000");
  }
  next();
}

// A visitor can change data (POST, PATCH, DELETE) at most 120 times in a minute.
// Reading (GET) is not limited.
const WINDOW_MS = 60 * 1000;
const MAX_CHANGES = 120;
const changes = new Map(); // ip -> { count, start }

export function limitChanges(req, res, next) {
  if (req.method === "GET" || req.method === "HEAD" || req.method === "OPTIONS") {
    return next();
  }

  const now = Date.now();
  let entry = changes.get(req.ip);
  if (!entry || now - entry.start > WINDOW_MS) {
    entry = { count: 0, start: now };
    changes.set(req.ip, entry);
  }
  entry.count++;

  // the old entries are deleted from time to time, so the Map does not grow forever
  if (changes.size > 5000) {
    for (const [ip, e] of changes) {
      if (now - e.start > WINDOW_MS) changes.delete(ip);
    }
  }

  if (entry.count > MAX_CHANGES) {
    return res.status(429).json({ error: "Too many requests, wait a minute" });
  }
  next();
}

// the lists of distros and categories change rarely, the browser can keep them for a while
export function cacheFor(seconds) {
  return (req, res, next) => {
    if (req.method === "GET") {
      res.set("Cache-Control", `public, max-age=${seconds}`);
    }
    next();
  };
}
