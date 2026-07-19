import { Router } from "express";

import {
    getAllNews,
    getNewsItem,
    addNews,
    editNews,
    removeNews
} from "../../controllers/news/news.controller";

import { authenticate, optionalAuthenticate } from "../../middleware/auth.middleware";
import { requireRole } from "../../middleware/role.middleware";
import { validate } from "../../middleware/validate.middleware";
import { adminWriteLimiter } from "../../middleware/adminRateLimit.middleware";
import { createNewsSchema, updateNewsSchema } from "../../validation/news.validation";


const router = Router();


// Public
router.get(
    "/",
    optionalAuthenticate,
    getAllNews
);


router.get(
    "/:id",
    optionalAuthenticate,
    getNewsItem
);


// Admin only
router.post(
    "/",
    authenticate,
    requireRole("SUPER_ADMIN"),
    adminWriteLimiter,
    validate(createNewsSchema),
    addNews
);


router.put(
    "/:id",
    authenticate,
    requireRole("SUPER_ADMIN"),
    adminWriteLimiter,
    validate(updateNewsSchema),
    editNews
);


router.delete(
    "/:id",
    authenticate,
    requireRole("SUPER_ADMIN"),
    adminWriteLimiter,
    removeNews
);


export default router;
