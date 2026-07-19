import { Router } from "express";

import {
    submitContactMessage,
    getAllMessages,
    getMessage,
    editMessageStatus,
    removeMessage
} from "../../controllers/message/message.controller";

import { authenticate } from "../../middleware/auth.middleware";
import { requireRole } from "../../middleware/role.middleware";
import { validate } from "../../middleware/validate.middleware";
import { publicWriteLimiter } from "../../middleware/rateLimit.middleware";
import { adminWriteLimiter } from "../../middleware/adminRateLimit.middleware";

import {
    createMessageSchema,
    updateMessageStatusSchema
} from "../../validation/message.validation";


const router = Router();


// Public
router.post(
    "/",
    publicWriteLimiter,
    validate(createMessageSchema),
    submitContactMessage
);


// Admin only
router.get(
    "/",
    authenticate,
    requireRole("SUPER_ADMIN"),
    getAllMessages
);


router.get(
    "/:id",
    authenticate,
    requireRole("SUPER_ADMIN"),
    getMessage
);


router.put(
    "/:id/status",
    authenticate,
    requireRole("SUPER_ADMIN"),
    adminWriteLimiter,
    validate(updateMessageStatusSchema),
    editMessageStatus
);


router.delete(
    "/:id",
    authenticate,
    requireRole("SUPER_ADMIN"),
    adminWriteLimiter,
    removeMessage
);


export default router;
