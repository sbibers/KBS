import { Router } from "express";

import {
    getAllStatistics,
    getStatistic,
    addStatistics,
    editStatistics,
    removeStatistics
} from "../../controllers/statistics/statistics.controller";

import { authenticate, optionalAuthenticate } from "../../middleware/auth.middleware";
import { requireRole } from "../../middleware/role.middleware";
import { validate } from "../../middleware/validate.middleware";
import { adminWriteLimiter } from "../../middleware/adminRateLimit.middleware";

import {
    createStatisticsSchema,
    updateStatisticsSchema
} from "../../validation/statistics.validation";


const router = Router();


// Public
router.get(
    "/",
    optionalAuthenticate,
    getAllStatistics
);


router.get(
    "/:id",
    optionalAuthenticate,
    getStatistic
);


// Admin only
router.post(
    "/",
    authenticate,
    requireRole("SUPER_ADMIN"),
    adminWriteLimiter,
    validate(createStatisticsSchema),
    addStatistics
);


router.put(
    "/:id",
    authenticate,
    requireRole("SUPER_ADMIN"),
    adminWriteLimiter,
    validate(updateStatisticsSchema),
    editStatistics
);


router.delete(
    "/:id",
    authenticate,
    requireRole("SUPER_ADMIN"),
    adminWriteLimiter,
    removeStatistics
);


export default router;
