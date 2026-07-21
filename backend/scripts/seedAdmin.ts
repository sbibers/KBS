import { PrismaClient } from "@prisma/client";
import bcrypt from "bcrypt";

const prisma = new PrismaClient();

const ADMIN_EMAIL = "admin@kbs.com";
const ADMIN_PASSWORD = "Admin123!";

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
