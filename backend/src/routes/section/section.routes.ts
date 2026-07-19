import { Router } from "express";

import {
    getAllSections,
    getSection,
    addSection,
    editSection,
    removeSection
} from "../../controllers/section/section.controller";

import { authenticate, optionalAuthenticate } from "../../middleware/auth.middleware";
import { requireRole } from "../../middleware/role.middleware";
import { validate } from "../../middleware/validate.middleware";
import { adminWriteLimiter } from "../../middleware/adminRateLimit.middleware";
import { createSectionSchema, updateSectionSchema } from "../../validation/section.validation";


const router = Router();


// Public
router.get(
    "/",
    optionalAuthenticate,
    getAllSections
);


router.get(
    "/:id",
    optionalAuthenticate,
    getSection
);


// Admin only
router.post(
    "/",
    authenticate,
    requireRole("SUPER_ADMIN"),
    adminWriteLimiter,
    validate(createSectionSchema),
    addSection
);


router.put(
    "/:id",
    authenticate,
    requireRole("SUPER_ADMIN"),
    adminWriteLimiter,
    validate(updateSectionSchema),
    editSection
);


router.delete(
    "/:id",
    authenticate,
    requireRole("SUPER_ADMIN"),
    adminWriteLimiter,
    removeSection
);


export default router;
