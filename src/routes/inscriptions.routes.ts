import { Router } from "express";
import mongoose from "mongoose";
import Inscription from "../models/Inscription.js";
import Program from "../models/Program.js";
import { requireAdmin } from "../middleware/auth.js";
import { validateBody } from "../middleware/validate.js";
import {
  createInscriptionSchema,
  updateInscriptionStatusSchema,
} from "../schemas/inscription.schema.js";

const router = Router();

// Public : pré-inscription depuis /inscription
router.post("/", validateBody(createInscriptionSchema), async (req, res) => {
  const payload = { ...req.body };

  if (payload.programId) {
    const exists = await Program.exists({ _id: payload.programId });
    if (!exists) {
      res.status(400).json({ error: "Referenced program does not exist." });
      return;
    }
  }

  const created = await Inscription.create(payload);
  res.status(201).json(created);
});

// Admin : liste filtrée des pré-inscriptions
router.get("/", requireAdmin, async (req, res) => {
  const filter: Record<string, string> = {};

  if (typeof req.query.status === "string" && req.query.status !== "all") {
    filter.status = req.query.status;
  }
  if (typeof req.query.program === "string" && req.query.program !== "all") {
    filter.program = req.query.program;
  }

  const items = await Inscription.find(filter)
    .populate("programId", "slug title monthlyFee")
    .sort({ createdAt: -1 });

  res.json(items);
});

// Admin : mise à jour du statut
router.patch(
  "/:id/status",
  requireAdmin,
  validateBody(updateInscriptionStatusSchema),
  async (req, res) => {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      res.status(400).json({ error: "Invalid inscription ID." });
      return;
    }

    const updated = await Inscription.findByIdAndUpdate(
      id,
      { status: req.body.status },
      { new: true, runValidators: true },
    );

    if (!updated) {
      res.status(404).json({ error: "Inscription not found." });
      return;
    }

    res.json(updated);
  },
);

// Admin : suppression
router.delete("/:id", requireAdmin, async (req, res) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    res.status(400).json({ error: "Invalid inscription ID." });
    return;
  }

  const deleted = await Inscription.findByIdAndDelete(id);
  if (!deleted) {
    res.status(404).json({ error: "Inscription not found." });
    return;
  }

  res.json({ ok: true, id });
});

export default router;
