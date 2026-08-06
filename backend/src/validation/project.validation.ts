import { z } from "zod";

export const createProjectSchema = z.object({
    titleEn: z.string().min(1),
    titleAr: z.string().min(1),
    descriptionEn: z.string().min(1),
    descriptionAr: z.string().min(1),
    categoryEn: z.string().min(1),
    categoryAr: z.string().min(1),
    imageId: z.number().int().positive().nullable().optional(),
    displayOrder: z.number().int().min(0).optional(),
    status: z.boolean().optional()
});

export const updateProjectSchema = createProjectSchema.partial();


export type CreateProjectInput = z.infer<typeof createProjectSchema>;
export type UpdateProjectInput = z.infer<typeof updateProjectSchema>;
