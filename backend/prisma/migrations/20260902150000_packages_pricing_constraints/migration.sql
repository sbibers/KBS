ALTER TABLE "PricingMarket" ADD CONSTRAINT "PricingMarket_displayOrder_check" CHECK ("displayOrder" >= 0);
ALTER TABLE "PricingPackageGroup" ADD CONSTRAINT "PricingPackageGroup_displayOrder_check" CHECK ("displayOrder" >= 0);
ALTER TABLE "PricingPackageGroup" ADD CONSTRAINT "PricingPackageGroup_annualDiscountPercent_check" CHECK ("annualDiscountPercent" IS NULL OR ("annualDiscountPercent" >= 0 AND "annualDiscountPercent" <= 100));
ALTER TABLE "PricingPackage" ADD CONSTRAINT "PricingPackage_monthlyPrice_check" CHECK ("monthlyPrice" >= 0);
ALTER TABLE "PricingPackage" ADD CONSTRAINT "PricingPackage_annualPrice_check" CHECK ("annualPrice" IS NULL OR "annualPrice" >= 0);
ALTER TABLE "PricingPackage" ADD CONSTRAINT "PricingPackage_displayOrder_check" CHECK ("displayOrder" >= 0);
ALTER TABLE "PricingPackageFeature" ADD CONSTRAINT "PricingPackageFeature_displayOrder_check" CHECK ("displayOrder" >= 0);
ALTER TABLE "PricingContentSection" ADD CONSTRAINT "PricingContentSection_displayOrder_check" CHECK ("displayOrder" >= 0);
ALTER TABLE "PricingContentSectionItem" ADD CONSTRAINT "PricingContentSectionItem_displayOrder_check" CHECK ("displayOrder" >= 0);

CREATE UNIQUE INDEX "PricingMarket_single_default_key" ON "PricingMarket" ("isDefault") WHERE "isDefault" = true;
