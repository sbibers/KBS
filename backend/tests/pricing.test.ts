import request from "supertest";
import app from "../src/app";
import { prisma, resetDatabase } from "./helpers/db";
import { createEditorAdmin, createSuperAdmin } from "./helpers/fixtures";
import { resolvePricingCountry } from "../src/services/pricing.service";
import { env } from "../src/config/env";

const originalDetectionMode = env.COUNTRY_DETECTION_MODE;
const originalDevelopmentCountry = env.DEV_COUNTRY_CODE;

beforeEach(async () => {
    env.COUNTRY_DETECTION_MODE = "development";
    env.DEV_COUNTRY_CODE = "SA";
    await resetDatabase();
});
afterAll(async () => {
    env.COUNTRY_DETECTION_MODE = originalDetectionMode;
    env.DEV_COUNTRY_CODE = originalDevelopmentCountry;
    await prisma.$disconnect();
});

const createMarket = async (countryCode: string, currencyCode: string, order = 0, isDefault = false) => {
    const market = await prisma.pricingMarket.create({
        data: {
            countryCode,
            countryNameEn: countryCode === "SA" ? "Saudi Arabia" : "Iraq",
            countryNameAr: countryCode === "SA" ? "السعودية" : "العراق",
            currencyCode,
            displayOrder: order,
            isDefault
        }
    });
    const group = await prisma.pricingPackageGroup.create({
        data: { marketId: market.id, code: "ACCOUNTING", titleEn: "Accounting", titleAr: "المحاسبة" }
    });
    return { market, group };
};

const packageBody = (groupId: number) => ({
    groupId,
    nameEn: "Starter",
    nameAr: "المبتدئة",
    currencyCode: "SAR",
    monthlyPrice: "750.00",
    displayOrder: 2,
    isActive: true,
    features: [{ type: "INCLUDED", textEn: "Bookkeeping", textAr: "مسك الدفاتر", displayOrder: 0, isActive: true }]
});

describe("public pricing", () => {
    it("returns automatically detected Saudi and Iraqi records with their actual currencies", async () => {
        const sa = await createMarket("SA", "SAR", 0, true);
        const iq = await createMarket("IQ", "USD", 1);
        await prisma.pricingPackage.create({ data: { groupId: sa.group.id, nameEn: "Saudi", nameAr: "سعودية", currencyCode: "SAR", monthlyPrice: "750" } });
        await prisma.pricingPackage.create({ data: { groupId: iq.group.id, nameEn: "Iraq", nameAr: "عراقية", currencyCode: "USD", monthlyPrice: "200" } });

        const saResponse = await request(app).get("/api/packages").set("CF-IPCountry", "IQ");
        env.COUNTRY_DETECTION_MODE = "production";
        const iqResponse = await request(app).get("/api/packages").set("CF-IPCountry", "IQ");

        expect(saResponse.status).toBe(200);
        expect(saResponse.body.countryCode).toBe("SA");
        expect(saResponse.body.groups[0].packages[0].currencyCode).toBe("SAR");
        expect(iqResponse.status).toBe(200);
        expect(iqResponse.body.countryCode).toBe("IQ");
        expect(iqResponse.body.groups[0].packages[0].currencyCode).toBe("USD");
    });

    it("hides inactive data and respects package display order", async () => {
        const { group } = await createMarket("SA", "SAR", 0, true);
        await prisma.pricingPackage.createMany({ data: [
            { groupId: group.id, nameEn: "Later", nameAr: "لاحق", currencyCode: "SAR", monthlyPrice: "20", displayOrder: 2 },
            { groupId: group.id, nameEn: "First", nameAr: "أول", currencyCode: "SAR", monthlyPrice: "10", displayOrder: 1 },
            { groupId: group.id, nameEn: "Hidden", nameAr: "مخفي", currencyCode: "SAR", monthlyPrice: "1", displayOrder: 0, isActive: false }
        ] });

        const response = await request(app).get("/api/packages");
        expect(response.status).toBe(200);
        expect(response.body.groups[0].packages.map((item: { nameEn: string }) => item.nameEn)).toEqual(["First", "Later"]);
    });

    it("rejects manual country query parameters and returns no market for unsupported detection", async () => {
        await createMarket("SA", "SAR", 0, true);
        expect((await request(app).get("/api/packages?country=SA")).status).toBe(400);
        env.COUNTRY_DETECTION_MODE = "production";
        const location = await request(app).get("/api/packages/location").set("CF-IPCountry", "JO");
        expect(location.status).toBe(200);
        expect(location.body).toEqual(expect.objectContaining({
            countryCode: null,
            detectedCountryCode: "JO",
            source: "unsupported",
            detectedCountrySupported: false
        }));
        expect((await request(app).get("/api/packages").set("CF-IPCountry", "JO")).status).toBe(404);
    });
});

describe("country detection", () => {
    it("uses the development override only in development mode", () => {
        expect(resolvePricingCountry({
            mode: "development", developmentCountry: "IQ", cloudflareCountry: "SA",
            supportedCountries: ["SA", "IQ"]
        })).toEqual(expect.objectContaining({ countryCode: "IQ", source: "development_override" }));
    });

    it("uses Cloudflare in production and does not substitute another market for unsupported countries", () => {
        expect(resolvePricingCountry({
            mode: "production", developmentCountry: "IQ", cloudflareCountry: "SA",
            supportedCountries: ["SA", "IQ"]
        })).toEqual(expect.objectContaining({ countryCode: "SA", source: "cloudflare" }));
        expect(resolvePricingCountry({
            mode: "production", developmentCountry: "SA", cloudflareCountry: "JO",
            supportedCountries: ["SA", "IQ"]
        })).toEqual(expect.objectContaining({ countryCode: null, detectedCountryCode: "JO", source: "unsupported", detectedCountrySupported: false }));
    });
});

describe("pricing CMS security and CRUD", () => {
    it("rejects unauthenticated and non-SUPER_ADMIN package writes", async () => {
        const { group } = await createMarket("SA", "SAR", 0, true);
        expect((await request(app).post("/api/packages/admin/packages").send(packageBody(group.id))).status).toBe(401);
        expect((await request(app).put("/api/packages/admin/packages/1").send({ monthlyPrice: "1.00" })).status).toBe(401);
        expect((await request(app).delete("/api/packages/admin/packages/1")).status).toBe(401);
        const { token } = await createEditorAdmin();
        expect((await request(app).post("/api/packages/admin/packages").set("Authorization", `Bearer ${token}`).send(packageBody(group.id))).status).toBe(403);
        expect((await request(app).put("/api/packages/admin/packages/1").set("Authorization", `Bearer ${token}`).send({ monthlyPrice: "1.00" })).status).toBe(403);
    });

    it("allows complete package CRUD, feature synchronization, ordering, activation, and auditing", async () => {
        const { group } = await createMarket("SA", "SAR", 0, true);
        const { token } = await createSuperAdmin();
        const created = await request(app).post("/api/packages/admin/packages")
            .set("Authorization", `Bearer ${token}`).send(packageBody(group.id));
        expect(created.status).toBe(201);
        expect(created.body.features).toHaveLength(1);

        const updated = await request(app).put(`/api/packages/admin/packages/${created.body.id}`)
            .set("Authorization", `Bearer ${token}`).send({
                monthlyPrice: "900.50", displayOrder: 0, isActive: false,
                features: [{ id: created.body.features[0].id, type: "INCLUDED", textEn: "Updated", textAr: "محدث", displayOrder: 1, isActive: true },
                    { type: "NOT_INCLUDED", textEn: "Audit", textAr: "التدقيق", displayOrder: 2, isActive: true }]
            });
        expect(updated.status).toBe(200);
        expect(updated.body.monthlyPrice).toBe("900.5");
        expect(updated.body.features).toHaveLength(2);

        const publicResponse = await request(app).get("/api/packages");
        expect(publicResponse.body.groups[0].packages).toHaveLength(0);

        const config = await request(app).get("/api/packages/admin/config").set("Authorization", `Bearer ${token}`);
        expect(config.status).toBe(200);
        expect(config.body[0].groups[0].packages[0].features).toHaveLength(2);

        const deleted = await request(app).delete(`/api/packages/admin/packages/${created.body.id}`)
            .set("Authorization", `Bearer ${token}`);
        expect(deleted.status).toBe(200);
        expect(await prisma.pricingPackage.count()).toBe(0);
        expect(await prisma.auditLog.count({ where: { tableName: "PRICING_PACKAGE" } })).toBe(3);
    });

    it("validates package money, currency, and bilingual fields", async () => {
        const { group } = await createMarket("SA", "SAR", 0, true);
        const { token } = await createSuperAdmin();
        const response = await request(app).post("/api/packages/admin/packages")
            .set("Authorization", `Bearer ${token}`)
            .send({ ...packageBody(group.id), nameAr: "", currencyCode: "RIYAL", monthlyPrice: "-1.999" });
        expect(response.status).toBe(400);
        expect(await prisma.pricingPackage.count()).toBe(0);
        expect((await request(app).put("/api/packages/admin/packages/not-an-id")
            .set("Authorization", `Bearer ${token}`).send({ monthlyPrice: "1.00" })).status).toBe(400);
    });

    it("updates market/group metadata and manages country content with nested items", async () => {
        const { market, group } = await createMarket("SA", "SAR", 0, true);
        const { token } = await createSuperAdmin();
        expect((await request(app).put(`/api/packages/admin/markets/${market.id}`)
            .set("Authorization", `Bearer ${token}`).send({ countryNameEn: "Kingdom of Saudi Arabia" })).status).toBe(200);
        expect((await request(app).put(`/api/packages/admin/groups/${group.id}`)
            .set("Authorization", `Bearer ${token}`).send({ annualDiscountPercent: "9.00" })).status).toBe(200);
        const content = await request(app).post(`/api/packages/admin/markets/${market.id}/content`)
            .set("Authorization", `Bearer ${token}`).send({
                type: "NOTE", titleEn: "Note", titleAr: "ملاحظة",
                items: [{ textEn: "English item", textAr: "عنصر عربي", displayOrder: 0 }]
            });
        expect(content.status).toBe(201);
        expect(content.body.items).toHaveLength(1);
        expect((await request(app).put(`/api/packages/admin/content/${content.body.id}`)
            .set("Authorization", `Bearer ${token}`).send({ bodyEn: "Updated", bodyAr: "محدث", items: [] })).status).toBe(200);
        expect((await request(app).delete(`/api/packages/admin/content/${content.body.id}`)
            .set("Authorization", `Bearer ${token}`)).status).toBe(200);
    });
});
