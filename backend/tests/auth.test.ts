import request from "supertest";
import bcrypt from "bcrypt";
import app from "../src/app";
import { prisma, resetDatabase } from "./helpers/db";
import { createSuperAdmin, SUPER_ADMIN_PASSWORD, createEditorAdmin } from "./helpers/fixtures";

beforeEach(async () => {
    await resetDatabase();
});

afterAll(async () => {
    await prisma.$disconnect();
});

describe("POST /api/auth/login", () => {

    it("logs in successfully with correct credentials", async () => {
        const { admin } = await createSuperAdmin();

        const res = await request(app)
            .post("/api/auth/login")
            .send({ email: admin.email, password: SUPER_ADMIN_PASSWORD });

        expect(res.status).toBe(200);
        expect(res.body.message).toBe("Login successful");
        expect(typeof res.body.token).toBe("string");
    });

    it("rejects a wrong password", async () => {
        const { admin } = await createSuperAdmin();

        const res = await request(app)
            .post("/api/auth/login")
            .send({ email: admin.email, password: "definitely-wrong" });

        expect(res.status).toBe(401);
        expect(res.body.message).toBe("Invalid credentials");
        expect(res.body.token).toBeUndefined();
    });

    it("rejects missing fields with 400", async () => {
        const res = await request(app)
            .post("/api/auth/login")
            .send({ email: "no-password@test.com" });

        expect(res.status).toBe(400);
    });

    it("never reveals whether the email exists (same message for unknown email)", async () => {
        const res = await request(app)
            .post("/api/auth/login")
            .send({ email: "nobody-such-user@test.com", password: "whatever123" });

        expect(res.status).toBe(401);
        expect(res.body.message).toBe("Invalid credentials");
    });

});

describe("PUT /api/auth/change-password", () => {

    const NEW_PASSWORD = "NewSecurePass1!";

    it("changes the password and persists it to the database", async () => {
        const { admin, token } = await createSuperAdmin();

        const res = await request(app)
            .put("/api/auth/change-password")
            .set("Authorization", `Bearer ${token}`)
            .send({
                currentPassword: SUPER_ADMIN_PASSWORD,
                newPassword: NEW_PASSWORD,
                confirmPassword: NEW_PASSWORD
            });

        expect(res.status).toBe(200);
        expect(res.body.message).toContain("Password changed successfully");

        const updated = await prisma.admin.findUnique({ where: { id: admin.id } });
        const oldWorks = await bcrypt.compare(SUPER_ADMIN_PASSWORD, updated!.passwordHash);
        const newWorks = await bcrypt.compare(NEW_PASSWORD, updated!.passwordHash);

        expect(oldWorks).toBe(false);
        expect(newWorks).toBe(true);
    });

    it("rejects login with the old password after a change", async () => {
        const { admin, token } = await createSuperAdmin();

        await request(app)
            .put("/api/auth/change-password")
            .set("Authorization", `Bearer ${token}`)
            .send({
                currentPassword: SUPER_ADMIN_PASSWORD,
                newPassword: NEW_PASSWORD,
                confirmPassword: NEW_PASSWORD
            });

        const oldLogin = await request(app)
            .post("/api/auth/login")
            .send({ email: admin.email, password: SUPER_ADMIN_PASSWORD });

        expect(oldLogin.status).toBe(401);

        const newLogin = await request(app)
            .post("/api/auth/login")
            .send({ email: admin.email, password: NEW_PASSWORD });

        expect(newLogin.status).toBe(200);
        expect(typeof newLogin.body.token).toBe("string");
    });

    it("rejects unauthenticated requests with 401", async () => {
        const res = await request(app)
            .put("/api/auth/change-password")
            .send({
                currentPassword: SUPER_ADMIN_PASSWORD,
                newPassword: NEW_PASSWORD,
                confirmPassword: NEW_PASSWORD
            });

        expect(res.status).toBe(401);
    });

});

describe("POST /api/auth/create-admin", () => {

    it("requires authentication", async () => {
        const res = await request(app)
            .post("/api/auth/create-admin")
            .send({
                name: "New Admin",
                email: "newadmin@test.com",
                password: "Password123!",
                roleName: "EDITOR"
            });

        expect(res.status).toBe(401);
    });

    it("requires SUPER_ADMIN role", async () => {
        const { token } = await createEditorAdmin();

        const res = await request(app)
            .post("/api/auth/create-admin")
            .set("Authorization", `Bearer ${token}`)
            .send({
                name: "New Admin",
                email: "newadmin@test.com",
                password: "Password123!",
                roleName: "EDITOR"
            });

        expect(res.status).toBe(403);
    });

    it("allows SUPER_ADMIN to create another admin", async () => {
        const { token } = await createSuperAdmin();

        await prisma.role.upsert({
            where: { name: "EDITOR" },
            update: {},
            create: { name: "EDITOR" }
        });

        const res = await request(app)
            .post("/api/auth/create-admin")
            .set("Authorization", `Bearer ${token}`)
            .send({
                name: "Created Admin",
                email: "created-admin@test.com",
                password: "Password123!",
                roleName: "EDITOR"
            });

        expect(res.status).toBe(201);
        expect(res.body.admin.email).toBe("created-admin@test.com");
    });

});
