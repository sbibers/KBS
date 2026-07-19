import jwt from "jsonwebtoken";
import request from "supertest";
import app from "../src/app";
import { prisma, resetDatabase } from "./helpers/db";
import { env } from "../src/config/env";

beforeEach(async () => {
    await resetDatabase();
});

afterAll(async () => {
    await prisma.$disconnect();
});

describe("JWT security", () => {

    it("issues tokens with an expiry claim in the future", () => {
        const token = jwt.sign(
            { id: 1, email: "x@test.com", roleId: 1, role: "SUPER_ADMIN" },
            env.JWT_SECRET,
            { expiresIn: "1d" }
        );

        const decoded = jwt.decode(token) as { exp?: number; iat?: number };

        expect(decoded.exp).toBeDefined();
        expect(decoded.iat).toBeDefined();
        expect(decoded.exp!).toBeGreaterThan(decoded.iat!);
    });

    it("rejects an expired token with 401", async () => {
        const expiredToken = jwt.sign(
            { id: 1, email: "expired@test.com", roleId: 1, role: "SUPER_ADMIN" },
            env.JWT_SECRET,
            { expiresIn: "-10s" }
        );

        const res = await request(app)
            .get("/api/audit-logs")
            .set("Authorization", `Bearer ${expiredToken}`);

        expect(res.status).toBe(401);
    });

    it("rejects a malformed token with 401", async () => {
        const res = await request(app)
            .get("/api/audit-logs")
            .set("Authorization", "Bearer not-a-real-jwt-token");

        expect(res.status).toBe(401);
    });

    it("rejects a token signed with the wrong secret with 401", async () => {
        const wrongSecretToken = jwt.sign(
            { id: 1, email: "x@test.com", roleId: 1, role: "SUPER_ADMIN" },
            "a-completely-different-secret",
            { expiresIn: "1d" }
        );

        const res = await request(app)
            .get("/api/audit-logs")
            .set("Authorization", `Bearer ${wrongSecretToken}`);

        expect(res.status).toBe(401);
    });

    it("rejects requests with no Authorization header with 401", async () => {
        const res = await request(app).get("/api/audit-logs");
        expect(res.status).toBe(401);
    });

});

describe("Weak JWT_SECRET rejected at startup in production", () => {

    const originalNodeEnv = process.env.NODE_ENV;
    const originalSecret = process.env.JWT_SECRET;

    afterEach(() => {
        process.env.NODE_ENV = originalNodeEnv;
        process.env.JWT_SECRET = originalSecret;
        jest.resetModules();
    });

    it("throws on module load when NODE_ENV=production and JWT_SECRET is under 32 characters", () => {
        jest.resetModules();

        process.env.NODE_ENV = "production";
        process.env.JWT_SECRET = "too-short";

        expect(() => {
            require("../src/config/env");
        }).toThrow("JWT_SECRET is too weak for production");
    });

    it("does not throw outside production even with a short JWT_SECRET", () => {
        jest.resetModules();

        process.env.NODE_ENV = "development";
        process.env.JWT_SECRET = "too-short";

        expect(() => {
            require("../src/config/env");
        }).not.toThrow();
    });

});
