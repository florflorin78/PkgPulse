import { Router } from "express";
import { pool } from "../db.js";
import { parseId, validatePackage } from "../validation.js";

const router = Router();

// a new account already has about 200 packages (the catalog), 500 is plenty
const MAX_PACKAGES_PER_USER = 500;

// Ownership rule: every query filters by req.user.id, the id from the token,
// never by a user_id sent by the client.

// JOIN with categories, so the answer also has the name of the category
const SELECT_PACKAGE = `
  SELECT p.id, p.name, p.install, p.selected, p.type, p.managers, p.recommended,
         p.trending, p.description, p.why, p.highlight, p.flatpak, p.video, p.image,
         p.category_id, c.name AS category, p.created_at
  FROM packages p
  LEFT JOIN categories c ON c.id = p.category_id
`;

// MariaDB gives BOOLEAN as 0 or 1 and a SET as text like "apt,dnf"
function mapPackage(row) {
  return {
    ...row,
    selected: Boolean(row.selected),
    recommended: Boolean(row.recommended),
    trending: Boolean(row.trending),
    managers: row.managers === "" ? [] : row.managers.split(","),
  };
}

// a list of managers is saved in the SET column as "apt,dnf"
function toColumn(value) {
  return Array.isArray(value) ? value.join(",") : value;
}

async function getPackage(id, userId) {
  const [rows] = await pool.query(`${SELECT_PACKAGE} WHERE p.id = ? AND p.user_id = ?`, [
    id,
    userId,
  ]);
  return rows.length ? mapPackage(rows[0]) : null;
}

// checks :id and loads the package, or answers with 400 / 404
async function loadPackage(req, res) {
  const id = parseId(req.params.id);
  if (!id) {
    res.status(400).json({ error: "Invalid id" });
    return null;
  }
  const pkg = await getPackage(id, req.user.id);
  if (!pkg) {
    res.status(404).json({ error: "Package not found" });
    return null;
  }
  return pkg;
}

// GET /packages
router.get("/", async (req, res) => {
  // not selected first, then the newest
  const [rows] = await pool.query(
    `${SELECT_PACKAGE} WHERE p.user_id = ? ORDER BY p.selected, p.created_at DESC, p.id DESC`,
    [req.user.id]
  );
  res.json(rows.map(mapPackage));
});

// GET /packages/:id
router.get("/:id", async (req, res) => {
  const pkg = await loadPackage(req, res);
  if (pkg) res.json(pkg);
});

// POST /packages
router.post("/", async (req, res) => {
  const { errors, data } = validatePackage(req.body ?? {});
  if (errors.length > 0) {
    return res.status(400).json({ error: errors.join("; ") });
  }

  // one account cannot fill the database
  const [[{ total }]] = await pool.query("SELECT COUNT(*) AS total FROM packages WHERE user_id = ?", [
    req.user.id,
  ]);
  if (total >= MAX_PACKAGES_PER_USER) {
    return res
      .status(400)
      .json({ error: `You can have at most ${MAX_PACKAGES_PER_USER} packages, delete some first` });
  }

  // the question marks keep the values out of the SQL text: no SQL injection
  const [result] = await pool.query(
    `INSERT INTO packages (user_id, category_id, name, install, selected, type, managers,
       recommended, description, why)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      req.user.id,
      data.category_id,
      data.name,
      data.install,
      data.selected,
      data.type,
      toColumn(data.managers),
      data.recommended,
      data.description,
      data.why,
    ]
  );
  res.status(201).json(await getPackage(result.insertId, req.user.id));
});

// PATCH /packages/:id (changes only the fields that were sent)
router.patch("/:id", async (req, res) => {
  const pkg = await loadPackage(req, res);
  if (!pkg) return;

  const { errors, data } = validatePackage(req.body ?? {}, { partial: true });
  if (errors.length > 0) {
    return res.status(400).json({ error: errors.join("; ") });
  }

  // only the fields accepted by validatePackage, never names sent by the client
  const columns = Object.keys(data);
  if (columns.length === 0) {
    return res.status(400).json({ error: "Nothing to update" });
  }

  const set = columns.map((col) => `${col} = ?`).join(", ");
  await pool.query(`UPDATE packages SET ${set} WHERE id = ? AND user_id = ?`, [
    ...columns.map((col) => toColumn(data[col])),
    pkg.id,
    req.user.id,
  ]);
  res.json(await getPackage(pkg.id, req.user.id));
});

// DELETE /packages/:id
router.delete("/:id", async (req, res) => {
  const pkg = await loadPackage(req, res);
  if (!pkg) return;
  await pool.query("DELETE FROM packages WHERE id = ? AND user_id = ?", [pkg.id, req.user.id]);
  res.status(204).end();
});

export default router;
