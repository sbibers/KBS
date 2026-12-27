-- =============================================================================
-- 1. Human-readable service URLs (/services/<slug>)
-- =============================================================================
ALTER TABLE "Service" ADD COLUMN "slug" VARCHAR(120);

-- Official services receive fixed, curated slugs.
UPDATE "Service" SET "slug" = CASE "id"
    WHEN 1001 THEN 'accounting-outsourcing'
    WHEN 1009 THEN 'catch-up-bookkeeping'
    WHEN 1002 THEN 'tax-advisory'
    WHEN 1003 THEN 'virtual-cfo'
    WHEN 1004 THEN 'payroll-management'
    WHEN 1005 THEN 'financial-systems'
    WHEN 1006 THEN 'business-advisory'
    WHEN 1007 THEN 'financial-dashboards-reporting'
    WHEN 1008 THEN 'ai-finance-solutions'
END
WHERE "id" IN (1001, 1002, 1003, 1004, 1005, 1006, 1007, 1008, 1009);

-- Every other service gets a slug derived from its English title.
UPDATE "Service"
SET "slug" = NULLIF(
    trim(BOTH '-' FROM left(regexp_replace(lower("titleEn"), '[^a-z0-9]+', '-', 'g'), 100)),
    ''
)
WHERE "slug" IS NULL;

-- Resolve empty, purely numeric, or colliding slugs deterministically. Official
-- slugs always win; otherwise the lowest id keeps the plain slug.
UPDATE "Service" s
SET "slug" = COALESCE(s."slug" || '-', 'service-') || s."id"
WHERE s."id" NOT IN (1001, 1002, 1003, 1004, 1005, 1006, 1007, 1008, 1009)
  AND (
    s."slug" IS NULL
    OR s."slug" ~ '^[0-9]+$'
    OR EXISTS (
        SELECT 1 FROM "Service" o
        WHERE o."slug" = s."slug"
          AND o."id" <> s."id"
          AND (o."id" IN (1001, 1002, 1003, 1004, 1005, 1006, 1007, 1008, 1009) OR o."id" < s."id")
    )
  );

CREATE UNIQUE INDEX "Service_slug_key" ON "Service"("slug");

-- =============================================================================
-- 2. Training applications and the open/closed switch
-- =============================================================================
ALTER TABLE "Settings" ADD COLUMN "trainingApplicationsOpen" BOOLEAN NOT NULL DEFAULT true;

CREATE TABLE "TrainingApplication" (
    "id" SERIAL NOT NULL,
    "fullName" VARCHAR(150) NOT NULL,
    "phone" VARCHAR(50) NOT NULL,
    "email" VARCHAR(150) NOT NULL,
    "universityMajor" VARCHAR(255) NOT NULL,
    "studyYear" VARCHAR(50) NOT NULL,
    "motivation" TEXT,
    "cvFilename" VARCHAR(255) NOT NULL,
    "cvOriginalName" VARCHAR(255) NOT NULL,
    "cvSize" INTEGER NOT NULL,
    "status" "ApplicationStatus" NOT NULL DEFAULT 'NEW',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "TrainingApplication_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "TrainingApplication_createdAt_idx" ON "TrainingApplication"("createdAt");

-- =============================================================================
-- 3. Approved wording changes for content stored in the database.
--    Each statement only touches the original official text, so content an
--    administrator has already rewritten is left alone.
-- =============================================================================
UPDATE "Service"
SET "titleAr" = 'تحديث الدفاتر المتأخرة وتصحيح الحسابات'
WHERE "id" = 1009 AND "titleAr" = 'استدراك مسك الدفاتر وتنظيف الحسابات';

UPDATE "Service"
SET "detailsAr" = replace(replace("detailsAr", 'استدراك مسك الدفاتر', 'تحديث الدفاتر المتأخرة'), 'تنظيف الحسابات', 'تصحيح الحسابات')
WHERE "id" = 1009 AND "detailsAr" IS NOT NULL;

UPDATE "Service"
SET "detailsAr" = replace("detailsAr", 'شهادات المخالصة الضريبية', 'براءة الذمة الضريبية')
WHERE "id" = 1002 AND "detailsAr" IS NOT NULL;

UPDATE "Service"
SET "descriptionAr" = replace("descriptionAr", 'وشهادات المخالصة،', 'وبراءة الذمة الضريبية،')
WHERE "id" = 1002;

-- American English spelling.
UPDATE "Service"
SET "descriptionEn" = replace("descriptionEn", 'labour law', 'labor law')
WHERE "id" = 1004;

-- The "1 Integrated Practice" statistic is no longer shown. It is hidden, not
-- deleted, so it can be restored from the database if ever needed.
UPDATE "Statistic"
SET "status" = false
WHERE "id" = 1003 AND "titleEn" = 'Integrated Practice';

-- About > Why KBS: drop the ninth point (it repeats the section introduction)
-- and apply the approved Arabic wording.
UPDATE "AboutPage"
SET "whyKbs" = (
    SELECT jsonb_agg(item ORDER BY position)
    FROM jsonb_array_elements("whyKbs") WITH ORDINALITY AS points(item, position)
    WHERE item->>'en' IS DISTINCT FROM 'A strategic partnership approach focused on long-term business value.'
)
WHERE jsonb_typeof("whyKbs") = 'array'
  AND jsonb_array_length("whyKbs") > 1
  AND EXISTS (
      SELECT 1 FROM jsonb_array_elements("whyKbs") AS points(item)
      WHERE item->>'en' = 'A strategic partnership approach focused on long-term business value.'
  );

UPDATE "AboutPage"
SET "whyKbs" = replace("whyKbs"::text, 'ودعم الأعمال الخلفية', 'ودعم العمليات الإدارية')::jsonb
WHERE "whyKbs"::text LIKE '%ودعم الأعمال الخلفية%';
