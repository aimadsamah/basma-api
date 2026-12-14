import { Router } from "express";
import mongoose from "mongoose";
import Program from "../models/Program.js";
import { requireAdmin } from "../middleware/auth.js";
import { validateBody } from "../middleware/validate.js";
import {
  createProgramSchema,
  updateProgramSchema,
} from "../schemas/program.schema.js";

const router = Router();

// Public : programmes actifs pour le site vitrine / formulaire d'inscription
router.get("/", async (_req, res) => {
  const programs = await Program.find({ isActive: true }).sort({ title: 1 });
  res.json(programs);
});

// Admin : tous les programmes (actifs et inactifs)
router.get("/all", requireAdmin, async (_req, res) => {
  const programs = await Program.find().sort({ createdAt: -1 });
  res.json(programs);
});

// Admin : créer un programme
router.post(
  "/",
  requireAdmin,
  validateBody(createProgramSchema),
  async (req, res) => {
    try {
      const created = await Program.create(req.body);
      res.status(201).json(created);
    } catch (err: unknown) {
      if (
        typeof err === "object" &&
        err !== null &&
        "code" in err &&
        err.code === 11000
      ) {
        res
          .status(409)
          .json({ error: "A program with this slug already exists." });
        return;
      }
      throw err;
    }
  },
);

// Admin : modifier un programme
router.patch(
  "/:id",
  requireAdmin,
  validateBody(updateProgramSchema),
  async (req, res) => {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      res.status(400).json({ error: "Invalid program ID." });
      return;
    }

    const updated = await Program.findByIdAndUpdate(id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!updated) {
      res.status(404).json({ error: "Program not found." });
      return;
    }

    res.json(updated);
  },
);

// Admin : supprimer un programme
router.delete("/:id", requireAdmin, async (req, res) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    res.status(400).json({ error: "Invalid program ID." });
    return;
  }

  const deleted = await Program.findByIdAndDelete(id);
  if (!deleted) {
    res.status(404).json({ error: "Program not found." });
    return;
  }

  res.json({ ok: true, id });
});

export default router;
