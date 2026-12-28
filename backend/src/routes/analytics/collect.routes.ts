import { Router } from "express";
import rateLimit from "express-rate-limit";
import { z } from "zod";
import { databaseAnalyticsEnabled, recordEvent } from "../../services/databaseAnalytics.service";

// The part of the browser tracker's payload that is used; the rest is ignored.
const collectSchema = z.object({
    payload: z.object({
        url: z.string().min(1).max(2000),
        name: z.string().regex(/^[\w-]{1,50}$/).optional(),
        referrer: z.string().max(2000).optional()
    })
});

const collectLimiter = rateLimit({
    windowMs: 60_000,
    max: 60,
    standardHeaders: true,
    legacyHeaders: false,
    message: { message: "Too many requests" }
});

const router = Router();

// Public: anonymous page views and events. Always answers 204, so a problem
// with analytics is never visible to visitors.
router.post("/api/send", collectLimiter, async (req, res) => {
    const parsed = collectSchema.safeParse(req.body);
    if (databaseAnalyticsEnabled() && parsed.success) {
        try {
            await recordEvent({
                ...parsed.data.payload,
                ip: req.ip ?? "",
                userAgent: req.get("user-agent") ?? "",
                host: req.hostname ?? "",
                country: req.get("CF-IPCountry")
            });
        } catch (error) {
            console.error("[analytics] event was not saved:", (error as Error).message);
        }
    }
    res.status(204).end();
});

export default router;
