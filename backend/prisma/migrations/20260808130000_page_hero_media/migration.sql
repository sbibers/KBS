-- Store the single active hero asset for each public page. The referenced
-- media remains in the shared Image table so existing service, project,
-- report, employee, and settings relationships continue to work unchanged.
CREATE TABLE "PageHero" (
    "id" SERIAL NOT NULL,
    "page" VARCHAR(30) NOT NULL,
    "mediaId" INTEGER,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PageHero_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "PageHero_page_key" ON "PageHero"("page");

ALTER TABLE "PageHero"
    ADD CONSTRAINT "PageHero_mediaId_fkey"
    FOREIGN KEY ("mediaId") REFERENCES "Image"("id")
    ON DELETE SET NULL ON UPDATE CASCADE;
