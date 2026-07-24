import bcrypt from "bcrypt";
import { randomBytes } from "crypto";
import { prisma } from "./db";
import { signToken } from "../../src/utils/jwt";

export const SUPER_ADMIN_PASSWORD = randomBytes(24).toString("hex");
export const EDITOR_PASSWORD = randomBytes(24).toString("hex");

// Low bcrypt cost in tests only -- speed, not security, matters here.
const TEST_BCRYPT_COST = 4;

let counter = 0;
const uniqueEmail = (prefix: string) => `${prefix}-${Date.now()}-${counter++}@test.com`;

export const createSuperAdmin = async () => {
    const role = await prisma.role.upsert({
        where: { name: "SUPER_ADMIN" },
        update: {},
        create: { name: "SUPER_ADMIN" }
    });

    const email = uniqueEmail("super");
    const passwordHash = await bcrypt.hash(SUPER_ADMIN_PASSWORD, TEST_BCRYPT_COST);

    const admin = await prisma.admin.create({
        data: {
            name: "Test Super Admin",
            email,
            passwordHash,
            roleId: role.id
        }
    });

    const token = signToken({
        id: admin.id,
        email: admin.email,
        roleId: role.id,
        role: role.name
    });

    return { admin, role, token, password: SUPER_ADMIN_PASSWORD };
};

export const createEditorAdmin = async () => {
    const role = await prisma.role.upsert({
        where: { name: "EDITOR" },
        update: {},
        create: { name: "EDITOR" }
    });

    const email = uniqueEmail("editor");
    const passwordHash = await bcrypt.hash(EDITOR_PASSWORD, TEST_BCRYPT_COST);

    const admin = await prisma.admin.create({
        data: {
            name: "Test Editor Admin",
            email,
            passwordHash,
            roleId: role.id
        }
    });

    const token = signToken({
        id: admin.id,
        email: admin.email,
        roleId: role.id,
        role: role.name
    });

    return { admin, role, token, password: EDITOR_PASSWORD };
};
