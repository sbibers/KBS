import request from "supertest";
import app from "../src/app";
import { prisma, resetDatabase } from "./helpers/db";
import { createSuperAdmin, createEditorAdmin } from "./helpers/fixtures";

beforeEach(async () => {
    await resetDatabase();
});

afterAll(async () => {
    await prisma.$disconnect();
});

const projectBody = () => ({
    titleEn: "RBAC Test Project",
    titleAr: "مشروع اختبار",
    descriptionEn: "desc",
    descriptionAr: "وصف",
    status: true
});

describe("RBAC on a correctly-guarded route (POST /api/projects)", () => {

    it("returns 401 with no token", async () => {
        const res = await request(app)
            .post("/api/projects")
            .send(projectBody());

        expect(res.status).toBe(401);
    });

    it("returns 403 for an authenticated admin with the wrong role", async () => {
        const { token } = await createEditorAdmin();

        const res = await request(app)
            .post("/api/projects")
            .set("Authorization", `Bearer ${token}`)
            .send(projectBody());

        expect(res.status).toBe(403);
        expect(res.body.message).toBe("Forbidden: insufficient permissions");
    });

    it("allows SUPER_ADMIN through", async () => {
        const { token } = await createSuperAdmin();

        const category = await prisma.projectCategory.create({
            data: { nameEn: "Software", nameAr: "برمجيات" }
        });

        const res = await request(app)
            .post("/api/projects")
            .set("Authorization", `Bearer ${token}`)
            .send({ ...projectBody(), categoryId: category.id });

        expect(res.status).toBe(201);
    });

});

describe("Regression: POST /api/services now enforces requireRole", () => {

    // service.routes.ts previously applied only `authenticate`, not
    // `requireRole("SUPER_ADMIN")`, on its write routes -- unlike every
    // other module. Fixed during the production readiness audit. This test
    // guards against that gap silently reappearing.
    it("rejects a non-SUPER_ADMIN authenticated admin with 403", async () => {
        const { token } = await createEditorAdmin();

        const res = await request(app)
            .post("/api/services")
            .set("Authorization", `Bearer ${token}`)
            .send({
                titleEn: "Gap Test Service",
                titleAr: "خدمة اختبار",
                descriptionEn: "desc",
                descriptionAr: "وصف"
            });

        expect(res.status).toBe(403);
    });

});
