import { readFileSync } from "node:fs";
import { Router } from "express";
import { isDistroId } from "../validation.js";

const router = Router();

// the distros are only read by the site, so there is no POST, PATCH or DELETE
const startData = readFileSync(new URL("../data/distros.json", import.meta.url), "utf-8");
const distros = JSON.parse(startData);

// GET /distros
router.get("/", (req, res) => {
  res.json(distros);
});

// GET /distros/:id
router.get("/:id", (req, res) => {
  if (!isDistroId(req.params.id)) {
    return res.status(400).json({ error: "Invalid id" });
  }
  const distro = distros.find((d) => d.id === req.params.id);
  if (!distro) {
    return res.status(404).json({ error: "Distro not found" });
  }
  res.json(distro);
});

export default router;
