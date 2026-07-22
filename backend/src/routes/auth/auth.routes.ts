import { Router } from "express";
import { createAdmin, login, changePassword } from "../../controllers/auth/auth.controller";
import { authenticate } from "../../middleware/auth.middleware";
import { requireRole } from "../../middleware/role.middleware";
import { validate } from "../../middleware/validate.middleware";
import { loginLimiter } from "../../middleware/rateLimit.middleware";
import { changePasswordLimiter } from "../../middleware/adminRateLimit.middleware";
import { createAdminSchema, loginSchema, changePasswordSchema } from "../../validation/auth.validation";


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


// Self-service: any authenticated admin may change their own password.
router.put(
    "/change-password",
    authenticate,
    changePasswordLimiter,
    validate(changePasswordSchema),
    changePassword
);


export default router;
