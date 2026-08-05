import type { Express } from "express";
import request from "supertest";

describe("Admin analytics API", () => {
    let app: Express;
    let signToken: typeof import("../src/utils/jwt").signToken;
    let umamiService: typeof import("../src/services/umami.service").umamiService;
    let token: string;
    const originalUmamiEnv = {
        UMAMI_URL: process.env.UMAMI_URL,
        UMAMI_WEBSITE_ID: process.env.UMAMI_WEBSITE_ID,
        UMAMI_API_KEY: process.env.UMAMI_API_KEY,
        UMAMI_USERNAME: process.env.UMAMI_USERNAME,
        UMAMI_PASSWORD: process.env.UMAMI_PASSWORD
    };

    beforeAll(() => {
        delete process.env.UMAMI_URL;
        delete process.env.UMAMI_WEBSITE_ID;
        delete process.env.UMAMI_API_KEY;
        delete process.env.UMAMI_USERNAME;
        delete process.env.UMAMI_PASSWORD;
        jest.resetModules();
        app = require("../src/app").default;
        signToken = require("../src/utils/jwt").signToken;
        umamiService = require("../src/services/umami.service").umamiService;
        token = signToken({
            id: 1,
            email: "analytics-test@example.com",
            roleId: 1,
            role: "SUPER_ADMIN"
        });
    });

    afterAll(() => {
        for (const [key, value] of Object.entries(originalUmamiEnv)) {
            if (value === undefined) delete process.env[key];
            else process.env[key] = value;
        }
    });

    it.each([
        "overview",
        "pages",
        "sources",
        "countries",
        "devices",
        "browsers",
        "events",
        "realtime",
        "health"
    ])(
        "protects GET /api/admin/analytics/%s",
        async (endpoint) => {
            const response = await request(app).get(`/api/admin/analytics/${endpoint}`);
            expect(response.status).toBe(401);
        }
    );

    it("rejects authenticated admins without the SUPER_ADMIN role", async () => {
        const adminToken = signToken({
            id: 2,
            email: "admin@example.com",
            roleId: 2,
            role: "ADMIN"
        });

        const response = await request(app)
            .get("/api/admin/analytics/overview")
            .set("Authorization", `Bearer ${adminToken}`);

        expect(response.status).toBe(403);
        expect(response.body).toEqual({ message: "Forbidden: insufficient permissions" });
    });

    it("returns a controlled error when Analytics is not configured", async () => {
        const response = await request(app)
            .get("/api/admin/analytics/overview")
            .set("Authorization", `Bearer ${token}`);

        expect(response.status).toBe(503);
        expect(response.body).toEqual({ message: "Umami is not configured" });
    });

    it.each([
        "?startDate=invalid&endDate=2026-08-04",
        "?startDate=2026-08-04",
        "?startDate=2026-08-05&endDate=2026-08-04",
        "?startDate=2025-01-01&endDate=2026-08-04",
        "?startDate=2000-01-01&endDate=2000-01-02",
        "?unexpected=value"
    ])("validates analytics date filters: %s", async (query) => {
        const response = await request(app)
            .get(`/api/admin/analytics/overview${query}`)
            .set("Authorization", `Bearer ${token}`);

        expect(response.status).toBe(400);
        expect(response.body.message).toEqual(expect.any(String));
    });

    it("accepts a valid explicit analytics date range", async () => {
        const response = await request(app)
            .get("/api/admin/analytics/overview?startDate=2026-08-01&endDate=2026-08-04")
            .set("Authorization", `Bearer ${token}`);

        // Validation succeeded and execution reached the deliberately
        // unconfigured Analytics service used by this test suite.
        expect(response.status).toBe(503);
        expect(response.body).toEqual({ message: "Umami is not configured" });
    });

    it("returns event reports and passes the validated date range to the service", async () => {
        const getEvents = jest.spyOn(umamiService, "getEvents").mockResolvedValueOnce({
            events: [{ event: "page_view", eventCount: 12, users: 4 }]
        });

        const response = await request(app)
            .get("/api/admin/analytics/events?startDate=2026-08-01&endDate=2026-08-04")
            .set("Authorization", `Bearer ${token}`);

        expect(response.status).toBe(200);
        expect(response.body).toEqual({
            events: [{ event: "page_view", eventCount: 12, users: 4 }]
        });
        expect(getEvents).toHaveBeenCalledWith({
            startDate: "2026-08-01",
            endDate: "2026-08-04"
        });
    });

    it.each(["realtime", "health"])(
        "rejects unexpected query parameters for %s",
        async (endpoint) => {
            const response = await request(app)
                .get(`/api/admin/analytics/${endpoint}?unexpected=value`)
                .set("Authorization", `Bearer ${token}`);

            expect(response.status).toBe(400);
        }
    );

    it("returns a protected, non-secret diagnostic when configuration is missing", async () => {
        const response = await request(app)
            .get("/api/admin/analytics/health")
            .set("Authorization", `Bearer ${token}`);

        expect(response.status).toBe(503);
        expect(response.body).toMatchObject({
            umamiConfigured: false,
            urlConfigured: false,
            websiteIdConfigured: false,
            authentication: "not_configured",
            apiReachable: false
        });
        expect(response.body.lastCheck).toEqual(expect.any(String));
        expect(response.body.errors).toEqual(expect.any(Array));
        expect(JSON.stringify(response.body)).not.toContain("UMAMI_PASSWORD");
    });
});
