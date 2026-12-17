import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { pool } from "../db.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const NAME_MAX = 100;
const EMAIL_MAX = 255; // the size of the column in schema.sql
const PASSWORD_MIN = 8;
// bcrypt reads only the first 72 bytes of a password, so longer ones are refused
const PASSWORD_MAX_BYTES = 72;
const BCRYPT_COST = 10;
// user 1 owns the catalog, a new account gets a copy of it (see schema.sql)
const CATALOG_USER_ID = 1;
// users 1, 2 and 3 are made by schema.sql (the catalog and the two demo accounts)
const LAST_DEMO_USER_ID = 3;

// A hash of a random password. When the email does not exist, the password is
// still compared with this, so the answer takes the same time as for a real account
// (otherwise somebody could find out which emails have an account).
const FAKE_HASH = bcrypt.hashSync("no-account-has-this-password", BCRYPT_COST);

// reads a text field from the body; anything that is not text becomes ""
function readText(body, field) {
  const value = body?.[field];
  return typeof value === "string" ? value : "";
}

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
  // the old entries are deleted from time to time, so the Map does not grow forever
  if (failedLogins.size > 5000) {
    for (const [oldIp, e] of failedLogins) {
      if (Date.now() - e.start > FAIL_WINDOW_MS) failedLogins.delete(oldIp);
    }
  }

  const entry = failedLogins.get(ip);
  if (!entry || Date.now() - entry.start > FAIL_WINDOW_MS) {
    failedLogins.set(ip, { count: 1, start: Date.now() });
  } else {
    entry.count++;
  }
}

// At most 10 new accounts from the same computer in one hour
// (every account gets a copy of the catalog, so many accounts fill the database).
const REGISTER_WINDOW_MS = 60 * 60 * 1000;
const MAX_REGISTERS = 10;
const registers = new Map(); // ip -> { count, start }

function canRegister(ip) {
  const now = Date.now();
  if (registers.size > 5000) {
    for (const [oldIp, e] of registers) {
      if (now - e.start > REGISTER_WINDOW_MS) registers.delete(oldIp);
    }
  }
  let entry = registers.get(ip);
  if (!entry || now - entry.start > REGISTER_WINDOW_MS) {
    entry = { count: 0, start: now };
    registers.set(ip, entry);
  }
  entry.count++;
  return entry.count <= MAX_REGISTERS;
}

// POST /auth/register
// the fields are called nume, email and parola (the names are the same for every project)
router.post("/register", async (req, res) => {
  const name = readText(req.body, "nume").trim();
  const email = readText(req.body, "email").trim().toLowerCase();
  const password = readText(req.body, "parola");

  if (!name) return res.status(400).json({ error: "The name is required" });
  if (name.length > NAME_MAX) {
    return res.status(400).json({ error: `The name can have at most ${NAME_MAX} characters` });
  }
  if (email.length > EMAIL_MAX || !EMAIL_RE.test(email)) {
    return res.status(400).json({ error: "Invalid email" });
  }
  if (password.length < PASSWORD_MIN) {
    return res
      .status(400)
      .json({ error: `The password must have at least ${PASSWORD_MIN} characters` });
  }
  if (Buffer.byteLength(password) > PASSWORD_MAX_BYTES) {
    return res.status(400).json({ error: "The password is too long (at most 72 characters)" });
  }
  // checked last, so a typo in the form does not count as a new account
  if (!canRegister(req.ip)) {
    return res.status(429).json({ error: "Too many new accounts, try again later" });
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

  const email = readText(req.body, "email").trim().toLowerCase();
  const password = readText(req.body, "parola");

  const [rows] = await pool.query(
    "SELECT id, name, email, password_hash, created_at FROM users WHERE email = ?",
    [email]
  );
  const user = rows[0];

  // the same message and the same time for an unknown email and for a wrong password
  const ok = await bcrypt.compare(password, user ? user.password_hash : FAKE_HASH);
  if (!user || !ok) {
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

// GET /auth/me/export (the user can download everything we store about them)
router.get("/me/export", requireAuth, async (req, res) => {
  const [users] = await pool.query(
    "SELECT id, name, email, created_at FROM users WHERE id = ?",
    [req.user.id]
  );
  if (users.length === 0) {
    return res.status(401).json({ error: "The user does not exist anymore" });
  }
  const [packages] = await pool.query(
    "SELECT name, install, selected, type, managers, description, why, created_at FROM packages WHERE user_id = ?",
    [req.user.id]
  );
  // the same format as GET /packages (true/false and a list of managers)
  const cleanPackages = packages.map((p) => ({
    ...p,
    selected: Boolean(p.selected),
    managers: p.managers === "" ? [] : p.managers.split(","),
  }));
  res.json({ exported_at: new Date(), user: users[0], packages: cleanPackages });
});

// DELETE /auth/me (the user deletes the account; the password is asked again)
// the packages are deleted too, because of ON DELETE CASCADE in schema.sql
router.delete("/me", requireAuth, async (req, res) => {
  // the demo accounts are used by everybody, they stay
  if (req.user.id <= LAST_DEMO_USER_ID) {
    return res.status(403).json({ error: "The demo accounts cannot be deleted" });
  }

  const password = readText(req.body, "parola");
  const [rows] = await pool.query("SELECT password_hash FROM users WHERE id = ?", [req.user.id]);
  if (rows.length === 0) {
    return res.status(401).json({ error: "The user does not exist anymore" });
  }

  const ok = await bcrypt.compare(password, rows[0].password_hash);
  if (!ok) {
    return res.status(403).json({ error: "Wrong password" });
  }

  await pool.query("DELETE FROM users WHERE id = ?", [req.user.id]);
  res.status(204).end();
});

export default router;
