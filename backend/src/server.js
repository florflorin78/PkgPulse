import "dotenv/config"; // loads .env into process.env
import app from "./app.js";
import { pool } from "./db.js";

const PORT = Number(process.env.PORT) || 3001;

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
