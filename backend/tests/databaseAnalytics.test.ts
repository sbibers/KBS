import request from "supertest";
import app from "../src/app";
import { browserOf, deleteOldEvents, deviceOf } from "../src/services/databaseAnalytics.service";
import { prisma, resetDatabase } from "./helpers/db";
import { createSuperAdmin } from "./helpers/fixtures";

const CHROME = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Safari/537.36";
const IPHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1";

const send = (payload: Record<string, unknown>, agent = CHROME, country = "JO") =>
    request(app)
        .post("/api/visits/api/send")
        .set("User-Agent", agent)
        .set("CF-IPCountry", country)
        .send({ type: "event", payload });

beforeEach(async () => {
    process.env.ANALYTICS_STORAGE = "database";
    await resetDatabase();
});

afterAll(async () => {
    delete process.env.ANALYTICS_STORAGE;
    await prisma.$disconnect();
});

describe("Database analytics", () => {
    it("records visits and returns every report", async () => {
        const { token } = await createSuperAdmin();
        const report = async (name: string) => {
            const response = await request(app)
                .get(`/api/admin/analytics/${name}`)
                .set("Authorization", `Bearer ${token}`);
            expect(response.status).toBe(200);
            return response.body;
        };

        expect((await report("overview")).pageViews).toBe(0);

        await send({ url: "/?email=private@example.com", referrer: "https://www.google.com/search?q=kbs" });
        await send({ url: "/services" });
        await send({ url: "/services", name: "click_phone" });
        await send({ url: "/ar" }, IPHONE, "SA");

        expect(await report("overview")).toMatchObject({
            users: 2, sessions: 2, pageViews: 3, activeUsers: 2, bounceRate: 0.5, engagementRate: 0.5,
            trafficOverTime: [{ date: new Date().toISOString().slice(0, 10), users: 2, sessions: 2, pageViews: 3 }]
        });
        expect((await report("pages")).pages.map((page: { path: string }) => page.path).sort()).toEqual(["/", "/ar", "/services"]);
        expect((await report("sources")).sources).toEqual(expect.arrayContaining([
            expect.objectContaining({ source: "google.com", medium: "referral" }),
            expect.objectContaining({ source: "", medium: "direct" })
        ]));
        expect((await report("countries")).countries.map((row: { country: string }) => row.country).sort()).toEqual(["Jordan", "Saudi Arabia"]);
        expect((await report("devices")).devices).toEqual([
            { device: "desktop", users: 1, sessions: 1 },
            { device: "mobile", users: 1, sessions: 1 },
            { device: "tablet", users: 0, sessions: 0 }
        ]);
        expect((await report("browsers")).browsers.map((row: { browser: string }) => row.browser).sort()).toEqual(["Chrome", "Safari"]);
        expect((await report("events")).events).toEqual([{ event: "click_phone", eventCount: 1, users: 1 }]);
        expect((await report("realtime")).activeUsers).toBe(2);
        expect((await report("health")).apiReachable).toBe(true);

        const stored = JSON.stringify(await prisma.analyticsEvent.findMany({ omit: { id: true } }));
        expect(stored).not.toContain("private@example.com");
        expect(stored).not.toContain("Mozilla");
        expect(stored).not.toContain("127.0.0.1");
    });

    it("ignores bots, admin pages, and invalid payloads", async () => {
        await send({ url: "/" }, "Mozilla/5.0 (compatible; Googlebot/2.1)");
        await send({ url: "/admin/login" });
        await send({ url: "/", name: "<script>" });
        await send({ url: "https://example.com/" });
        expect((await request(app).post("/api/visits/api/send").send({})).status).toBe(204);
        expect(await prisma.analyticsEvent.count()).toBe(0);
    });

    it("stores nothing unless it is enabled", async () => {
        delete process.env.ANALYTICS_STORAGE;
        expect((await send({ url: "/" })).status).toBe(204);
        expect(await prisma.analyticsEvent.count()).toBe(0);
    });

    it("starts a new visit after 30 quiet minutes and removes data after a year", async () => {
        await send({ url: "/" });
        await prisma.analyticsEvent.updateMany({ data: { createdAt: new Date(Date.now() - 31 * 60_000) } });
        await send({ url: "/" });
        const visits = new Set((await prisma.analyticsEvent.findMany()).map((event) => event.visitId));
        expect(visits.size).toBe(2);

        await prisma.analyticsEvent.updateMany({ data: { createdAt: new Date(Date.now() - 400 * 86_400_000) } });
        await deleteOldEvents();
        expect(await prisma.analyticsEvent.count()).toBe(0);
    });

    it("recognises devices and browsers", () => {
        expect([deviceOf(IPHONE), browserOf(IPHONE)]).toEqual(["mobile", "Safari"]);
        expect(browserOf(`${CHROME} Edg/140.0`)).toBe("Edge");
        expect(deviceOf("Mozilla/5.0 (Linux; Android 15; SM-X910) Chrome/140 Safari/537.36")).toBe("tablet");
    });
});
