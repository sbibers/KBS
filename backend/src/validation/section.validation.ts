import { z } from "zod";

export const createSectionSchema = z.object({
    name: z.string().min(1),
    titleEn: z.string().min(1),
    titleAr: z.string().min(1),
    contentEn: z.string().min(1),
    contentAr: z.string().min(1),
    imageId: z.number().int().positive().optional(),
    status: z.boolean().optional()
});

export const updateSectionSchema = createSectionSchema.partial();

export type CreateSectionInput = z.infer<typeof createSectionSchema>;
export type UpdateSectionInput = z.infer<typeof updateSectionSchema>;
