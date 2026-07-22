import { Router } from "express";

import {
    getAllProjects,
    getProject,
    addProject,
    editProject,
    removeProject
} from "../../controllers/project/project.controller";

import { authenticate, optionalAuthenticate } from "../../middleware/auth.middleware";
import { requireRole } from "../../middleware/role.middleware";
import { validate } from "../../middleware/validate.middleware";
import { adminWriteLimiter } from "../../middleware/adminRateLimit.middleware";

import {
    createProjectSchema,
    updateProjectSchema
} from "../../validation/project.validation";


const router = Router();


// Public
router.get(
    "/",
    optionalAuthenticate,
    getAllProjects
);


router.get(
    "/:id",
    optionalAuthenticate,
    getProject
);


// Admin only
router.post(
    "/",
    authenticate,
    requireRole("SUPER_ADMIN"),
    adminWriteLimiter,
    validate(createProjectSchema),
    addProject
);


router.put(
    "/:id",
    authenticate,
    requireRole("SUPER_ADMIN"),
    adminWriteLimiter,
    validate(updateProjectSchema),
    editProject
);


router.delete(
    "/:id",
    authenticate,
    requireRole("SUPER_ADMIN"),
    adminWriteLimiter,
    removeProject
);


export default router;
