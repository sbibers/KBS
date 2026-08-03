import type { Express } from "express";
import request from "supertest";

describe("Admin analytics API", () => {
    let app: Express;
    let signToken: typeof import("../src/utils/jwt").signToken;
    const originalPropertyId = process.env.GA_PROPERTY_ID;

    beforeAll(() => {
        delete process.env.GA_PROPERTY_ID;
        jest.resetModules();
        app = require("../src/app").default;
        signToken = require("../src/utils/jwt").signToken;
    });

    afterAll(() => {
        if (originalPropertyId === undefined) delete process.env.GA_PROPERTY_ID;
        else process.env.GA_PROPERTY_ID = originalPropertyId;
    });

    it.each(["overview", "pages", "sources", "countries", "devices", "realtime"])(
        "protects GET /api/admin/analytics/%s",
        async (endpoint) => {
            const response = await request(app).get(`/api/admin/analytics/${endpoint}`);
            expect(response.status).toBe(401);
        }
    );

    it("returns a controlled error when Analytics is not configured", async () => {
        const token = signToken({
            id: 1,
            email: "analytics-test@example.com",
            roleId: 1,
            role: "SUPER_ADMIN"
        });

        const response = await request(app)
            .get("/api/admin/analytics/overview")
            .set("Authorization", `Bearer ${token}`);

        expect(response.status).toBe(503);
        expect(response.body).toEqual({ message: "Google Analytics is not configured" });
    });
});
