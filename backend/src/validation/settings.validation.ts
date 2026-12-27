import { z } from "zod";

export const createSettingsSchema = z.object({
    companyNameEn: z.string().min(1),
    companyNameAr: z.string().min(1),
    logoId: z.number().int().positive().nullable().optional(),
    email: z.string().email().optional(),
    phone: z.string().min(1).optional(),
    whatsapp: z.string().min(1).optional(),
    addressEn: z.string().min(1).optional(),
    addressAr: z.string().min(1).optional(),
    linkedin: z.string().url().optional(),
    facebook: z.string().url().optional(),
    instagram: z.string().url().optional(),
    trainingApplicationsOpen: z.boolean().optional()
});

export const updateSettingsSchema = createSettingsSchema.partial();

export type CreateSettingsInput = z.infer<typeof createSettingsSchema>;
export type UpdateSettingsInput = z.infer<typeof updateSettingsSchema>;
