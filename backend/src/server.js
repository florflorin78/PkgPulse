import "dotenv/config"; // loads .env into process.env
import app from "./app.js";
import { pool } from "./db.js";

const PORT = Number(process.env.PORT) || 3001;

// without a secret the tokens could be faked, so the server does not start
if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
  console.error("JWT_SECRET is missing or too short (at least 32 characters).");
  process.exit(1);
}

// check the database before accepting requests
try {
  await pool.query("SELECT 1");
  console.log("Connected to MariaDB");
} catch (err) {
  // ECONNREFUSED has an empty message, so the code is shown too
  console.error("Cannot connect to the database:", err.message || err.code);
  console.error("Is the container running? Check with: docker compose ps");
  process.exit(1);
}

app.listen(PORT, () => {
  console.log(`API started on http://localhost:${PORT}`);
});
