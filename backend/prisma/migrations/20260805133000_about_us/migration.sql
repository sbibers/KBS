-- CreateTable
CREATE TABLE "AboutPage" (
    "id" SERIAL NOT NULL,
    "aboutText" TEXT NOT NULL,
    "whyKbs" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AboutPage_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Employee" (
    "id" SERIAL NOT NULL,
    "name" VARCHAR(150) NOT NULL,
    "position" VARCHAR(150) NOT NULL,
    "biography" TEXT NOT NULL,
    "imageId" INTEGER,
    "displayOrder" INTEGER NOT NULL DEFAULT 0,
    "isPublished" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Employee_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Employee_displayOrder_idx" ON "Employee"("displayOrder");

-- AddForeignKey
ALTER TABLE "Employee" ADD CONSTRAINT "Employee_imageId_fkey" FOREIGN KEY ("imageId") REFERENCES "Image"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- Seed the requested initial About Us content. Administrators can replace it
-- from the CMS after deployment.
INSERT INTO "AboutPage" ("aboutText", "whyKbs", "updatedAt")
VALUES (
    E'KBS is a specialized accounting and business advisory firm providing financial management, online accounting, tax advisory, and business consulting services.\n\nWe help businesses build robust financial systems, streamline their financial operations, ensure regulatory compliance, and make informed decisions based on accurate financial data.\n\nAs a strategic financial partner, we deliver integrated financial solutions that combine professional expertise, modern technology, and industry best practices to support business growth, improve financial performance, and achieve long-term sustainability.',
    '["Comprehensive financial and business solutions under one roof.","Over 20 years of practical experience.","A specialized team of accounting, tax, and financial advisory professionals.","Flexible solutions tailored to businesses of all sizes.","Cloud-based and technology-driven financial solutions.","Accurate financial reporting for informed decision-making.","Full financial and tax compliance.","A strategic partner committed to supporting your business growth and creating long-term value."]'::jsonb,
    CURRENT_TIMESTAMP
);
