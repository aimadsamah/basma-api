import { Router } from "express";
import mongoose from "mongoose";
import ActivityPhoto from "../models/ActivityPhoto.js";
import { requireAdmin } from "../middleware/auth.js";
import { validateBody } from "../middleware/validate.js";
import { createActivityPhotoSchema } from "../schemas/activityPhoto.schema.js";

const router = Router();
const MAX_IMAGE_BYTES = 4 * 1024 * 1024;

router.get("/", async (_req, res) => {
  const photos = await ActivityPhoto.find()
    .select("title createdAt")
    .sort({ createdAt: -1 });
  res.json(photos);
});

router.get("/:id/image", async (req, res) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    res.status(400).json({ error: "Invalid photo ID." });
    return;
  }

  const photo = await ActivityPhoto.findById(id).select(
    "contentType image",
  );
  if (!photo) {
    res.status(404).json({ error: "Photo not found." });
    return;
  }

  res
    .set("Content-Type", photo.contentType)
    .set("Cache-Control", "public, max-age=3600")
    .set("X-Content-Type-Options", "nosniff")
    .send(photo.image);
});

router.post(
  "/",
  requireAdmin,
  validateBody(createActivityPhotoSchema),
  async (req, res) => {
    const match =
      /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/]+={0,2})$/.exec(
        req.body.image,
      );
    if (!match) {
      res.status(400).json({ error: "Invalid image data." });
      return;
    }

    const image = Buffer.from(match[2], "base64");
    const isCanonicalBase64 = image.toString("base64") === match[2];
    const hasValidSignature =
      (match[1] === "image/jpeg" &&
        image.length >= 3 &&
        image[0] === 0xff &&
        image[1] === 0xd8 &&
        image[2] === 0xff) ||
      (match[1] === "image/png" &&
        image.length >= 8 &&
        image.subarray(0, 8).equals(
          Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
        )) ||
      (match[1] === "image/webp" &&
        image.length >= 12 &&
        image.toString("ascii", 0, 4) === "RIFF" &&
        image.toString("ascii", 8, 12) === "WEBP");

    if (
      image.length === 0 ||
      image.length > MAX_IMAGE_BYTES ||
      !isCanonicalBase64 ||
      !hasValidSignature
    ) {
      res.status(400).json({
        error: "The image must be a valid JPEG, PNG, or WebP file under 4 MB.",
      });
      return;
    }

    const created = await ActivityPhoto.create({
      title: req.body.title,
      contentType: match[1],
      image,
    });
    res.status(201).json({
      _id: created._id,
      title: created.title,
      createdAt: created.createdAt,
    });
  },
);

router.delete("/:id", requireAdmin, async (req, res) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    res.status(400).json({ error: "Invalid photo ID." });
    return;
  }

  const deleted = await ActivityPhoto.findByIdAndDelete(id);
  if (!deleted) {
    res.status(404).json({ error: "Photo not found." });
    return;
  }

  res.json({ ok: true, id });
});

export default router;
