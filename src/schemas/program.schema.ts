import { z } from "zod";

export const createProgramSchema = z.object({
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9-]+$/, "Use lowercase letters, numbers, and hyphens only."),
  title: z.string().trim().min(2, "Title is required."),
  description: z.string().trim().max(1000).default(""),
  schedule: z.string().trim().default("TBD"),
  monthlyFee: z.coerce.number().min(0).default(3000),
  highlights: z.array(z.string().trim()).default([]),
  ageRange: z.string().trim().min(2).default("TBD"),
  category: z.string().trim().min(2).default("TBD"),
  isActive: z.boolean().default(true),
});

export const updateProgramSchema = createProgramSchema.partial();

export type CreateProgramInput = z.infer<typeof createProgramSchema>;
export type UpdateProgramInput = z.infer<typeof updateProgramSchema>;
