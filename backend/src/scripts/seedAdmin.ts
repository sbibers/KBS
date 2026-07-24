import { PrismaClient } from "@prisma/client";
import bcrypt from "bcrypt";

const prisma = new PrismaClient();

function requireSeedEnv(key: string): string {
    const value = process.env[key];

    if (value === undefined || value.trim() === "") {
        throw new Error(`Missing required seed environment variable: ${key}`);
    }

    return value.trim();
}

const ADMIN_EMAIL = requireSeedEnv("SEED_ADMIN_EMAIL");
const ADMIN_PASSWORD = requireSeedEnv("SEED_ADMIN_PASSWORD");

async function main() {
    const role = await prisma.role.upsert({
        where: { name: "SUPER_ADMIN" },
        update: {},
        create: { name: "SUPER_ADMIN" }
    });

    const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 10);

    const admin = await prisma.admin.upsert({
        where: { email: ADMIN_EMAIL },
        update: {},
        create: {
            name: "Super Admin",
            email: ADMIN_EMAIL,
            passwordHash,
            roleId: role.id
        }
    });

    console.log("Seeded admin:", { id: admin.id, email: admin.email, role: role.name });
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
