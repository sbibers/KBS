import { Router } from "express";
import { createAdmin, login } from "../../controllers/auth/auth.controller";
import { authenticate } from "../../middleware/auth.middleware";
import { requireRole } from "../../middleware/role.middleware";
import { validate } from "../../middleware/validate.middleware";
import { loginLimiter } from "../../middleware/rateLimit.middleware";
import { createAdminSchema, loginSchema } from "../../validation/auth.validation";


const router = Router();


router.post(
    "/create-admin",
    authenticate,
    requireRole("SUPER_ADMIN"),
    validate(createAdminSchema),
    createAdmin
);


router.post(
    "/login",
    loginLimiter,
    validate(loginSchema),
    login
);


export default router;
