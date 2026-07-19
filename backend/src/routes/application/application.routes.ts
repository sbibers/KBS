import { Router } from "express";

import {
    submitApplication,
    getAllApplications,
    getApplication,
    editApplicationStatus,
    removeApplication
} from "../../controllers/application/application.controller";

import { authenticate } from "../../middleware/auth.middleware";
import { requireRole } from "../../middleware/role.middleware";
import { validate } from "../../middleware/validate.middleware";
import { publicWriteLimiter } from "../../middleware/rateLimit.middleware";
import { adminWriteLimiter } from "../../middleware/adminRateLimit.middleware";

import {
    createApplicationSchema,
    updateApplicationStatusSchema
} from "../../validation/application.validation";


const router = Router();


// Public
router.post(
    "/",
    publicWriteLimiter,
    validate(createApplicationSchema),
    submitApplication
);


// Admin only
router.get(
    "/",
    authenticate,
    requireRole("SUPER_ADMIN"),
    getAllApplications
);


router.get(
    "/:id",
    authenticate,
    requireRole("SUPER_ADMIN"),
    getApplication
);


router.put(
    "/:id/status",
    authenticate,
    requireRole("SUPER_ADMIN"),
    adminWriteLimiter,
    validate(updateApplicationStatusSchema),
    editApplicationStatus
);


router.delete(
    "/:id",
    authenticate,
    requireRole("SUPER_ADMIN"),
    adminWriteLimiter,
    removeApplication
);


export default router;
