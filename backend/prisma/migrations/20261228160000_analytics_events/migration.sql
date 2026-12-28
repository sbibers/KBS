-- Anonymous page views and events for hosts without Umami
-- (ANALYTICS_STORAGE=database). No IP address or user agent is stored.
CREATE TABLE "AnalyticsEvent" (
    "id" BIGSERIAL NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "visitorId" CHAR(32) NOT NULL,
    "visitId" UUID NOT NULL,
    "name" VARCHAR(50),
    "path" VARCHAR(300) NOT NULL,
    "referrer" VARCHAR(255),
    "country" CHAR(2),
    "device" VARCHAR(10) NOT NULL,
    "browser" VARCHAR(20) NOT NULL,

    CONSTRAINT "AnalyticsEvent_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "AnalyticsEvent_createdAt_idx" ON "AnalyticsEvent"("createdAt");
CREATE INDEX "AnalyticsEvent_visitorId_createdAt_idx" ON "AnalyticsEvent"("visitorId", "createdAt");
