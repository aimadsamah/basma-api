import { z } from "zod";
import { genderEnum, objectIdSchema } from "./inscription.schema.js";

export const paymentStatusEnum = z.enum(["paid", "pending"]);

export const createStudentSchema = z.object({
  fullName: z.string().trim().min(2, "Full name is required."),
  gender: genderEnum,
  age: z.coerce.number().int().min(4).max(25),
  phone: z.string().trim().min(8).max(20),
  programId: objectIdSchema.optional(),
  program: z.string().trim().min(2),
  programLabel: z.string().trim().min(2),
  schedule: z.string().trim().default("TBD"),
  monthlyFee: z.coerce.number().min(0).default(3000),
  paymentStatus: paymentStatusEnum.default("pending"),
  month: z
    .string()
    .regex(/^\d{4}-\d{2}$/, "Expected YYYY-MM format.")
    .default("2026-12"),
});

export const updateStudentPaymentSchema = z.object({
  paymentStatus: paymentStatusEnum,
});

export type CreateStudentInput = z.infer<typeof createStudentSchema>;
export type UpdateStudentPaymentInput = z.infer<
  typeof updateStudentPaymentSchema
>;
