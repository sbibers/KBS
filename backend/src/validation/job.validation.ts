import { z } from "zod";
import { JobStatus } from "@prisma/client";

export const createJobSchema = z.object({
    titleEn: z.string().min(1),
    titleAr: z.string().min(1),
    descriptionEn: z.string().min(1),
    descriptionAr: z.string().min(1),
    location: z.string().min(1).optional(),
    employmentType: z.string().min(1).optional(),
    displayOrder: z.number().int().min(0).optional(),
    status: z.nativeEnum(JobStatus).optional()
});

export const updateJobSchema = createJobSchema.partial();

export type CreateJobInput = z.infer<typeof createJobSchema>;
export type UpdateJobInput = z.infer<typeof updateJobSchema>;
