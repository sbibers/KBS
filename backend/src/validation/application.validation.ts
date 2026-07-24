import { z } from "zod";
import { ApplicationStatus } from "@prisma/client";

export const createApplicationSchema = z.object({
    jobId: z.number().int().positive(),
    fullName: z.string().min(1),
    email: z.string().email(),
    phone: z.string().min(1),
    cvUrl: z.string().url("CV URL must be a valid URL"),
    message: z
        .string()
        .optional()
        .transform((val) => (val && val.trim().length > 0 ? val.trim() : undefined))
});

export const updateApplicationStatusSchema = z.object({
    status: z.nativeEnum(ApplicationStatus)
});

export type CreateApplicationInput = z.infer<typeof createApplicationSchema>;
export type UpdateApplicationStatusInput = z.infer<typeof updateApplicationStatusSchema>;
