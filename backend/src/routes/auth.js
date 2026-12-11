import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { pool } from "../db.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const NAME_MAX = 100;
const PASSWORD_MIN = 8;
const BCRYPT_COST = 10;
// user 1 owns the catalog, a new account gets a copy of it (see schema.sql)
const CATALOG_USER_ID = 1;

function createToken(user) {
  return jwt.sign({ sub: user.id, email: user.email }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "2h",
  });
}

// the password hash never goes to the client
function publicUser(user) {
  return { id: user.id, name: user.name, email: user.email, created_at: user.created_at };
}

// Too many wrong passwords from the same computer: wait a few minutes.
// Only the failed logins are counted.
const FAIL_WINDOW_MS = 5 * 60 * 1000;
const MAX_FAILS = 10;
const failedLogins = new Map(); // ip -> { count, start }

function tooManyFails(ip) {
  const entry = failedLogins.get(ip);
  if (!entry) return false;
  if (Date.now() - entry.start > FAIL_WINDOW_MS) {
    failedLogins.delete(ip);
    return false;
  }
  return entry.count >= MAX_FAILS;
}

function rememberFail(ip) {
  const entry = failedLogins.get(ip);
  if (!entry || Date.now() - entry.start > FAIL_WINDOW_MS) {
    failedLogins.set(ip, { count: 1, start: Date.now() });
  } else {
    entry.count++;
  }
}

// POST /auth/register
// the fields are called nume, email and parola (the names are the same for every project)
router.post("/register", async (req, res) => {
  const name = String(req.body?.nume ?? "").trim();
  const email = String(req.body?.email ?? "").trim().toLowerCase();
  const password = String(req.body?.parola ?? "");

  if (!name) return res.status(400).json({ error: "The name is required" });
  if (name.length > NAME_MAX) {
    return res.status(400).json({ error: `The name can have at most ${NAME_MAX} characters` });
  }
  if (!EMAIL_RE.test(email)) return res.status(400).json({ error: "Invalid email" });
  if (password.length < PASSWORD_MIN) {
    return res
      .status(400)
      .json({ error: `The password must have at least ${PASSWORD_MIN} characters` });
  }

  const passwordHash = await bcrypt.hash(password, BCRYPT_COST);

  // the account and the copy of the catalog are saved together, or not at all
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [result] = await conn.query(
      "INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)",
      [name, email, passwordHash]
    );
    const userId = result.insertId;

    // every new account starts with the catalog, nothing selected yet
    await conn.query(
      `INSERT INTO packages (user_id, category_id, name, install, selected, type, managers,
         recommended, trending, description, why, highlight, flatpak, video, image)
       SELECT ?, category_id, name, install, FALSE, type, managers,
         recommended, trending, description, why, highlight, flatpak, video, image
       FROM packages WHERE user_id = ?`,
      [userId, CATALOG_USER_ID]
    );
    await conn.commit();

    const user = { id: userId, name, email, created_at: new Date() };
    res.status(201).json({ token: createToken(user), user: publicUser(user) });
  } catch (err) {
    await conn.rollback();
    if (err.code === "ER_DUP_ENTRY") {
      return res.status(409).json({ error: "An account with this email already exists" });
    }
    throw err;
  } finally {
    conn.release();
  }
});

// POST /auth/login
router.post("/login", async (req, res) => {
  if (tooManyFails(req.ip)) {
    return res.status(429).json({ error: "Too many wrong attempts, try again in a few minutes" });
  }

  const email = String(req.body?.email ?? "").trim().toLowerCase();
  const password = String(req.body?.parola ?? "");

  const [rows] = await pool.query(
    "SELECT id, name, email, password_hash, created_at FROM users WHERE email = ?",
    [email]
  );
  const user = rows[0];

  // the same message for an unknown email and for a wrong password
  const ok = user ? await bcrypt.compare(password, user.password_hash) : false;
  if (!ok) {
    rememberFail(req.ip);
    return res.status(401).json({ error: "Wrong email or password" });
  }

  failedLogins.delete(req.ip);
  res.json({ token: createToken(user), user: publicUser(user) });
});

// GET /auth/me (checks the token and gives the current user)
router.get("/me", requireAuth, async (req, res) => {
  const [rows] = await pool.query("SELECT id, name, email, created_at FROM users WHERE id = ?", [
    req.user.id,
  ]);
  if (rows.length === 0) {
    return res.status(401).json({ error: "The user does not exist anymore" });
  }
  res.json(rows[0]);
});

export default router;
