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

describe("Public content visibility (Projects)", () => {

    const seed = async () => {
        const category = await prisma.projectCategory.create({
            data: { nameEn: "Software", nameAr: "برمجيات" }
        });

        const active = await prisma.project.create({
            data: {
                titleEn: "Active Project",
                titleAr: "مشروع نشط",
                descriptionEn: "desc",
                descriptionAr: "وصف",
                categoryId: category.id,
                status: true
            }
        });

        const inactive = await prisma.project.create({
            data: {
                titleEn: "Inactive Project",
                titleAr: "مشروع غير نشط",
                descriptionEn: "desc",
                descriptionAr: "وصف",
                categoryId: category.id,
                status: false
            }
        });

        return { active, inactive };
    };

    it("public GET list works and returns the active record", async () => {
        const { active } = await seed();

        const res = await request(app).get("/api/projects");

        expect(res.status).toBe(200);
        expect(res.body.some((p: { id: number }) => p.id === active.id)).toBe(true);
    });

    it("hides inactive records from the public list", async () => {
        const { inactive } = await seed();

        const res = await request(app).get("/api/projects");

        expect(res.status).toBe(200);
        expect(res.body.some((p: { id: number }) => p.id === inactive.id)).toBe(false);
    });

    it("returns 404 for an inactive record's detail route when requested publicly", async () => {
        const { inactive } = await seed();

        const res = await request(app).get(`/api/projects/${inactive.id}`);

        expect(res.status).toBe(404);
    });

    it("shows inactive records to an authenticated admin (list)", async () => {
        const { inactive } = await seed();
        const { token } = await createSuperAdmin();

        const res = await request(app)
            .get("/api/projects")
            .set("Authorization", `Bearer ${token}`);

        expect(res.status).toBe(200);
        expect(res.body.some((p: { id: number }) => p.id === inactive.id)).toBe(true);
    });

    it("shows an inactive record's detail to an authenticated admin", async () => {
        const { inactive } = await seed();
        const { token } = await createSuperAdmin();

        const res = await request(app)
            .get(`/api/projects/${inactive.id}`)
            .set("Authorization", `Bearer ${token}`);

        expect(res.status).toBe(200);
        expect(res.body.id).toBe(inactive.id);
    });

});
