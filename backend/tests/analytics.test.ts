import type { Express } from "express";
import request from "supertest";

describe("Admin analytics API", () => {
    let app: Express;
    let signToken: typeof import("../src/utils/jwt").signToken;
    let analyticsService: typeof import("../src/services/analytics.service").analyticsService;
    let token: string;
    const originalPropertyId = process.env.GA_PROPERTY_ID;

    beforeAll(() => {
        delete process.env.GA_PROPERTY_ID;
        jest.resetModules();
        app = require("../src/app").default;
        signToken = require("../src/utils/jwt").signToken;
        analyticsService = require("../src/services/analytics.service").analyticsService;
        token = signToken({
            id: 1,
            email: "analytics-test@example.com",
            roleId: 1,
            role: "SUPER_ADMIN"
        });
    });

    afterAll(() => {
        if (originalPropertyId === undefined) delete process.env.GA_PROPERTY_ID;
        else process.env.GA_PROPERTY_ID = originalPropertyId;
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

    it("returns a controlled error when Analytics is not configured", async () => {
        const response = await request(app)
            .get("/api/admin/analytics/overview")
            .set("Authorization", `Bearer ${token}`);

        expect(response.status).toBe(503);
        expect(response.body).toEqual({ message: "Google Analytics is not configured" });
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
        expect(response.body).toEqual({ message: "Google Analytics is not configured" });
    });

    it("returns event reports and passes the validated date range to the service", async () => {
        const getEvents = jest.spyOn(analyticsService, "getEvents").mockResolvedValueOnce({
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
            googleAnalyticsConfigured: false,
            credentialsFound: false,
            propertyIdConfigured: false,
            authentication: "not_configured",
            apiReachable: false
        });
        expect(response.body.lastCheck).toEqual(expect.any(String));
        expect(response.body.errors).toEqual(expect.any(Array));
        expect(JSON.stringify(response.body)).not.toContain("private_key");
    });
});
