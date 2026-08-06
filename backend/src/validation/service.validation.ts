import { z } from "zod";

export const createServiceSchema = z.object({
    titleEn: z.string().min(1),
    titleAr: z.string().min(1),
    descriptionEn: z.string().min(1),
    descriptionAr: z.string().min(1),
    detailsEn: z.string().max(10000).nullable().optional(),
    detailsAr: z.string().max(10000).nullable().optional(),
    imageId: z.number().int().positive().nullable().optional(),
    displayOrder: z.number().int().min(0).optional(),
    status: z.boolean().optional()
});

export const updateServiceSchema = createServiceSchema.partial();

export type CreateServiceInput = z.infer<typeof createServiceSchema>;
export type UpdateServiceInput = z.infer<typeof updateServiceSchema>;
