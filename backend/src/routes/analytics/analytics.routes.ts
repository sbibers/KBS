import { Router } from "express";
import { authenticate } from "../../middleware/auth.middleware";
import { requireRole } from "../../middleware/role.middleware";
import { validateAnalyticsDateRange, validateEmptyQuery } from "../../middleware/validate.middleware";
import {
    analyticsDateRangeQuerySchema,
    analyticsEmptyQuerySchema
} from "../../validation/analytics.validation";
import {
    getBrowsers,
    getCountries,
    getDevices,
    getEvents,
    getHealth,
    getOverview,
    getPages,
    getRealtime,
    getSources
} from "../../controllers/analytics/analytics.controller";

const router = Router();

router.use(authenticate);
router.use(requireRole("SUPER_ADMIN"));
router.get("/overview", validateAnalyticsDateRange(analyticsDateRangeQuerySchema), getOverview);
router.get("/pages", validateAnalyticsDateRange(analyticsDateRangeQuerySchema), getPages);
router.get("/sources", validateAnalyticsDateRange(analyticsDateRangeQuerySchema), getSources);
router.get("/countries", validateAnalyticsDateRange(analyticsDateRangeQuerySchema), getCountries);
router.get("/devices", validateAnalyticsDateRange(analyticsDateRangeQuerySchema), getDevices);
router.get("/browsers", validateAnalyticsDateRange(analyticsDateRangeQuerySchema), getBrowsers);
router.get("/events", validateAnalyticsDateRange(analyticsDateRangeQuerySchema), getEvents);
router.get("/realtime", validateEmptyQuery(analyticsEmptyQuerySchema), getRealtime);
router.get("/health", validateEmptyQuery(analyticsEmptyQuerySchema), getHealth);

export default router;
