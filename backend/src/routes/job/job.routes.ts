import { Router } from "express";

import {
    getAllJobs,
    getJob,
    addJob,
    editJob,
    removeJob
} from "../../controllers/job/job.controller";

import { authenticate, optionalAuthenticate } from "../../middleware/auth.middleware";
import { requireRole } from "../../middleware/role.middleware";
import { validate } from "../../middleware/validate.middleware";
import { adminWriteLimiter } from "../../middleware/adminRateLimit.middleware";
import { createJobSchema, updateJobSchema } from "../../validation/job.validation";


const router = Router();


// Public
router.get(
    "/",
    optionalAuthenticate,
    getAllJobs
);


router.get(
    "/:id",
    optionalAuthenticate,
    getJob
);


// Admin only
router.post(
    "/",
    authenticate,
    requireRole("SUPER_ADMIN"),
    adminWriteLimiter,
    validate(createJobSchema),
    addJob
);


router.put(
    "/:id",
    authenticate,
    requireRole("SUPER_ADMIN"),
    adminWriteLimiter,
    validate(updateJobSchema),
    editJob
);


router.delete(
    "/:id",
    authenticate,
    requireRole("SUPER_ADMIN"),
    adminWriteLimiter,
    removeJob
);


export default router;
