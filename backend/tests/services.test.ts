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

describe("GET /api/services/:id", () => {

    it("returns an active service for public requests", async () => {
        const service = await prisma.service.create({
            data: {
                titleEn: "Public Service",
                titleAr: "خدمة",
                descriptionEn: "desc",
                descriptionAr: "وصف",
                status: true
            }
        });

        const res = await request(app).get(`/api/services/${service.id}`);

        expect(res.status).toBe(200);
        expect(res.body.id).toBe(service.id);
    });

    it("returns 404 for an inactive service when requested publicly", async () => {
        const service = await prisma.service.create({
            data: {
                titleEn: "Hidden Service",
                titleAr: "خدمة مخفية",
                descriptionEn: "desc",
                descriptionAr: "وصف",
                status: false
            }
        });

        const res = await request(app).get(`/api/services/${service.id}`);

        expect(res.status).toBe(404);
    });

    it("shows an inactive service to an authenticated admin", async () => {
        const service = await prisma.service.create({
            data: {
                titleEn: "Hidden Service",
                titleAr: "خدمة مخفية",
                descriptionEn: "desc",
                descriptionAr: "وصف",
                status: false
            }
        });

        const { token } = await createSuperAdmin();

        const res = await request(app)
            .get(`/api/services/${service.id}`)
            .set("Authorization", `Bearer ${token}`);

        expect(res.status).toBe(200);
        expect(res.body.id).toBe(service.id);
    });

});

describe("DELETE /api/jobs/:id", () => {

    it("returns 409 when the job still has applications", async () => {
        const { token } = await createSuperAdmin();

        const job = await prisma.job.create({
            data: {
                titleEn: "Job With Apps",
                titleAr: "وظيفة",
                descriptionEn: "desc",
                descriptionAr: "وصف"
            }
        });

        await prisma.application.create({
            data: {
                jobId: job.id,
                fullName: "Applicant",
                email: "app@test.com",
                phone: "123",
                cvUrl: "https://example.com/cv.pdf"
            }
        });

        const res = await request(app)
            .delete(`/api/jobs/${job.id}`)
            .set("Authorization", `Bearer ${token}`);

        expect(res.status).toBe(409);
        expect(res.body.message).toContain("applications");
    });

});
