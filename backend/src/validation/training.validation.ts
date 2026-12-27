import { z } from "zod";
import { ApplicationStatus } from "@prisma/client";

export const MAX_CV_SIZE_BYTES = 5 * 1024 * 1024;

const requiredText = (max: number, message: string) =>
    z.string({ error: message }).trim().min(1, message).max(max, message);

// Multipart bodies arrive as strings, so the consent checkbox is "true".
export const createTrainingApplicationSchema = z.object({
    fullName: requiredText(150, "Full name is required"),
    phone: z
        .string({ error: "Phone number is required" })
        .trim()
        .min(1, "Phone number is required")
        .max(50, "Phone number is too long")
        .regex(/^\+?[0-9][0-9\s()-]{5,}$/, "Enter a valid phone number"),
    email: z.string({ error: "Email is required" }).trim().email("Enter a valid email address").max(150),
    universityMajor: requiredText(255, "University and major are required"),
    studyYear: requiredText(50, "Study year or graduation year is required"),
    motivation: z
        .string()
        .max(2000, "Your answer must be at most 2000 characters")
        .optional()
        .transform((value) => (value && value.trim().length > 0 ? value.trim() : undefined)),
    privacyConsent: z.literal("true", { error: "You must agree to the Privacy Policy" })
});

export const updateTrainingApplicationStatusSchema = z.object({
    status: z.nativeEnum(ApplicationStatus)
});

export type CreateTrainingApplicationInput = z.infer<typeof createTrainingApplicationSchema>;
export type UpdateTrainingApplicationStatusInput = z.infer<typeof updateTrainingApplicationStatusSchema>;
