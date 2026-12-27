import request from "supertest";
import app from "../src/app";
import { prisma, resetDatabase } from "./helpers/db";
import { createSuperAdmin } from "./helpers/fixtures";
import { slugify } from "../src/utils/slug";

beforeEach(async () => {
    await resetDatabase();
});

afterAll(async () => {
    await prisma.$disconnect();
});

const basePayload = {
    titleEn: "Tax Compliance & Advisory",
    titleAr: "الامتثال والاستشارات الضريبية",
    descriptionEn: "desc",
    descriptionAr: "وصف"
};

describe("slugify", () => {
    it("creates lowercase hyphenated ASCII slugs", () => {
        expect(slugify("Tax Compliance & Advisory")).toBe("tax-compliance-and-advisory");
        expect(slugify("  AI-Powered   Finance!! ")).toBe("ai-powered-finance");
        expect(slugify("خدمة")).toBe("");
    });
});

describe("Service slugs", () => {

    it("generates a unique slug from the English title when none is given", async () => {
        const { token } = await createSuperAdmin();
        const auth = { Authorization: `Bearer ${token}` };

        const first = await request(app).post("/api/services").set(auth).send(basePayload);
        const second = await request(app).post("/api/services").set(auth).send(basePayload);

        expect(first.status).toBe(201);
        expect(first.body.slug).toBe("tax-compliance-and-advisory");
        expect(second.body.slug).toBe("tax-compliance-and-advisory-2");
    });

    it("accepts a custom slug and rejects duplicates and invalid values", async () => {
        const { token } = await createSuperAdmin();
        const auth = { Authorization: `Bearer ${token}` };

        const created = await request(app).post("/api/services").set(auth).send({ ...basePayload, slug: "tax-advisory" });
        expect(created.status).toBe(201);
        expect(created.body.slug).toBe("tax-advisory");

        const duplicate = await request(app).post("/api/services").set(auth).send({ ...basePayload, slug: "tax-advisory" });
        expect(duplicate.status).toBe(409);

        const invalid = await request(app).post("/api/services").set(auth).send({ ...basePayload, slug: "Tax Advisory!" });
        expect(invalid.status).toBe(400);

        const numeric = await request(app).post("/api/services").set(auth).send({ ...basePayload, slug: "1002" });
        expect(numeric.status).toBe(400);
    });

    it("resolves a public service by slug and by legacy numeric id", async () => {
        const service = await prisma.service.create({ data: { ...basePayload, slug: "tax-advisory", status: true } });

        const bySlug = await request(app).get("/api/services/tax-advisory");
        expect(bySlug.status).toBe(200);
        expect(bySlug.body.id).toBe(service.id);

        const byId = await request(app).get(`/api/services/${service.id}`);
        expect(byId.status).toBe(200);
        expect(byId.body.slug).toBe("tax-advisory");

        expect((await request(app).get("/api/services/does-not-exist")).status).toBe(404);
        expect((await request(app).get("/api/services/99999999999")).status).toBe(404);
    });

    it("keeps the slug on update unless it is changed or cleared", async () => {
        const { token } = await createSuperAdmin();
        const auth = { Authorization: `Bearer ${token}` };
        const service = await prisma.service.create({ data: { ...basePayload, slug: "tax-advisory" } });

        const renamed = await request(app).put(`/api/services/${service.id}`).set(auth).send({ titleEn: "Tax Services" });
        expect(renamed.body.slug).toBe("tax-advisory");

        const cleared = await request(app).put(`/api/services/${service.id}`).set(auth).send({ slug: "" });
        expect(cleared.body.slug).toBe("tax-services");
    });

});
