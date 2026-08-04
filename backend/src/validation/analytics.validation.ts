import { z } from "zod";

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Dates must use YYYY-MM-DD").refine(
    (value) => {
        const date = new Date(`${value}T00:00:00Z`);
        return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
    },
    "Date is not valid"
);

export const analyticsDateRangeQuerySchema = z
    .object({
        startDate: isoDate.optional(),
        endDate: isoDate.optional()
    })
    .strict()
    .superRefine(({ startDate, endDate }, context) => {
        if (Boolean(startDate) !== Boolean(endDate)) {
            context.addIssue({
                code: "custom",
                message: "startDate and endDate must be provided together"
            });
            return;
        }

        if (!startDate || !endDate) return;
        if (startDate < "2015-08-14" || endDate > "2999-12-31") {
            context.addIssue({
                code: "custom",
                message: "Dates must be between 2015-08-14 and 2999-12-31"
            });
            return;
        }
        if (startDate > endDate) {
            context.addIssue({ code: "custom", message: "startDate must not be after endDate" });
            return;
        }

        const start = new Date(`${startDate}T00:00:00Z`).getTime();
        const end = new Date(`${endDate}T00:00:00Z`).getTime();
        const days = Math.floor((end - start) / 86_400_000) + 1;
        if (days > 366) {
            context.addIssue({ code: "custom", message: "Date range cannot exceed 366 days" });
        }
    })
    .transform(({ startDate, endDate }) => ({
        startDate: startDate ?? "29daysAgo",
        endDate: endDate ?? "today"
    }));

export type AnalyticsDateRange = z.infer<typeof analyticsDateRangeQuerySchema>;

export const analyticsEmptyQuerySchema = z.object({}).strict();
