import { Router } from "express";
import { getAllPageHeroes, editPageHero } from "../../controllers/pageHero/pageHero.controller";
import { authenticate } from "../../middleware/auth.middleware";
import { requireRole } from "../../middleware/role.middleware";
import { validate } from "../../middleware/validate.middleware";
import { adminWriteLimiter } from "../../middleware/adminRateLimit.middleware";
import { updatePageHeroSchema } from "../../validation/pageHero.validation";

const router = Router();

router.get("/", getAllPageHeroes);

router.put(
    "/:page",
    authenticate,
    requireRole("SUPER_ADMIN"),
    adminWriteLimiter,
    validate(updatePageHeroSchema),
    editPageHero
);

export default router;
