const { PrismaClient } = require("@prisma/client");

const retries = Number.parseInt(process.env.DB_WAIT_RETRIES || "30", 10);
const intervalMs = Number.parseInt(
    process.env.DB_WAIT_INTERVAL_MS || "2000",
    10
);

if (!Number.isInteger(retries) || retries < 1) {
    throw new Error("DB_WAIT_RETRIES must be a positive integer");
}

if (!Number.isInteger(intervalMs) || intervalMs < 1) {
    throw new Error("DB_WAIT_INTERVAL_MS must be a positive integer");
}

const delay = (milliseconds) =>
    new Promise((resolve) => setTimeout(resolve, milliseconds));

async function waitForDatabase() {
    for (let attempt = 1; attempt <= retries; attempt += 1) {
        const prisma = new PrismaClient();

        try {
            await prisma.$queryRaw`SELECT 1`;
            console.log("[entrypoint] PostgreSQL is ready.");
            return;
        } catch (error) {
            if (attempt === retries) {
                throw error;
            }

            console.log(
                `[entrypoint] Waiting for PostgreSQL (${attempt}/${retries})...`
            );
            await delay(intervalMs);
        } finally {
            await prisma.$disconnect();
        }
    }
}

waitForDatabase().catch((error) => {
    console.error("[entrypoint] PostgreSQL did not become ready.", error);
    process.exitCode = 1;
});

