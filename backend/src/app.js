import express from "express";
import cors from "cors";
import packagesRouter from "./routes/packages.js";
import categoriesRouter from "./routes/categories.js";
import distrosRouter from "./routes/distros.js";
import authRouter from "./routes/auth.js";
import { requireAuth } from "./middleware/auth.js";
import { securityHeaders, limitChanges, cacheFor } from "./middleware/security.js";
import { pool } from "./db.js";

const app = express();

// Online, the server stays behind a proxy (Render, for example).
// Without this, every visitor would look like the same IP.
if (process.env.TRUST_PROXY === "true") {
  app.set("trust proxy", 1);
}
app.disable("x-powered-by");

// CORS: the browser blocks requests from the site to the API
// if the server does not say that it allows them.
// CORS_ORIGIN can have more addresses, separated by commas.
const allowedOrigins = (process.env.CORS_ORIGIN || "http://localhost:5173")
  .split(",")
  .map((o) => o.trim());
app.use(cors({ origin: allowedOrigins }));

app.use(securityHeaders);

// turns the JSON body of the request into req.body (20kb is enough for this app)
app.use(express.json({ limit: "20kb" }));
app.use(limitChanges);

// used by the host to see if the server works; it checks the database too
app.get("/health", async (req, res) => {
  try {
    await pool.query("SELECT 1");
    res.json({ status: "ok" });
  } catch {
    res.status(503).json({ status: "database down" });
  }
});

app.use("/auth", authRouter);
// everything under /packages needs a valid token
app.use("/packages", requireAuth, packagesRouter);
app.use("/categories", cacheFor(300), categoriesRouter);
app.use("/distros", cacheFor(300), distrosRouter);

// unknown route
app.use((req, res) => {
  res.status(404).json({ error: "Route not found" });
});

// the database cannot be reached (it is down, asleep or the settings are wrong)
const DB_DOWN_CODES = [
  "ECONNREFUSED",
  "ETIMEDOUT",
  "ENOTFOUND",
  "PROTOCOL_CONNECTION_LOST",
  "ER_ACCESS_DENIED_ERROR",
];

// all the errors end here (Express 5 sends the async errors here too)
// the client gets a short message, the details stay in the log of the server
app.use((err, req, res, next) => {
  // the body is bigger than the limit from express.json
  if (err.type === "entity.too.large") {
    return res.status(413).json({ error: "The request is too big" });
  }
  // the body is not valid JSON
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ error: "Invalid JSON" });
  }
  // a foreign key that points nowhere
  if (err.code === "ER_NO_REFERENCED_ROW_2") {
    // the category does not exist
    if (err.message.includes("fk_packages_category")) {
      return res.status(400).json({ error: "Category not found" });
    }
    // the account was deleted, but the token is still valid
    return res.status(401).json({ error: "The user does not exist anymore" });
  }
  if (DB_DOWN_CODES.includes(err.code)) {
    console.error("Database error:", err.code);
    return res.status(503).json({ error: "The database is not available, try again in a minute" });
  }

  console.error(err);
  // other errors from Express (with expose = true) have a message that is safe to show
  if (err.status >= 400 && err.status < 500 && err.expose) {
    return res.status(err.status).json({ error: err.message });
  }
  res.status(500).json({ error: "Internal server error" });
});

export default app;
