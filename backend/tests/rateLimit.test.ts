import request from "supertest";
import app from "../src/app";
import { prisma, resetDatabase } from "./helpers/db";

// This file is intentionally kept separate from auth.test.ts: Jest gives
// each test file its own module registry, so the login rate limiter (an
// in-memory counter inside app.ts) starts fresh here instead of sharing
// state with the wrong-password/missing-fields tests in auth.test.ts.

beforeEach(async () => {
    await resetDatabase();
});

afterAll(async () => {
    await prisma.$disconnect();
});

describe("Login rate limiting", () => {

    it("blocks with 429 after 5 failed attempts from the same IP, with the exact required message", async () => {
        const attempt = () =>
            request(app)
                .post("/api/auth/login")
                .send({ email: "nobody@test.com", password: "wrong" });

        for (let i = 0; i < 5; i++) {
            const res = await attempt();
            expect(res.status).toBe(401);
        }

        const blocked = await attempt();

        expect(blocked.status).toBe(429);
        expect(blocked.body.message).toBe("Too many login attempts. Try again later.");
    });

});
