import { Router } from "express";

import {
    getAllServices,
    getService,
    addService,
    editService,
    removeService
} from "../../controllers/service/service.controller";

import { authenticate, optionalAuthenticate } from "../../middleware/auth.middleware";
import { requireRole } from "../../middleware/role.middleware";
import { validate } from "../../middleware/validate.middleware";
import { adminWriteLimiter } from "../../middleware/adminRateLimit.middleware";
import { createServiceSchema, updateServiceSchema } from "../../validation/service.validation";


const router = Router();


// Public
router.get(
    "/",
    optionalAuthenticate,
    getAllServices
);


router.get(
    "/:id",
    optionalAuthenticate,
    getService
);


// Admin only

router.post(
    "/",
    authenticate,
    requireRole("SUPER_ADMIN"),
    adminWriteLimiter,
    validate(createServiceSchema),
    addService
);


router.put(
    "/:id",
    authenticate,
    requireRole("SUPER_ADMIN"),
    adminWriteLimiter,
    validate(updateServiceSchema),
    editService
);


router.delete(
    "/:id",
    authenticate,
    requireRole("SUPER_ADMIN"),
    adminWriteLimiter,
    removeService
);



export default router;
