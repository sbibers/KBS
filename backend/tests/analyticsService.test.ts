import fs from "fs";
import os from "os";
import path from "path";
import type { BetaAnalyticsDataClient } from "@google-analytics/data";
import { AnalyticsService } from "../src/services/analytics.service";

const asClient = (value: unknown) => value as BetaAnalyticsDataClient;

describe("AnalyticsService integration boundary", () => {
    let testDirectory: string;
    let credentialsPath: string;

    beforeEach(() => {
        testDirectory = fs.mkdtempSync(path.join(os.tmpdir(), "kbs-analytics-test-"));
        credentialsPath = path.join(testDirectory, "service-account.json");
        fs.writeFileSync(credentialsPath, JSON.stringify({
            client_email: "analytics-test@example.test",
            private_key: "test-private-key"
        }));
    });

    afterEach(() => {
        jest.restoreAllMocks();
        fs.rmSync(testDirectory, { recursive: true, force: true });
    });

    const createClient = ({
        reportResult = [{}],
        reportError,
        authenticationError
    }: {
        reportResult?: unknown[];
        reportError?: unknown;
        authenticationError?: unknown;
    } = {}) => {
        const getAccessToken = authenticationError
            ? jest.fn().mockRejectedValue(authenticationError)
            : jest.fn().mockResolvedValue("test-access-token");
        const runReport = reportError
            ? jest.fn().mockRejectedValue(reportError)
            : jest.fn().mockResolvedValue(reportResult);
        const runRealtimeReport = jest.fn().mockResolvedValue([{}]);
        const client = {
            auth: {
                getClient: jest.fn().mockResolvedValue({ getAccessToken })
            },
            runReport,
            runRealtimeReport
        };

        return { client: asClient(client), runReport, runRealtimeReport };
    };

    it("authenticates and reaches the Data API in the health diagnostic", async () => {
        const fake = createClient();
        const service = new AnalyticsService({
            propertyId: "123456789",
            credentialsPath,
            clientFactory: () => fake.client
        });

        const health = await service.getHealth(true);

        expect(health).toMatchObject({
            googleAnalyticsConfigured: true,
            credentialsFound: true,
            propertyIdConfigured: true,
            authentication: "success",
            apiReachable: true,
            errors: []
        });
        expect(health.lastCheck).toEqual(expect.any(String));
        expect(fake.runReport).toHaveBeenCalledWith(expect.objectContaining({
            property: "properties/123456789",
            metrics: [{ name: "activeUsers" }]
        }));
    });

    it("reports invalid credentials without exposing the underlying secret or crashing", async () => {
        const secret = "PRIVATE_KEY_SHOULD_NEVER_APPEAR";
        const authenticationError = Object.assign(new Error(secret), { code: "UNAUTHENTICATED" });
        const fake = createClient({ authenticationError });
        const errorLog = jest.spyOn(console, "error").mockImplementation(() => undefined);
        const service = new AnalyticsService({
            propertyId: "123456789",
            credentialsPath,
            clientFactory: () => fake.client
        });

        const health = await service.getHealth(true);
        const logged = errorLog.mock.calls.flat().join(" ");

        expect(health.authentication).toBe("failed");
        expect(health.apiReachable).toBe(false);
        expect(health.errors.join(" ")).not.toContain(secret);
        expect(logged).not.toContain(secret);
        expect(logged).toContain("UNAUTHENTICATED");
    });

    it("distinguishes an invalid Property ID from successful authentication", async () => {
        const fake = createClient();
        const service = new AnalyticsService({
            propertyId: "not-a-property",
            credentialsPath,
            clientFactory: () => fake.client
        });

        const health = await service.getHealth(true);

        expect(health.propertyIdConfigured).toBe(true);
        expect(health.authentication).toBe("success");
        expect(health.apiReachable).toBe(false);
        expect(health.errors).toContain("Google Analytics Property ID is invalid.");
        await expect(service.getOverview()).rejects.toMatchObject({
            statusCode: 503,
            message: "Google Analytics Property ID is invalid"
        });
    });

    it("handles a valid-looking but inaccessible Property ID as a controlled API failure", async () => {
        const apiError = Object.assign(new Error("property detail must stay server-side"), {
            code: "PERMISSION_DENIED"
        });
        const fake = createClient({ reportError: apiError });
        jest.spyOn(console, "error").mockImplementation(() => undefined);
        const service = new AnalyticsService({
            propertyId: "999999999",
            credentialsPath,
            clientFactory: () => fake.client
        });

        const health = await service.getHealth(true);

        expect(health.authentication).toBe("success");
        expect(health.apiReachable).toBe(false);
        expect(health.errors.join(" ")).toContain("Property ID is inaccessible");
    });

    it("handles a missing credentials file with a controlled configuration error", async () => {
        const service = new AnalyticsService({
            propertyId: "123456789",
            credentialsPath: path.join(testDirectory, "missing.json")
        });

        const health = await service.getHealth(true);

        expect(health.credentialsFound).toBe(false);
        expect(health.authentication).toBe("not_configured");
        expect(health.apiReachable).toBe(false);
        await expect(service.getOverview()).rejects.toMatchObject({
            statusCode: 503,
            message: "Google Analytics credentials are unavailable"
        });
    });

    it("returns stable empty responses for an Analytics property with no data", async () => {
        const fake = createClient({ reportResult: [{ rows: [] }] });
        const service = new AnalyticsService({
            propertyId: "123456789",
            credentialsPath,
            clientFactory: () => fake.client
        });
        const range = { startDate: "2026-08-01", endDate: "2026-08-04" };

        await expect(service.getOverview(range)).resolves.toEqual({
            users: 0,
            newUsers: 0,
            activeUsers: 0,
            sessions: 0,
            pageViews: 0,
            engagementRate: 0,
            averageSessionDuration: 0,
            bounceRate: 0,
            trafficOverTime: []
        });
        await expect(service.getPages(range)).resolves.toEqual({ pages: [] });
        await expect(service.getBrowsers(range)).resolves.toEqual({ browsers: [] });
        await expect(service.getEvents(range)).resolves.toEqual({ events: [] });
    });

    it("sends event report requests with the validated date range and maps the response", async () => {
        const fake = createClient({
            reportResult: [{
                rows: [{
                    dimensionValues: [{ value: "contact_form_submit" }],
                    metricValues: [{ value: "7" }, { value: "3" }]
                }]
            }]
        });
        const service = new AnalyticsService({
            propertyId: "123456789",
            credentialsPath,
            clientFactory: () => fake.client
        });
        const range = { startDate: "2026-08-01", endDate: "2026-08-04" };

        await expect(service.getEvents(range)).resolves.toEqual({
            events: [{ event: "contact_form_submit", eventCount: 7, users: 3 }]
        });
        expect(fake.runReport).toHaveBeenCalledWith(expect.objectContaining({
            property: "properties/123456789",
            dateRanges: [range],
            dimensions: [{ name: "eventName" }],
            metrics: [{ name: "eventCount" }, { name: "activeUsers" }]
        }));
    });
});
