import { Router } from "express";

import {
    uploadImageHandler,
    getAllImages,
    getImage,
    removeImage
} from "../../controllers/image/image.controller";

import { authenticate } from "../../middleware/auth.middleware";
import { requireRole } from "../../middleware/role.middleware";
import { uploadImage } from "../../middleware/upload.middleware";
import { adminWriteLimiter } from "../../middleware/adminRateLimit.middleware";


const router = Router();


router.post(
    "/",
    authenticate,
    requireRole("SUPER_ADMIN"),
    adminWriteLimiter,
    uploadImage,
    uploadImageHandler
);


router.get(
    "/",
    authenticate,
    requireRole("SUPER_ADMIN"),
    getAllImages
);


router.get(
    "/:id",
    authenticate,
    requireRole("SUPER_ADMIN"),
    getImage
);


router.delete(
    "/:id",
    authenticate,
    requireRole("SUPER_ADMIN"),
    adminWriteLimiter,
    removeImage
);


export default router;
