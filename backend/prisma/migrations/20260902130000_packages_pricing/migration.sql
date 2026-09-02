CREATE TABLE "PricingMarket" (
    "id" SERIAL NOT NULL,
    "seedKey" VARCHAR(100),
    "countryCode" CHAR(2) NOT NULL,
    "countryNameEn" VARCHAR(100) NOT NULL,
    "countryNameAr" VARCHAR(100) NOT NULL,
    "currencyCode" CHAR(3) NOT NULL,
    "isDefault" BOOLEAN NOT NULL DEFAULT false,
    "displayOrder" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "PricingMarket_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "PricingPackageGroup" (
    "id" SERIAL NOT NULL,
    "seedKey" VARCHAR(120),
    "marketId" INTEGER NOT NULL,
    "code" VARCHAR(50) NOT NULL,
    "titleEn" VARCHAR(255),
    "titleAr" VARCHAR(255),
    "descriptionEn" TEXT,
    "descriptionAr" TEXT,
    "monthlyLabelEn" VARCHAR(255),
    "monthlyLabelAr" VARCHAR(255),
    "annualLabelEn" VARCHAR(255),
    "annualLabelAr" VARCHAR(255),
    "pricingNoteEn" TEXT,
    "pricingNoteAr" TEXT,
    "annualDiscountPercent" DECIMAL(5,2),
    "displayOrder" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "PricingPackageGroup_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "PricingPackage" (
    "id" SERIAL NOT NULL,
    "seedKey" VARCHAR(140),
    "groupId" INTEGER NOT NULL,
    "nameEn" VARCHAR(255) NOT NULL,
    "nameAr" VARCHAR(255) NOT NULL,
    "descriptionEn" TEXT,
    "descriptionAr" TEXT,
    "currencyCode" CHAR(3) NOT NULL,
    "monthlyPrice" DECIMAL(14,2) NOT NULL,
    "monthlyPriceFrom" BOOLEAN NOT NULL DEFAULT false,
    "annualPrice" DECIMAL(14,2),
    "annualPriceFrom" BOOLEAN NOT NULL DEFAULT false,
    "transactionLimitEn" VARCHAR(100),
    "transactionLimitAr" VARCHAR(100),
    "employeeLimitEn" VARCHAR(100),
    "employeeLimitAr" VARCHAR(100),
    "summaryEn" TEXT,
    "summaryAr" TEXT,
    "featuresIntroEn" TEXT,
    "featuresIntroAr" TEXT,
    "priceNoteEn" TEXT,
    "priceNoteAr" TEXT,
    "displayOrder" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "PricingPackage_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "PricingPackageFeature" (
    "id" SERIAL NOT NULL,
    "seedKey" VARCHAR(170),
    "packageId" INTEGER NOT NULL,
    "type" VARCHAR(30) NOT NULL,
    "textEn" TEXT NOT NULL,
    "textAr" TEXT NOT NULL,
    "displayOrder" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "PricingPackageFeature_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "PricingContentSection" (
    "id" SERIAL NOT NULL,
    "seedKey" VARCHAR(140),
    "marketId" INTEGER NOT NULL,
    "type" VARCHAR(30) NOT NULL,
    "titleEn" VARCHAR(255),
    "titleAr" VARCHAR(255),
    "bodyEn" TEXT,
    "bodyAr" TEXT,
    "displayOrder" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "PricingContentSection_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "PricingContentSectionItem" (
    "id" SERIAL NOT NULL,
    "seedKey" VARCHAR(170),
    "sectionId" INTEGER NOT NULL,
    "textEn" TEXT NOT NULL,
    "textAr" TEXT NOT NULL,
    "displayOrder" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "PricingContentSectionItem_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "SeedImport" (
    "key" VARCHAR(100) NOT NULL,
    "completedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "SeedImport_pkey" PRIMARY KEY ("key")
);

CREATE UNIQUE INDEX "PricingMarket_seedKey_key" ON "PricingMarket"("seedKey");
CREATE UNIQUE INDEX "PricingMarket_countryCode_key" ON "PricingMarket"("countryCode");
CREATE INDEX "PricingMarket_isActive_displayOrder_idx" ON "PricingMarket"("isActive", "displayOrder");
CREATE UNIQUE INDEX "PricingPackageGroup_seedKey_key" ON "PricingPackageGroup"("seedKey");
CREATE UNIQUE INDEX "PricingPackageGroup_marketId_code_key" ON "PricingPackageGroup"("marketId", "code");
CREATE INDEX "PricingPackageGroup_marketId_isActive_displayOrder_idx" ON "PricingPackageGroup"("marketId", "isActive", "displayOrder");
CREATE UNIQUE INDEX "PricingPackage_seedKey_key" ON "PricingPackage"("seedKey");
CREATE INDEX "PricingPackage_groupId_isActive_displayOrder_idx" ON "PricingPackage"("groupId", "isActive", "displayOrder");
CREATE INDEX "PricingPackage_currencyCode_idx" ON "PricingPackage"("currencyCode");
CREATE UNIQUE INDEX "PricingPackageFeature_seedKey_key" ON "PricingPackageFeature"("seedKey");
CREATE INDEX "PricingPackageFeature_packageId_type_isActive_displayOrder_idx" ON "PricingPackageFeature"("packageId", "type", "isActive", "displayOrder");
CREATE UNIQUE INDEX "PricingContentSection_seedKey_key" ON "PricingContentSection"("seedKey");
CREATE INDEX "PricingContentSection_marketId_isActive_displayOrder_idx" ON "PricingContentSection"("marketId", "isActive", "displayOrder");
CREATE UNIQUE INDEX "PricingContentSectionItem_seedKey_key" ON "PricingContentSectionItem"("seedKey");
CREATE INDEX "PricingContentSectionItem_sectionId_isActive_displayOrder_idx" ON "PricingContentSectionItem"("sectionId", "isActive", "displayOrder");

ALTER TABLE "PricingPackageGroup" ADD CONSTRAINT "PricingPackageGroup_marketId_fkey" FOREIGN KEY ("marketId") REFERENCES "PricingMarket"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "PricingPackage" ADD CONSTRAINT "PricingPackage_groupId_fkey" FOREIGN KEY ("groupId") REFERENCES "PricingPackageGroup"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "PricingPackageFeature" ADD CONSTRAINT "PricingPackageFeature_packageId_fkey" FOREIGN KEY ("packageId") REFERENCES "PricingPackage"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "PricingContentSection" ADD CONSTRAINT "PricingContentSection_marketId_fkey" FOREIGN KEY ("marketId") REFERENCES "PricingMarket"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "PricingContentSectionItem" ADD CONSTRAINT "PricingContentSectionItem_sectionId_fkey" FOREIGN KEY ("sectionId") REFERENCES "PricingContentSection"("id") ON DELETE CASCADE ON UPDATE CASCADE;
