import { Router } from "express";
import mongoose from "mongoose";
import Student from "../models/Student.js";
import Program from "../models/Program.js";
import { requireAdmin } from "../middleware/auth.js";
import { validateBody } from "../middleware/validate.js";
import {
  createStudentSchema,
  updateStudentPaymentSchema,
} from "../schemas/student.schema.js";

const router = Router();

// Accès strictement réservé à l'admin
router.use(requireAdmin);

router.get("/", async (req, res) => {
  const filter: Record<string, string> = {};

  if (typeof req.query.month === "string" && req.query.month.length > 0) {
    filter.month = req.query.month;
  }
  if (typeof req.query.program === "string" && req.query.program !== "all") {
    filter.program = req.query.program;
  }
  if (
    typeof req.query.paymentStatus === "string" &&
    req.query.paymentStatus !== "all"
  ) {
    filter.paymentStatus = req.query.paymentStatus;
  }

  const students = await Student.find(filter)
    .populate("programId", "slug title schedule")
    .sort({ createdAt: -1 });

  res.json(students);
});

router.post("/", validateBody(createStudentSchema), async (req, res) => {
  const payload = { ...req.body };

  if (payload.programId) {
    const programDoc = await Program.findById(payload.programId).lean();
    if (!programDoc) {
      res.status(400).json({ error: "Referenced program does not exist." });
      return;
    }
    if (!req.body.schedule) {
      payload.schedule = programDoc.schedule;
    }
  }

  const created = await Student.create(payload);
  res.status(201).json(created);
});

router.patch(
  "/:id/payment",
  validateBody(updateStudentPaymentSchema),
  async (req, res) => {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      res.status(400).json({ error: "Invalid student ID." });
      return;
    }

    const updated = await Student.findByIdAndUpdate(
      id,
      { paymentStatus: req.body.paymentStatus },
      { new: true, runValidators: true },
    );

    if (!updated) {
      res.status(404).json({ error: "Student not found." });
      return;
    }

    res.json(updated);
  },
);

router.delete("/:id", async (req, res) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    res.status(400).json({ error: "Invalid student ID." });
    return;
  }

  const deleted = await Student.findByIdAndDelete(id);
  if (!deleted) {
    res.status(404).json({ error: "Student not found." });
    return;
  }

  res.json({ ok: true, id });
});

export default router;
