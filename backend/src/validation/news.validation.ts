import { z } from "zod";
import { NewsStatus } from "@prisma/client";

export const createNewsSchema = z.object({
    titleEn: z.string().min(1),
    titleAr: z.string().min(1),
    contentEn: z.string().min(1),
    contentAr: z.string().min(1),
    imageId: z.number().int().positive().nullable().optional(),
    displayOrder: z.number().int().min(0).optional(),
    status: z.nativeEnum(NewsStatus).optional()
});

export const updateNewsSchema = createNewsSchema.partial();

export type CreateNewsInput = z.infer<typeof createNewsSchema>;
export type UpdateNewsInput = z.infer<typeof updateNewsSchema>;
