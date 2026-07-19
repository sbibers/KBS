import { z } from "zod";

export const createStatisticsSchema = z.object({
    titleEn: z.string().min(1),
    titleAr: z.string().min(1),
    value: z.string().min(1),
    icon: z.string().min(1).optional(),
    status: z.boolean().optional()
});

export const updateStatisticsSchema = createStatisticsSchema.partial();

export type CreateStatisticsInput = z.infer<typeof createStatisticsSchema>;
export type UpdateStatisticsInput = z.infer<typeof updateStatisticsSchema>;
