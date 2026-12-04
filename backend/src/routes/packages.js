import { readFileSync } from "node:fs";
import { Router } from "express";
import { parseId, validatePackage } from "../validation.js";

const router = Router();

// Stage 9: the data is kept in memory and is reset on restart (Stage 10 moves it to MariaDB)
const startData = readFileSync(new URL("../data/packages.json", import.meta.url), "utf-8");
let packages = JSON.parse(startData);
let nextId = Math.max(...packages.map((p) => p.id)) + 1;

// checks :id and finds the package, or answers with 400 / 404
function findIndex(req, res) {
  const id = parseId(req.params.id);
  if (!id) {
    res.status(400).json({ error: "Invalid id" });
    return -1;
  }
  const index = packages.findIndex((p) => p.id === id);
  if (index === -1) {
    res.status(404).json({ error: "Package not found" });
  }
  return index;
}

// GET /packages
router.get("/", (req, res) => {
  res.json(packages);
});

// GET /packages/:id
router.get("/:id", (req, res) => {
  const index = findIndex(req, res);
  if (index === -1) return;
  res.json(packages[index]);
});

// POST /packages
router.post("/", (req, res) => {
  const { errors, data } = validatePackage(req.body ?? {});
  if (errors.length > 0) {
    return res.status(400).json({ error: errors.join("; ") });
  }
  const pkg = { id: nextId, ...data };
  nextId = nextId + 1;
  packages = [...packages, pkg];
  res.status(201).json(pkg);
});

// PATCH /packages/:id (changes only the fields that were sent)
router.patch("/:id", (req, res) => {
  const index = findIndex(req, res);
  if (index === -1) return;
  const { errors, data } = validatePackage(req.body ?? {}, { partial: true });
  if (errors.length > 0) {
    return res.status(400).json({ error: errors.join("; ") });
  }
  const updated = { ...packages[index], ...data };
  packages = packages.map((p) => (p.id === updated.id ? updated : p));
  res.json(updated);
});

// DELETE /packages/:id
router.delete("/:id", (req, res) => {
  const index = findIndex(req, res);
  if (index === -1) return;
  const id = packages[index].id;
  packages = packages.filter((p) => p.id !== id);
  res.status(204).end();
});

export default router;
