import { Router } from "express";

import {
    getAllProjectCategories,
    addProjectCategory,
    editProjectCategory,
    removeProjectCategory,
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
    createProjectCategorySchema,
    updateProjectCategorySchema,
    createProjectSchema,
    updateProjectSchema
} from "../../validation/project.validation";


// ======================
// Project Categories Router -> mounted at /api/project-categories
// ======================

export const projectCategoryRouter = Router();


// Public
projectCategoryRouter.get(
    "/",
    getAllProjectCategories
);


// Admin only
projectCategoryRouter.post(
    "/",
    authenticate,
    requireRole("SUPER_ADMIN"),
    adminWriteLimiter,
    validate(createProjectCategorySchema),
    addProjectCategory
);


projectCategoryRouter.put(
    "/:id",
    authenticate,
    requireRole("SUPER_ADMIN"),
    adminWriteLimiter,
    validate(updateProjectCategorySchema),
    editProjectCategory
);


projectCategoryRouter.delete(
    "/:id",
    authenticate,
    requireRole("SUPER_ADMIN"),
    adminWriteLimiter,
    removeProjectCategory
);



// ======================
// Projects Router -> mounted at /api/projects
// ======================

export const projectRouter = Router();


// Public
projectRouter.get(
    "/",
    optionalAuthenticate,
    getAllProjects
);


projectRouter.get(
    "/:id",
    optionalAuthenticate,
    getProject
);


// Admin only
projectRouter.post(
    "/",
    authenticate,
    requireRole("SUPER_ADMIN"),
    adminWriteLimiter,
    validate(createProjectSchema),
    addProject
);


projectRouter.put(
    "/:id",
    authenticate,
    requireRole("SUPER_ADMIN"),
    adminWriteLimiter,
    validate(updateProjectSchema),
    editProject
);


projectRouter.delete(
    "/:id",
    authenticate,
    requireRole("SUPER_ADMIN"),
    adminWriteLimiter,
    removeProject
);
