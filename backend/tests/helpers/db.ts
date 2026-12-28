import { PrismaClient } from "@prisma/client";

export const prisma = new PrismaClient();

// Deletion order matters for foreign key constraints -- children before parents.
export const resetDatabase = async () => {

    // Defense-in-depth: refuse to wipe anything that isn't obviously a test
    // database, even if this is somehow called outside the normal Jest
    // setupEnv.ts flow that already guards DATABASE_URL.
    let databaseName = "";
    try {
        databaseName = new URL(process.env.DATABASE_URL ?? "").pathname.slice(1).toLowerCase();
    } catch {
        // The guard below rejects missing and malformed URLs.
    }

    if (!databaseName.includes("test")) {
        throw new Error(
            `resetDatabase() refused to run: DATABASE_URL does not look like a test database ` +
            `("${process.env.DATABASE_URL}"). Refusing to delete data.`
        );
    }

    await prisma.$transaction([
        prisma.storedFile.deleteMany(),
        prisma.analyticsEvent.deleteMany(),
        prisma.auditLog.deleteMany(),
        prisma.trainingApplication.deleteMany(),
        prisma.pricingPackageFeature.deleteMany(),
        prisma.pricingPackage.deleteMany(),
        prisma.pricingPackageGroup.deleteMany(),
        prisma.pricingContentSectionItem.deleteMany(),
        prisma.pricingContentSection.deleteMany(),
        prisma.pricingMarket.deleteMany(),
        prisma.seedImport.deleteMany(),
        prisma.assessmentAnswer.deleteMany(),
        prisma.assessmentSubmission.deleteMany(),
        prisma.assessmentQuestionOption.deleteMany(),
        prisma.assessmentQuestion.deleteMany(),
        prisma.assessmentClassification.deleteMany(),
        prisma.assessmentSection.deleteMany(),
        prisma.employee.deleteMany(),
        prisma.aboutPage.deleteMany(),
        prisma.application.deleteMany(),
        prisma.message.deleteMany(),
        prisma.statistic.deleteMany(),
        prisma.settings.deleteMany(),
        prisma.section.deleteMany(),
        prisma.news.deleteMany(),
        prisma.project.deleteMany(),
        prisma.service.deleteMany(),
        prisma.job.deleteMany(),
        prisma.image.deleteMany(),
        prisma.admin.deleteMany(),
        prisma.role.deleteMany()
    ]);
};
