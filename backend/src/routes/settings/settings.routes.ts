import { Router } from "express";

import {
    getSiteSettings,
    updateSiteSettings
} from "../../controllers/settings/settings.controller";

import { authenticate } from "../../middleware/auth.middleware";
import { requireRole } from "../../middleware/role.middleware";
import { validate } from "../../middleware/validate.middleware";
import { adminWriteLimiter } from "../../middleware/adminRateLimit.middleware";
import { updateSettingsSchema } from "../../validation/settings.validation";


const router = Router();


// Public
router.get(
    "/",
    getSiteSettings
);


// Admin only
router.put(
    "/",
    authenticate,
    requireRole("SUPER_ADMIN"),
    adminWriteLimiter,
    validate(updateSettingsSchema),
    updateSiteSettings
);


export default router;
