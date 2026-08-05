import { UmamiService } from "../src/services/umami.service";

const websiteId = "11111111-1111-4111-8111-111111111111";

const jsonResponse = (body: unknown, status = 200) => ({
    ok: status >= 200 && status < 300,
    status,
    json: async () => body
}) as Response;

const fetchFrom = (
    handler: (url: URL, init?: RequestInit) => Response | Promise<Response>
) => jest.fn((input: URL | RequestInfo, init?: RequestInit) =>
    Promise.resolve(handler(new URL(String(input)), init))) as unknown as typeof fetch;

describe("UmamiService integration boundary", () => {
    afterEach(() => jest.restoreAllMocks());

    it("authenticates with an API key and reaches the configured website", async () => {
        const fetchImpl = fetchFrom((_url, init) => {
            expect((init?.headers as Record<string, string>)["x-umami-api-key"]).toBe("test-api-key");
            return jsonResponse({ id: websiteId });
        });
        const service = new UmamiService({
            baseUrl: "http://umami:3000",
            websiteId,
            apiKey: "test-api-key",
            fetchImpl
        });

        await expect(service.getHealth(true)).resolves.toMatchObject({
            umamiConfigured: true,
            urlConfigured: true,
            websiteIdConfigured: true,
            authentication: "success",
            apiReachable: true,
            errors: []
        });
    });

    it("logs into self-hosted Umami and maps overview data", async () => {
        const fetchImpl = fetchFrom((url, init) => {
            if (url.pathname === "/api/auth/login") {
                expect(init?.body).toBe(JSON.stringify({ username: "reporter", password: "secret" }));
                return jsonResponse({ token: "bearer-token" });
            }
            expect((init?.headers as Record<string, string>).Authorization).toBe("Bearer bearer-token");
            if (url.pathname.endsWith("/stats")) {
                return jsonResponse({ pageviews: 20, visitors: 8, visits: 10, bounces: 3, totaltime: 500 });
            }
            if (url.pathname.endsWith("/pageviews")) {
                return jsonResponse({
                    pageviews: [{ x: "2026-08-01T00:00:00Z", y: 20 }],
                    sessions: [{ x: "2026-08-01T00:00:00Z", y: 10 }]
                });
            }
            if (url.pathname.endsWith("/active")) return jsonResponse({ visitors: 2 });
            throw new Error(`Unexpected URL: ${url}`);
        });
        const service = new UmamiService({
            baseUrl: "http://umami:3000",
            websiteId,
            username: "reporter",
            password: "secret",
            fetchImpl
        });

        await expect(service.getOverview({ startDate: "2026-08-01", endDate: "2026-08-04" }))
            .resolves.toEqual({
                users: 8,
                newUsers: 0,
                activeUsers: 2,
                sessions: 10,
                pageViews: 20,
                engagementRate: 0.7,
                averageSessionDuration: 50,
                bounceRate: 0.3,
                trafficOverTime: [{
                    date: "2026-08-01",
                    users: 10,
                    sessions: 10,
                    pageViews: 20
                }]
            });
    });

    it("returns a controlled configuration error when Umami is not configured", async () => {
        const service = new UmamiService({ baseUrl: null, websiteId: null, apiKey: null });
        const health = await service.getHealth(true);

        expect(health).toMatchObject({
            umamiConfigured: false,
            urlConfigured: false,
            websiteIdConfigured: false,
            authentication: "not_configured",
            apiReachable: false
        });
        await expect(service.getOverview()).rejects.toMatchObject({
            statusCode: 503,
            message: "Umami is not configured"
        });
    });

    it("does not expose a rejected password in diagnostics or logs", async () => {
        const secret = "PASSWORD_MUST_NOT_APPEAR";
        const fetchImpl = fetchFrom(() => jsonResponse({ message: secret }, 401));
        const errorLog = jest.spyOn(console, "error").mockImplementation(() => undefined);
        const service = new UmamiService({
            baseUrl: "http://umami:3000",
            websiteId,
            username: "admin",
            password: secret,
            fetchImpl
        });

        const health = await service.getHealth(true);
        expect(health.authentication).toBe("failed");
        expect(JSON.stringify(health)).not.toContain(secret);
        expect(errorLog.mock.calls.flat().join(" ")).not.toContain(secret);
    });

    it("maps Umami event metrics using the validated date range", async () => {
        const fetchImpl = fetchFrom((url) => {
            expect(url.searchParams.get("type")).toBe("event");
            expect(Number(url.searchParams.get("startAt"))).toBe(Date.parse("2026-08-01T00:00:00.000Z"));
            return jsonResponse([
                { x: "contact_form_submit", y: 7 },
                { x: "job_application_submit", y: 3 }
            ]);
        });
        const service = new UmamiService({
            baseUrl: "http://umami:3000",
            websiteId,
            apiKey: "test-api-key",
            fetchImpl
        });

        await expect(service.getEvents({ startDate: "2026-08-01", endDate: "2026-08-04" }))
            .resolves.toEqual({
                events: [
                    { event: "contact_form_submit", eventCount: 7, users: 0 },
                    { event: "job_application_submit", eventCount: 3, users: 0 }
                ]
            });
    });

    it("normalizes Umami laptop and phone device metrics for the existing dashboard", async () => {
        const fetchImpl = fetchFrom(() => jsonResponse([
            { x: "laptop", y: 5 },
            { x: "phone", y: 3 },
            { x: "tablet", y: 2 }
        ]));
        const service = new UmamiService({
            baseUrl: "http://umami:3000",
            websiteId,
            apiKey: "test-api-key",
            fetchImpl
        });

        await expect(service.getDevices({ startDate: "2026-08-01", endDate: "2026-08-04" }))
            .resolves.toEqual({
                devices: [
                    { device: "desktop", users: 5, sessions: 5 },
                    { device: "mobile", users: 3, sessions: 3 },
                    { device: "tablet", users: 2, sessions: 2 }
                ]
            });
    });

    it("uses Umami's active visitor count for the online-now card", async () => {
        const fetchImpl = fetchFrom((url) => {
            if (url.pathname.endsWith("/active")) return jsonResponse({ visitors: 4 });
            if (url.pathname.includes("/realtime/")) {
                return jsonResponse({ totals: { visitors: 12 }, urls: { "/": 6 } });
            }
            throw new Error(`Unexpected URL: ${url}`);
        });
        const service = new UmamiService({
            baseUrl: "http://umami:3000",
            websiteId,
            apiKey: "test-api-key",
            fetchImpl
        });

        await expect(service.getRealtime()).resolves.toEqual({
            activeUsers: 4,
            topActivePages: [{ page: "/", activeUsers: 6 }]
        });
    });

    it("returns stable empty report shapes when the website has no data", async () => {
        const fetchImpl = fetchFrom((url) => {
            if (url.pathname.endsWith("/stats")) return jsonResponse({});
            if (url.pathname.endsWith("/pageviews")) return jsonResponse({ pageviews: [], sessions: [] });
            if (url.pathname.endsWith("/active")) return jsonResponse({ visitors: 0 });
            if (url.pathname.includes("/realtime/")) return jsonResponse({ totals: {}, urls: {} });
            return jsonResponse([]);
        });
        const service = new UmamiService({
            baseUrl: "http://umami:3000",
            websiteId,
            apiKey: "test-api-key",
            fetchImpl
        });

        await expect(service.getOverview()).resolves.toMatchObject({
            users: 0,
            sessions: 0,
            pageViews: 0,
            trafficOverTime: []
        });
        await expect(service.getPages()).resolves.toEqual({ pages: [] });
        await expect(service.getBrowsers()).resolves.toEqual({ browsers: [] });
        await expect(service.getEvents()).resolves.toEqual({ events: [] });
        await expect(service.getRealtime()).resolves.toEqual({ activeUsers: 0, topActivePages: [] });
    });
});
