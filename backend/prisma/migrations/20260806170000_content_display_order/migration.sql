-- Persist the administrator's preferred order for projects, news, and jobs.
ALTER TABLE "Project"
    ADD COLUMN "displayOrder" INTEGER NOT NULL DEFAULT 0;

ALTER TABLE "News"
    ADD COLUMN "displayOrder" INTEGER NOT NULL DEFAULT 0;

ALTER TABLE "Job"
    ADD COLUMN "displayOrder" INTEGER NOT NULL DEFAULT 0;

-- Preserve each content type's existing newest-first order. Lower values are
-- shown first, matching the Service ordering convention.
WITH ranked_projects AS (
    SELECT id, ROW_NUMBER() OVER (ORDER BY "createdAt" DESC, id DESC) - 1 AS position
    FROM "Project"
)
UPDATE "Project" AS project
SET "displayOrder" = ranked_projects.position
FROM ranked_projects
WHERE project.id = ranked_projects.id;

WITH ranked_news AS (
    SELECT id, ROW_NUMBER() OVER (ORDER BY "createdAt" DESC, id DESC) - 1 AS position
    FROM "News"
)
UPDATE "News" AS news
SET "displayOrder" = ranked_news.position
FROM ranked_news
WHERE news.id = ranked_news.id;

WITH ranked_jobs AS (
    SELECT id, ROW_NUMBER() OVER (ORDER BY "createdAt" DESC, id DESC) - 1 AS position
    FROM "Job"
)
UPDATE "Job" AS job
SET "displayOrder" = ranked_jobs.position
FROM ranked_jobs
WHERE job.id = ranked_jobs.id;

CREATE INDEX "Project_displayOrder_idx" ON "Project"("displayOrder");
CREATE INDEX "News_displayOrder_idx" ON "News"("displayOrder");
CREATE INDEX "Job_displayOrder_idx" ON "Job"("displayOrder");
