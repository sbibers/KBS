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

describe("Applications", () => {

    it("allows a public user to submit an application against a real job", async () => {
        const job = await prisma.job.create({
            data: {
                titleEn: "Backend Developer",
                titleAr: "مطور خلفية",
                descriptionEn: "desc",
                descriptionAr: "وصف"
            }
        });

        const res = await request(app)
            .post("/api/applications")
            .send({
                jobId: job.id,
                fullName: "Applicant Name",
                email: "applicant@test.com",
                phone: "123456789",
                cvUrl: "https://example.com/cv.pdf"
            });

        expect(res.status).toBe(201);

        const stored = await prisma.application.findFirst({ where: { email: "applicant@test.com" } });
        expect(stored).not.toBeNull();
    });

    it("accepts an application with no message field at all", async () => {
        const job = await prisma.job.create({
            data: {
                titleEn: "Backend Developer",
                titleAr: "مطور خلفية",
                descriptionEn: "desc",
                descriptionAr: "وصف"
            }
        });

        const res = await request(app)
            .post("/api/applications")
            .send({
                jobId: job.id,
                fullName: "No Message Applicant",
                email: "nomessage@test.com",
                phone: "123456789",
                cvUrl: "https://example.com/cv.pdf"
            });

        expect(res.status).toBe(201);

        const stored = await prisma.application.findFirst({ where: { email: "nomessage@test.com" } });
        expect(stored?.message).toBeNull();
    });

    it("accepts an application with an empty string message", async () => {
        const job = await prisma.job.create({
            data: {
                titleEn: "Backend Developer",
                titleAr: "مطور خلفية",
                descriptionEn: "desc",
                descriptionAr: "وصف"
            }
        });

        const res = await request(app)
            .post("/api/applications")
            .send({
                jobId: job.id,
                fullName: "Empty Message Applicant",
                email: "emptymessage@test.com",
                phone: "123456789",
                cvUrl: "https://example.com/cv.pdf",
                message: ""
            });

        expect(res.status).toBe(201);

        const stored = await prisma.application.findFirst({ where: { email: "emptymessage@test.com" } });
        expect(stored?.message).toBeNull();
    });

    it("rejects an invalid cvUrl with 400", async () => {
        const job = await prisma.job.create({
            data: {
                titleEn: "Backend Developer",
                titleAr: "مطور خلفية",
                descriptionEn: "desc",
                descriptionAr: "وصف"
            }
        });

        const res = await request(app)
            .post("/api/applications")
            .send({
                jobId: job.id,
                fullName: "Applicant Name",
                email: "applicant@test.com",
                phone: "123456789",
                cvUrl: "not-a-valid-url"
            });

        expect(res.status).toBe(400);
        expect(res.body.message).toContain("CV URL must be a valid URL");
    });

    it("rejects a public submission against a non-existent job with 404", async () => {
        const res = await request(app)
            .post("/api/applications")
            .send({
                jobId: 999999999,
                fullName: "Applicant Name",
                email: "applicant2@test.com",
                phone: "123456789",
                cvUrl: "https://example.com/cv.pdf"
            });

        expect(res.status).toBe(404);
    });

    it("lets a SUPER_ADMIN list, update status, and delete an application", async () => {
        const { token } = await createSuperAdmin();

        const job = await prisma.job.create({
            data: {
                titleEn: "Backend Developer",
                titleAr: "مطور خلفية",
                descriptionEn: "desc",
                descriptionAr: "وصف"
            }
        });

        const application = await prisma.application.create({
            data: {
                jobId: job.id,
                fullName: "Applicant",
                email: "app@test.com",
                phone: "123",
                cvUrl: "https://example.com/cv.pdf"
            }
        });

        const listRes = await request(app)
            .get("/api/applications")
            .set("Authorization", `Bearer ${token}`);

        expect(listRes.status).toBe(200);
        expect(listRes.body.some((a: { id: number }) => a.id === application.id)).toBe(true);

        const statusRes = await request(app)
            .put(`/api/applications/${application.id}/status`)
            .set("Authorization", `Bearer ${token}`)
            .send({ status: "REVIEWED" });

        expect(statusRes.status).toBe(200);
        expect(statusRes.body.status).toBe("REVIEWED");

        const deleteRes = await request(app)
            .delete(`/api/applications/${application.id}`)
            .set("Authorization", `Bearer ${token}`);

        expect(deleteRes.status).toBe(200);
    });

    it("blocks an anonymous user from listing applications", async () => {
        const res = await request(app).get("/api/applications");
        expect(res.status).toBe(401);
    });

});
