import "dotenv/config"; // loads .env into process.env
import app from "./app.js";
import { pool } from "./db.js";

// the host (Render, for example) gives the port in PORT
const PORT = Number(process.env.PORT) || 3001;

// without a secret the tokens could be faked, so the server does not start
if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
  console.error("JWT_SECRET is missing or too short (at least 32 characters).");
  process.exit(1);
}

// the secret from .env.example is public on GitHub, it must not be used online
if (process.env.NODE_ENV === "production" && process.env.JWT_SECRET.startsWith("change-me")) {
  console.error("JWT_SECRET is still the example one. Make a new one (see .env.example).");
  process.exit(1);
}

// check the database, but start even if it does not answer yet:
// a free database can be asleep, and /health shows when it comes back
try {
  await pool.query("SELECT 1");
  console.log("Connected to the database");
} catch (err) {
  // ECONNREFUSED has an empty message, so the code is shown too
  console.error("Cannot connect to the database:", err.message || err.code);
  console.error("The API starts anyway. Check the DB_ variables or run: docker compose ps");
}

const server = app.listen(PORT, () => {
  console.log(`API started on port ${PORT}`);
});

// an error that nobody caught is written in the log, the server keeps running
process.on("unhandledRejection", (err) => {
  console.error("Unhandled error:", err);
});

// the host sends SIGTERM before it stops the server (for example at a new deploy):
// finish the requests that are running, close the database connections, then exit
function shutDown() {
  console.log("Stopping the API...");
  server.close(async () => {
    await pool.end();
    process.exit(0);
  });
  // if something hangs, stop anyway after 10 seconds
  setTimeout(() => process.exit(1), 10000).unref();
}
process.on("SIGTERM", shutDown);
process.on("SIGINT", shutDown);
