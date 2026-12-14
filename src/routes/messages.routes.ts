import { Router } from "express";
import mongoose from "mongoose";
import Message from "../models/Message.js";
import { requireAdmin } from "../middleware/auth.js";
import { validateBody } from "../middleware/validate.js";
import {
  createMessageSchema,
  updateMessageReadSchema,
} from "../schemas/message.schema.js";

const router = Router();

// Public : envoi depuis /contact
router.post("/", validateBody(createMessageSchema), async (req, res) => {
  const created = await Message.create(req.body);
  res.status(201).json(created);
});

// Admin : liste des messages
router.get("/", requireAdmin, async (_req, res) => {
  const messages = await Message.find().sort({ createdAt: -1 });
  res.json(messages);
});

// Admin : marquer tous les messages comme lus
router.patch("/mark-all-read", requireAdmin, async (_req, res) => {
  const result = await Message.updateMany(
    { isRead: false },
    { $set: { isRead: true } },
  );
  res.json({ ok: true, modifiedCount: result.modifiedCount });
});

// Admin : basculer l'état lu / non lu
router.patch(
  "/:id/read",
  requireAdmin,
  validateBody(updateMessageReadSchema),
  async (req, res) => {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      res.status(400).json({ error: "Invalid message ID." });
      return;
    }

    const updated = await Message.findByIdAndUpdate(
      id,
      { isRead: req.body.isRead },
      { new: true },
    );

    if (!updated) {
      res.status(404).json({ error: "Message not found." });
      return;
    }

    res.json(updated);
  },
);

// Admin : suppression
router.delete("/:id", requireAdmin, async (req, res) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    res.status(400).json({ error: "Invalid message ID." });
    return;
  }

  const deleted = await Message.findByIdAndDelete(id);
  if (!deleted) {
    res.status(404).json({ error: "Message not found." });
    return;
  }

  res.json({ ok: true, id });
});

export default router;
