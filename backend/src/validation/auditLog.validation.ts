import { z } from "zod";

const auditDateSchema = z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Date must use YYYY-MM-DD format")
    .refine((value) => {
        const [year, month, day] = value.split("-").map(Number);
        const parsed = new Date(Date.UTC(year, month - 1, day));
        return parsed.getUTCFullYear() === year
            && parsed.getUTCMonth() === month - 1
            && parsed.getUTCDate() === day;
    }, "Date must be a valid calendar day");

export const auditLogQuerySchema = z.object({
    page: z.coerce.number().int().positive().default(1),
    limit: z.coerce.number().int().positive().max(100).default(20),
    date: auditDateSchema.optional(),
    timezoneOffset: z.coerce.number().int().min(-840).max(840).default(0)
});

export type AuditLogQuery = z.infer<typeof auditLogQuerySchema>;
