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

describe("Validation", () => {

    it("returns 400 for an invalid body (missing required fields)", async () => {
        const { token } = await createSuperAdmin();

        const res = await request(app)
            .post("/api/projects")
            .set("Authorization", `Bearer ${token}`)
            .send({ titleEn: "Missing everything else" });

        expect(res.status).toBe(400);
    });

    it("returns 400 for an invalid enum value", async () => {
        const { token } = await createSuperAdmin();

        const res = await request(app)
            .post("/api/jobs")
            .set("Authorization", `Bearer ${token}`)
            .send({
                titleEn: "x",
                titleAr: "x",
                descriptionEn: "x",
                descriptionAr: "x",
                status: "NOT_A_REAL_STATUS"
            });

        expect(res.status).toBe(400);
    });

    it("returns 404 for a non-existent id on a public detail route", async () => {
        const res = await request(app).get("/api/jobs/999999999");

        expect(res.status).toBe(404);
    });

    it("returns 404 when updating a non-existent id", async () => {
        const { token } = await createSuperAdmin();

        const res = await request(app)
            .put("/api/jobs/999999999")
            .set("Authorization", `Bearer ${token}`)
            .send({ titleEn: "Updated" });

        expect(res.status).toBe(404);
    });

    it("returns 404 when deleting a non-existent id", async () => {
        const { token } = await createSuperAdmin();

        const res = await request(app)
            .delete("/api/jobs/999999999")
            .set("Authorization", `Bearer ${token}`);

        expect(res.status).toBe(404);
    });

});
