import { Router } from "express";
import {
    addPricingContent,
    addPricingPackage,
    editPricingContent,
    editPricingGroup,
    editPricingMarket,
    editPricingPackage,
    getPublicLocation,
    listAdminPricing,
    listPublicPricing,
    listPublicPricingMarkets,
    removePricingContent,
    removePricingPackage
} from "../../controllers/pricing/pricing.controller";
import { authenticate } from "../../middleware/auth.middleware";
import { requireRole } from "../../middleware/role.middleware";
import { adminWriteLimiter } from "../../middleware/adminRateLimit.middleware";
import { validate, validateQuery } from "../../middleware/validate.middleware";
import {
    createPricingContentSchema,
    createPricingPackageSchema,
    emptyPricingQuerySchema,
    updatePricingContentSchema,
    updatePricingGroupSchema,
    updatePricingMarketSchema,
    updatePricingPackageSchema
} from "../../validation/pricing.validation";

const router = Router();

router.get("/markets", listPublicPricingMarkets);
router.get("/location", getPublicLocation);
router.get("/", validateQuery(emptyPricingQuerySchema), listPublicPricing);

router.use("/admin", authenticate, requireRole("SUPER_ADMIN"));
router.get("/admin/config", listAdminPricing);
router.post("/admin/packages", adminWriteLimiter, validate(createPricingPackageSchema), addPricingPackage);
router.put("/admin/packages/:id", adminWriteLimiter, validate(updatePricingPackageSchema), editPricingPackage);
router.delete("/admin/packages/:id", adminWriteLimiter, removePricingPackage);
router.put("/admin/markets/:id", adminWriteLimiter, validate(updatePricingMarketSchema), editPricingMarket);
router.put("/admin/groups/:id", adminWriteLimiter, validate(updatePricingGroupSchema), editPricingGroup);
router.post("/admin/markets/:marketId/content", adminWriteLimiter, validate(createPricingContentSchema), addPricingContent);
router.put("/admin/content/:id", adminWriteLimiter, validate(updatePricingContentSchema), editPricingContent);
router.delete("/admin/content/:id", adminWriteLimiter, removePricingContent);

export default router;
