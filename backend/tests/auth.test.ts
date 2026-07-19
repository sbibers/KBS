import request from "supertest";
import app from "../src/app";
import { prisma, resetDatabase } from "./helpers/db";
import { createSuperAdmin, SUPER_ADMIN_PASSWORD } from "./helpers/fixtures";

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
