import { z } from "zod";
import { SLUG_PATTERN, isNumericSegment } from "../utils/slug";

// An empty string or null means "generate the slug from the English title".
const slugSchema = z
    .union([
        z
            .string()
            .trim()
            .toLowerCase()
            .max(120, "Slug must be at most 120 characters")
            .refine((value) => value === "" || SLUG_PATTERN.test(value), {
                message: "Slug may only contain lowercase letters, numbers, and single hyphens"
            })
            .refine((value) => !isNumericSegment(value), {
                message: "Slug must contain at least one letter"
            }),
        z.null()
    ])
    .optional()
    .transform((value) => (value === "" ? null : value));

export const createServiceSchema = z.object({
    slug: slugSchema,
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
