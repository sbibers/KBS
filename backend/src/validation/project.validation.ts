import { z } from "zod";

export const createProjectCategorySchema = z.object({
    nameEn: z.string().min(1),
    nameAr: z.string().min(1)
});

export const updateProjectCategorySchema = createProjectCategorySchema.partial();


export const createProjectSchema = z.object({
    titleEn: z.string().min(1),
    titleAr: z.string().min(1),
    descriptionEn: z.string().min(1),
    descriptionAr: z.string().min(1),
    categoryId: z.number().int().positive(),
    imageId: z.number().int().positive().optional(),
    status: z.boolean().optional()
});

export const updateProjectSchema = createProjectSchema.partial();


export type CreateProjectCategoryInput = z.infer<typeof createProjectCategorySchema>;
export type UpdateProjectCategoryInput = z.infer<typeof updateProjectCategorySchema>;
export type CreateProjectInput = z.infer<typeof createProjectSchema>;
export type UpdateProjectInput = z.infer<typeof updateProjectSchema>;
