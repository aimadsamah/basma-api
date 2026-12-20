import { z } from "zod";

export const createActivityPhotoSchema = z.object({
  title: z.string().trim().min(2).max(120),
  image: z
    .string()
    .max(5_600_000)
    .regex(
      /^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/]+={0,2}$/,
      "Upload a JPEG, PNG, or WebP image.",
    ),
});
