import { Router } from "express";
import { pool } from "../db.js";

const router = Router();

// GET /categories (used by the select of the form and by the topics of the feed)
router.get("/", async (req, res) => {
  const [rows] = await pool.query("SELECT id, name FROM categories ORDER BY id");
  res.json(rows);
});

export default router;
