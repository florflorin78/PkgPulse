import { Router } from "express";
import { pool } from "../db.js";
import { isDistroId } from "../validation.js";

const router = Router();

// the columns get the names the frontend already uses
const SELECT_DISTRO = `
  SELECT id, name, manager, color, level, for_who AS forWho, description, website,
         based_on AS basedOn, desktop, release_cycle AS \`release\`, highlight,
         features, pros, cons, trending, video
  FROM distros
`;

// the JSON lists come as text, and BOOLEAN comes as 0 or 1
function readList(value) {
  return typeof value === "string" ? JSON.parse(value) : value;
}

function mapDistro(row) {
  return {
    ...row,
    features: readList(row.features),
    pros: readList(row.pros),
    cons: readList(row.cons),
    trending: Boolean(row.trending),
  };
}

// GET /distros
router.get("/", async (req, res) => {
  const [rows] = await pool.query(`${SELECT_DISTRO} ORDER BY level, name`);
  res.json(rows.map(mapDistro));
});

// GET /distros/:id
router.get("/:id", async (req, res) => {
  if (!isDistroId(req.params.id)) {
    return res.status(400).json({ error: "Invalid id" });
  }
  const [rows] = await pool.query(`${SELECT_DISTRO} WHERE id = ?`, [req.params.id]);
  if (rows.length === 0) {
    return res.status(404).json({ error: "Distro not found" });
  }
  res.json(mapDistro(rows[0]));
});

export default router;
