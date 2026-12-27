import { Router } from "express";

import {
    downloadTrainingCv,
    editTrainingApplicationStatus,
    listTrainingApplications,
    removeTrainingApplication,
    requireTrainingOpen,
    submitTrainingApplication
} from "../../controllers/training/training.controller";

import { authenticate } from "../../middleware/auth.middleware";
import { requireRole } from "../../middleware/role.middleware";
import { validate } from "../../middleware/validate.middleware";
import { publicWriteLimiter } from "../../middleware/rateLimit.middleware";
import { adminWriteLimiter } from "../../middleware/adminRateLimit.middleware";
import { uploadCv } from "../../middleware/cvUpload.middleware";
import { updateTrainingApplicationStatusSchema } from "../../validation/training.validation";


const router = Router();


// Public: multipart/form-data with a single PDF field named "cv".
router.post(
    "/",
    publicWriteLimiter,
    requireTrainingOpen,
    uploadCv,
    submitTrainingApplication
);


// Admin only
router.get(
    "/",
    authenticate,
    requireRole("SUPER_ADMIN"),
    listTrainingApplications
);


router.get(
    "/:id/cv",
    authenticate,
    requireRole("SUPER_ADMIN"),
    downloadTrainingCv
);


router.put(
    "/:id/status",
    authenticate,
    requireRole("SUPER_ADMIN"),
    adminWriteLimiter,
    validate(updateTrainingApplicationStatusSchema),
    editTrainingApplicationStatus
);


router.delete(
    "/:id",
    authenticate,
    requireRole("SUPER_ADMIN"),
    adminWriteLimiter,
    removeTrainingApplication
);


export default router;
