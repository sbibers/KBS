import { z } from "zod";

export const updateAboutPageSchema = z.object({
    aboutTextEn: z.string().trim().min(1),
    aboutTextAr: z.string().trim().min(1),
    whyKbs: z.array(z.object({
        en: z.string().trim().min(1),
        ar: z.string().trim().min(1)
    })).min(1).max(20)
});

export const createEmployeeSchema = z.object({
    nameEn: z.string().trim().min(1).max(150),
    nameAr: z.string().trim().min(1).max(150),
    positionEn: z.string().trim().min(1).max(150),
    positionAr: z.string().trim().min(1).max(150),
    biographyEn: z.string().trim().min(1),
    biographyAr: z.string().trim().min(1),
    imageId: z.number().int().positive().nullable().optional(),
    displayOrder: z.number().int().min(0).optional(),
    isPublished: z.boolean().optional()
});

export const updateEmployeeSchema = createEmployeeSchema.partial();

export type UpdateAboutPageInput = z.infer<typeof updateAboutPageSchema>;
export type CreateEmployeeInput = z.infer<typeof createEmployeeSchema>;
export type UpdateEmployeeInput = z.infer<typeof updateEmployeeSchema>;
