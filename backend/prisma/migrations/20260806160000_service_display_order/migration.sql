-- Persist the administrator's preferred service order.
ALTER TABLE "Service"
    ADD COLUMN "displayOrder" INTEGER NOT NULL DEFAULT 0;

-- Preserve the current service order for existing records before admins begin
-- assigning explicit positions. Lower values are shown first.
WITH ranked_services AS (
    SELECT
        id,
        ROW_NUMBER() OVER (ORDER BY "createdAt" DESC, id DESC) - 1 AS position
    FROM "Service"
)
UPDATE "Service" AS service
SET "displayOrder" = ranked_services.position
FROM ranked_services
WHERE service.id = ranked_services.id;

CREATE INDEX "Service_displayOrder_idx" ON "Service"("displayOrder");
