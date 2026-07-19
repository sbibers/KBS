import { Router } from "express";

import {
    getAllAuditLogs,
    getAuditLog
} from "../../controllers/auditLog/auditLog.controller";

import { authenticate } from "../../middleware/auth.middleware";
import { requireRole } from "../../middleware/role.middleware";
import { validateQuery } from "../../middleware/validate.middleware";
import { auditLogQuerySchema } from "../../validation/auditLog.validation";


const router = Router();


// Admin only — audit logs are system-generated, no create/update/delete endpoints
router.get(
    "/",
    authenticate,
    requireRole("SUPER_ADMIN"),
    validateQuery(auditLogQuerySchema),
    getAllAuditLogs
);


router.get(
    "/:id",
    authenticate,
    requireRole("SUPER_ADMIN"),
    getAuditLog
);


export default router;
