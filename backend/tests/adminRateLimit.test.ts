import request from "supertest";
import app from "../src/app";
import { prisma, resetDatabase } from "./helpers/db";
import { createSuperAdmin } from "./helpers/fixtures";

beforeEach(async () => {
    await resetDatabase();
});

afterAll(async () => {
    await prisma.$disconnect();
});

describe("Admin write rate limiting", () => {

    it(
        "eventually returns 429 after 100 authenticated writes, without affecting GET requests",
        async () => {
            const { token } = await createSuperAdmin();

            let lastStatus = 0;

            for (let i = 0; i < 100; i++) {
                const res = await request(app)
                    .post("/api/statistics")
                    .set("Authorization", `Bearer ${token}`)
                    .send({ titleEn: `Stat ${i}`, titleAr: `إحصائية ${i}`, value: `${i}` });

                lastStatus = res.status;
            }

            expect(lastStatus).toBe(201);

            const blocked = await request(app)
                .post("/api/statistics")
                .set("Authorization", `Bearer ${token}`)
                .send({ titleEn: "Stat 101", titleAr: "إحصائية 101", value: "101" });

            expect(blocked.status).toBe(429);
            expect(blocked.body.message).toBe("Too many requests. Try again later.");

            // The write limiter never touches GET requests, even for the
            // same admin who just got blocked on writes.
            const getRes = await request(app)
                .get("/api/statistics")
                .set("Authorization", `Bearer ${token}`);

            expect(getRes.status).toBe(200);
        },
        60000
    );

    it("does not rate limit a normal, small number of admin writes", async () => {
        const { token } = await createSuperAdmin();

        for (let i = 0; i < 3; i++) {
            const res = await request(app)
                .post("/api/statistics")
                .set("Authorization", `Bearer ${token}`)
                .send({ titleEn: `Normal ${i}`, titleAr: `عادي ${i}`, value: `${i}` });

            expect(res.status).toBe(201);
        }
    });

    it("keeps public GET requests fully unauthenticated and unaffected", async () => {
        const res = await request(app).get("/api/statistics");
        expect(res.status).toBe(200);
    });

});
