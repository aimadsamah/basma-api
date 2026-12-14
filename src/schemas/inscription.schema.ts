import { z } from "zod";

export const objectIdSchema = z
  .string()
  .regex(/^[0-9a-fA-F]{24}$/, "Invalid ObjectId format.");

export const genderEnum = z.enum(["male", "female"]);

export const inscriptionStatusEnum = z.enum([
  "pending",
  "contacted",
  "approved",
  "cancelled",
]);

export const createInscriptionSchema = z.object({
  fullName: z.string().trim().min(2, "Full name is required."),
  gender: genderEnum,
  age: z.coerce.number().int().min(4).max(25),
  phone: z.string().trim().min(8).max(20),
  programId: objectIdSchema.optional(),
  program: z.string().trim().min(2),
  programLabel: z.string().trim().min(2),
});

export const updateInscriptionStatusSchema = z.object({
  status: inscriptionStatusEnum,
});

export type CreateInscriptionInput = z.infer<typeof createInscriptionSchema>;
export type UpdateInscriptionStatusInput = z.infer<
  typeof updateInscriptionStatusSchema
>;
