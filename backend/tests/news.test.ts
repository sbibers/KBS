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

const newsBody = (overrides: Record<string, unknown> = {}) => ({
    titleEn: "Test Article",
    titleAr: "مقال اختبار",
    contentEn: "Body",
    contentAr: "محتوى",
    ...overrides
});

describe("News publishedAt stamping", () => {

    it("sets publishedAt when created directly as PUBLISHED", async () => {
        const { token } = await createSuperAdmin();

        const res = await request(app)
            .post("/api/news")
            .set("Authorization", `Bearer ${token}`)
            .send(newsBody({ status: "PUBLISHED" }));

        expect(res.status).toBe(201);
        expect(res.body.publishedAt).not.toBeNull();
    });

    it("leaves publishedAt null when created as DRAFT", async () => {
        const { token } = await createSuperAdmin();

        const res = await request(app)
            .post("/api/news")
            .set("Authorization", `Bearer ${token}`)
            .send(newsBody({ status: "DRAFT" }));

        expect(res.status).toBe(201);
        expect(res.body.publishedAt).toBeNull();
    });

    it("stamps publishedAt when a draft is later updated to PUBLISHED", async () => {
        const { token } = await createSuperAdmin();

        const created = await request(app)
            .post("/api/news")
            .set("Authorization", `Bearer ${token}`)
            .send(newsBody({ status: "DRAFT" }));

        expect(created.body.publishedAt).toBeNull();

        const updated = await request(app)
            .put(`/api/news/${created.body.id}`)
            .set("Authorization", `Bearer ${token}`)
            .send({ status: "PUBLISHED" });

        expect(updated.status).toBe(200);
        expect(updated.body.publishedAt).not.toBeNull();
    });

    it("does not reset publishedAt on a later edit of an already-published item", async () => {
        const { token } = await createSuperAdmin();

        const created = await request(app)
            .post("/api/news")
            .set("Authorization", `Bearer ${token}`)
            .send(newsBody({ status: "PUBLISHED" }));

        const firstPublishedAt = created.body.publishedAt;

        const updated = await request(app)
            .put(`/api/news/${created.body.id}`)
            .set("Authorization", `Bearer ${token}`)
            .send({ titleEn: "Updated Title", status: "PUBLISHED" });

        expect(updated.status).toBe(200);
        expect(updated.body.publishedAt).toBe(firstPublishedAt);
    });

});
