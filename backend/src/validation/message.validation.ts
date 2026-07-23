import { z } from "zod";
import { MessageStatus } from "@prisma/client";

export const createMessageSchema = z.object({
    name: z.string().min(1),
    email: z.string().email(),
    phone: z
        .string()
        .optional()
        .transform((val) => (val && val.trim().length > 0 ? val.trim() : undefined)),
    subject: z.string().min(1),
    message: z.string().min(1)
});

export const updateMessageStatusSchema = z.object({
    status: z.nativeEnum(MessageStatus)
});

export type CreateMessageInput = z.infer<typeof createMessageSchema>;
export type UpdateMessageStatusInput = z.infer<typeof updateMessageStatusSchema>;
