-- Store optional bilingual service detail items as newline-separated text.
ALTER TABLE "Service"
    ADD COLUMN "detailsEn" TEXT,
    ADD COLUMN "detailsAr" TEXT;
