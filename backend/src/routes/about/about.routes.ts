import { Router } from "express";
import {
    addEmployee,
    editAbout,
    editEmployee,
    getAbout,
    getAllEmployees,
    getEmployee,
    removeEmployee
} from "../../controllers/about/about.controller";
import { authenticate, optionalAuthenticate } from "../../middleware/auth.middleware";
import { requireRole } from "../../middleware/role.middleware";
import { validate } from "../../middleware/validate.middleware";
import { adminWriteLimiter } from "../../middleware/adminRateLimit.middleware";
import {
    createEmployeeSchema,
    updateAboutPageSchema,
    updateEmployeeSchema
} from "../../validation/about.validation";

const router = Router();

router.get("/", optionalAuthenticate, getAbout);
router.get("/employees", optionalAuthenticate, getAllEmployees);
router.get("/employees/:id", optionalAuthenticate, getEmployee);

router.put(
    "/",
    authenticate,
    requireRole("SUPER_ADMIN"),
    adminWriteLimiter,
    validate(updateAboutPageSchema),
    editAbout
);

router.post(
    "/employees",
    authenticate,
    requireRole("SUPER_ADMIN"),
    adminWriteLimiter,
    validate(createEmployeeSchema),
    addEmployee
);

router.put(
    "/employees/:id",
    authenticate,
    requireRole("SUPER_ADMIN"),
    adminWriteLimiter,
    validate(updateEmployeeSchema),
    editEmployee
);

router.delete(
    "/employees/:id",
    authenticate,
    requireRole("SUPER_ADMIN"),
    adminWriteLimiter,
    removeEmployee
);

export default router;
