import { Router } from "express";
import { authenticate } from "../../middleware/auth.middleware";
import {
    getCountries,
    getDevices,
    getOverview,
    getPages,
    getRealtime,
    getSources
} from "../../controllers/analytics/analytics.controller";

const router = Router();

router.use(authenticate);
router.get("/overview", getOverview);
router.get("/pages", getPages);
router.get("/sources", getSources);
router.get("/countries", getCountries);
router.get("/devices", getDevices);
router.get("/realtime", getRealtime);

export default router;
