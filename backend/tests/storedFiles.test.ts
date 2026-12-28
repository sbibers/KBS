import fs from "fs";
import path from "path";
import request from "supertest";
import app from "../src/app";
import { UPLOAD_DIR } from "../src/middleware/upload.middleware";
import { CV_UPLOAD_DIR } from "../src/middleware/cvUpload.middleware";
import { prisma, resetDatabase } from "./helpers/db";
import { createSuperAdmin } from "./helpers/fixtures";

beforeEach(async () => {
    process.env.UPLOAD_STORAGE = "database";
    await resetDatabase();
});

afterAll(async () => {
    delete process.env.UPLOAD_STORAGE;
    await prisma.$disconnect();
});

describe("Database-backed uploads", () => {
    it("serves an image after the local disk was wiped, and deletes both copies", async () => {
        const { token } = await createSuperAdmin();
        // Larger than one stored part, with content that reveals reordering.
        const bytes = Buffer.alloc(2_500_000, "part-order-check-");
        const created = await request(app)
            .post("/api/images")
            .set("Authorization", `Bearer ${token}`)
            .attach("image", bytes, "test.png");
        expect(created.status).toBe(201);

        const filePath = path.join(UPLOAD_DIR, created.body.filename);
        fs.unlinkSync(filePath);

        const served = await request(app).get(created.body.url);
        expect(served.status).toBe(200);
        expect(Buffer.compare(served.body, bytes)).toBe(0);

        const removed = await request(app)
            .delete(`/api/images/${created.body.id}`)
            .set("Authorization", `Bearer ${token}`);
        expect(removed.status).toBe(200);
        expect(await prisma.storedFile.count()).toBe(0);
        expect((await request(app).get(created.body.url)).status).toBe(404);
    });

    it("returns 404 for unknown images", async () => {
        expect((await request(app).get("/uploads/images/missing.png")).status).toBe(404);
    });

    it("restores a CV for administrators only and never exposes it publicly", async () => {
        const { token } = await createSuperAdmin();
        const pdf = Buffer.from("%PDF-1.4 test");
        const submitted = await request(app)
            .post("/api/training-applications")
            .field("fullName", "Test Person")
            .field("phone", "+962790000000")
            .field("email", "test@example.com")
            .field("universityMajor", "Accounting")
            .field("studyYear", "2026")
            .field("privacyConsent", "true")
            .attach("cv", pdf, { filename: "cv.pdf", contentType: "application/pdf" });
        expect(submitted.status).toBe(201);

        const application = await prisma.trainingApplication.findFirstOrThrow();
        fs.unlinkSync(path.join(CV_UPLOAD_DIR, application.cvFilename));

        expect((await request(app).get(`/uploads/images/${application.cvFilename}`)).status).toBe(404);
        expect((await request(app).get(`/api/training-applications/${application.id}/cv`)).status).toBe(401);

        const downloaded = await request(app)
            .get(`/api/training-applications/${application.id}/cv`)
            .set("Authorization", `Bearer ${token}`);
        expect(downloaded.status).toBe(200);
        expect(Buffer.compare(downloaded.body, pdf)).toBe(0);

        await request(app)
            .delete(`/api/training-applications/${application.id}`)
            .set("Authorization", `Bearer ${token}`);
        expect(await prisma.storedFile.count()).toBe(0);
    });
});
