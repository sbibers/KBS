import { PrismaClient } from "@prisma/client";

export const prisma = new PrismaClient();

// Deletion order matters for foreign key constraints -- children before parents.
export const resetDatabase = async () => {

    // Defense-in-depth: refuse to wipe anything that isn't obviously a test
    // database, even if this is somehow called outside the normal Jest
    // setupEnv.ts flow that already guards DATABASE_URL.
    if (!process.env.DATABASE_URL?.toLowerCase().includes("test")) {
        throw new Error(
            `resetDatabase() refused to run: DATABASE_URL does not look like a test database ` +
            `("${process.env.DATABASE_URL}"). Refusing to delete data.`
        );
    }

    await prisma.$transaction([
        prisma.auditLog.deleteMany(),
        prisma.application.deleteMany(),
        prisma.message.deleteMany(),
        prisma.statistic.deleteMany(),
        prisma.settings.deleteMany(),
        prisma.section.deleteMany(),
        prisma.news.deleteMany(),
        prisma.project.deleteMany(),
        prisma.service.deleteMany(),
        prisma.job.deleteMany(),
        prisma.projectCategory.deleteMany(),
        prisma.image.deleteMany(),
        prisma.admin.deleteMany(),
        prisma.role.deleteMany()
    ]);
};
