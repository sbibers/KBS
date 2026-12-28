/// <reference path="./types/express.d.ts" />

import { env } from "./config/env";

import path from "path";
import express from "express";
import cors from "cors";
import helmet from "helmet";

import authRoutes from "./routes/auth/auth.routes";
import serviceRoutes from "./routes/service/service.routes";
import projectRoutes from "./routes/project/project.routes";
import newsRoutes from "./routes/news/news.routes";
import jobRoutes from "./routes/job/job.routes";
import applicationRoutes from "./routes/application/application.routes";
import imageRoutes from "./routes/image/image.routes";
import sectionRoutes from "./routes/section/section.routes";
import settingsRoutes from "./routes/settings/settings.routes";
import messageRoutes from "./routes/message/message.routes";
import statisticsRoutes from "./routes/statistics/statistics.routes";
import auditLogRoutes from "./routes/auditLog/auditLog.routes";
import analyticsRoutes from "./routes/analytics/analytics.routes";
import collectRoutes from "./routes/analytics/collect.routes";
import aboutRoutes from "./routes/about/about.routes";
import pageHeroRoutes from "./routes/pageHero/pageHero.routes";
import assessmentRoutes from "./routes/assessment/assessment.routes";
import pricingRoutes from "./routes/pricing/pricing.routes";
import trainingRoutes from "./routes/training/training.routes";
import { notFoundHandler, errorHandler } from "./middleware/error.middleware";
import { UPLOAD_DIR } from "./middleware/upload.middleware";
import { restoreStoredFile } from "./services/storedFile.service";


const app = express();

// Trust the first proxy hop (nginx) so that express-rate-limit and any other
// IP-based logic reads the real client IP from X-Forwarded-For rather than
// nginx's internal container address.  The TRUST_PROXY env var lets the
// docker-compose production overlay enable this without touching source code
// (defaults to 1 = trust one hop, which is correct behind a single nginx).
const trustProxyHops = Number(process.env.TRUST_PROXY ?? 0);
if (trustProxyHops > 0) {
    app.set("trust proxy", trustProxyHops);
}


// Middlewares
app.use(helmet({
    // Uploaded images may be loaded from a different origin during local dev
    // (e.g. Vite on :5173, API on :5000). Same-origin in production via nginx.
    crossOriginResourcePolicy: { policy: "cross-origin" },
    // JSON API only; default CSP adds no value and can interfere with proxies.
    contentSecurityPolicy: false
}));
app.use(cors({
    origin: env.FRONTEND_URL,
    credentials: true
}));
app.use(express.json());
// Only the media library is public. Private files (training CVs) live under
// uploads/private and are served exclusively by authenticated admin routes.
app.use("/uploads/images", async (req, res, next) => {
    // Refill the local cache on hosts that keep uploads in the database.
    const filename = req.path.slice(1);
    if (/^[\w-]+\.\w+$/.test(filename)) {
        await restoreStoredFile("images", path.join(UPLOAD_DIR, filename));
    }
    next();
});
app.use("/uploads/images", express.static(path.join(process.cwd(), "uploads", "images"), {
    dotfiles: "deny"
}));


// ======================
// Public Routes
// ======================

// Health check
app.get(
    "/api/health",
    (req, res) => {
        res.json({
            status: "ok",
            service: "kbs-backend",
            timestamp: new Date().toISOString()
        });
    }
);


// Authentication
app.use(
    "/api/auth",
    authRoutes
);


// Services (Website Content)
app.use(
    "/api/services",
    serviceRoutes
);


// Projects (Website Content)
app.use(
    "/api/projects",
    projectRoutes
);


// News (Website Content)
app.use(
    "/api/news",
    newsRoutes
);


// Jobs (Careers)
app.use(
    "/api/jobs",
    jobRoutes
);


// Applications (Careers)
app.use(
    "/api/applications",
    applicationRoutes
);


// Images (Media Library)
app.use(
    "/api/images",
    imageRoutes
);


// Page hero media (public read, admin-managed)
app.use(
    "/api/heroes",
    pageHeroRoutes
);


// Sections (Website Content)
app.use(
    "/api/sections",
    sectionRoutes
);


// Settings (Singleton)
app.use(
    "/api/settings",
    settingsRoutes
);


// Messages (Contact Form)
app.use(
    "/api/messages",
    messageRoutes
);


// Statistics (Website Content)
app.use(
    "/api/statistics",
    statisticsRoutes
);


// About Us (Website Content)
app.use(
    "/api/about",
    aboutRoutes
);


// Audit Logs (System Generated)
app.use(
    "/api/audit-logs",
    auditLogRoutes
);


// Self-hosted analytics reports (authenticated administrators only)
app.use(
    "/api/admin/analytics",
    analyticsRoutes
);

// Anonymous visitor events (used when ANALYTICS_STORAGE=database)
app.use(
    "/api/visits",
    collectRoutes
);

// Configurable Price & Business Assessment (public flow + protected admin CRUD)
app.use(
    "/api/assessments",
    assessmentRoutes
);

// CMS-managed country-specific packages and pricing
app.use(
    "/api/packages",
    pricingRoutes
);

// Accounting training applications (public submit with CV, admin review)
app.use(
    "/api/training-applications",
    trainingRoutes
);


// ======================
// Health Check
// ======================

app.get(
    "/",
    (req, res) => {

        res.json({
            message: "KBS API is running"
        });

    }
);


// ======================
// 404 + Global Error Handling
// ======================

app.use(notFoundHandler);
app.use(errorHandler);


export default app;
