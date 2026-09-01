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

describe("About Us content", () => {
    it("serves the default company content when no page has been saved", async () => {
        const response = await request(app).get("/api/about");

        expect(response.status).toBe(200);
        expect(response.body.aboutTextEn).toContain("specialized accounting");
        expect(response.body.aboutTextAr).toContain("متخصصة");
        expect(response.body.whyKbs).toHaveLength(9);
        expect(response.body.whyKbs[0]).toEqual(expect.objectContaining({ en: expect.any(String), ar: expect.any(String) }));
        expect(response.body.employees).toEqual([]);
    });

    it("hides unpublished employees publicly and exposes them to admins", async () => {
        const published = await prisma.employee.create({
            data: {
                nameEn: "Published Employee",
                nameAr: "موظف منشور",
                positionEn: "Consultant",
                positionAr: "مستشار",
                biographyEn: "A published profile.",
                biographyAr: "نبذة منشورة.",
                displayOrder: 2,
                isPublished: true
            }
        });
        const hidden = await prisma.employee.create({
            data: {
                nameEn: "Hidden Employee",
                nameAr: "موظف مخفي",
                positionEn: "Analyst",
                positionAr: "محلل",
                biographyEn: "A hidden profile.",
                biographyAr: "نبذة مخفية.",
                displayOrder: 1,
                isPublished: false
            }
        });

        const publicResponse = await request(app).get("/api/about");
        expect(publicResponse.status).toBe(200);
        expect(publicResponse.body.employees.map((employee: { id: number }) => employee.id)).toEqual([published.id]);

        const { token } = await createSuperAdmin();
        const adminResponse = await request(app)
            .get("/api/about")
            .set("Authorization", `Bearer ${token}`);

        expect(adminResponse.status).toBe(200);
        expect(adminResponse.body.employees.map((employee: { id: number }) => employee.id)).toEqual([hidden.id, published.id]);
    });

    it("allows a super admin to update page content and manage employees", async () => {
        const { token } = await createSuperAdmin();

        const updateResponse = await request(app)
            .put("/api/about")
            .set("Authorization", `Bearer ${token}`)
            .send({
                aboutTextEn: "Updated about text",
                aboutTextAr: "نص من نحن محدث",
                whyKbs: [{ en: "Updated point", ar: "نقطة محدثة" }]
            });

        expect(updateResponse.status).toBe(200);
        expect(updateResponse.body.aboutTextEn).toBe("Updated about text");
        expect(updateResponse.body.aboutTextAr).toBe("نص من نحن محدث");

        const createResponse = await request(app)
            .post("/api/about/employees")
            .set("Authorization", `Bearer ${token}`)
            .send({
                nameEn: "Jane Smith",
                nameAr: "جين سميث",
                positionEn: "Senior Tax Consultant",
                positionAr: "مستشارة ضرائب أولى",
                biographyEn: "Helps clients plan with confidence.",
                biographyAr: "تساعد العملاء على التخطيط بثقة.",
                displayOrder: 1,
                isPublished: true
        });

        expect(createResponse.status).toBe(201);
        expect(createResponse.body.nameEn).toBe("Jane Smith");
        expect(createResponse.body.nameAr).toBe("جين سميث");

        const employeeId = createResponse.body.id as number;
        const editResponse = await request(app)
            .put(`/api/about/employees/${employeeId}`)
            .set("Authorization", `Bearer ${token}`)
            .send({ isPublished: false });

        expect(editResponse.status).toBe(200);
        expect(editResponse.body.isPublished).toBe(false);

        const deleteResponse = await request(app)
            .delete(`/api/about/employees/${employeeId}`)
            .set("Authorization", `Bearer ${token}`);

        expect(deleteResponse.status).toBe(200);
        expect(await prisma.employee.findUnique({ where: { id: employeeId } })).toBeNull();
    });
});
