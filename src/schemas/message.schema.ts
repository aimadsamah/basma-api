import { z } from "zod";

export const createMessageSchema = z.object({
  name: z.string().trim().min(2, "Name is required."),
  phone: z.string().trim().min(8).max(20),
  message: z.string().trim().min(5).max(2000),
});

export const updateMessageReadSchema = z.object({
  isRead: z.boolean(),
});

export type CreateMessageInput = z.infer<typeof createMessageSchema>;
export type UpdateMessageReadInput = z.infer<typeof updateMessageReadSchema>;
