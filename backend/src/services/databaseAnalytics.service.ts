import crypto from "crypto";
import { Prisma } from "@prisma/client";
import { prisma } from "../config/database";
import { env } from "../config/env";
import type { AnalyticsDateRange } from "../validation/analytics.validation";
import { timestampsFor, type AnalyticsHealth, type AnalyticsOverview } from "./umami.service";

/**
 * Visitor analytics kept in the KBS database, for hosts that cannot run Umami.
 * Enabled with ANALYTICS_STORAGE=database. It accepts the same browser payload
 * and returns the same reports as the Umami service.
 */
export const databaseAnalyticsEnabled = () =>
    process.env.ANALYTICS_STORAGE?.trim().toLowerCase() === "database";

const VISIT_TIMEOUT_MS = 30 * 60_000;
const ACTIVE_WINDOW_MS = 5 * 60_000;
const RETENTION_DAYS = 366;
const DAY_MS = 86_400_000;
const DEFAULT_RANGE: AnalyticsDateRange = { startDate: "29daysAgo", endDate: "today" };

const BOT = /bot|crawl|spider|slurp|preview|headless|lighthouse|monitor|uptime|cron-job|curl|wget|python|axios|node/i;

export const isBot = (userAgent: string) => !userAgent || BOT.test(userAgent);

export const deviceOf = (userAgent: string) => {
    if (/iPad|Tablet|Android(?!.*Mobile)/i.test(userAgent)) return "tablet";
    return /Mobi|iPhone|iPod|Android/i.test(userAgent) ? "mobile" : "desktop";
};

export const browserOf = (userAgent: string) => {
    if (/Edg(e|A|iOS)?\//.test(userAgent)) return "Edge";
    if (/SamsungBrowser/.test(userAgent)) return "Samsung Internet";
    if (/OPR\/|Opera/.test(userAgent)) return "Opera";
    if (/FBAN|FBAV/.test(userAgent)) return "Facebook";
    if (/Instagram/.test(userAgent)) return "Instagram";
    if (/Firefox|FxiOS/.test(userAgent)) return "Firefox";
    if (/Chrome|CriOS/.test(userAgent)) return "Chrome";
    return /Safari/.test(userAgent) ? "Safari" : "Other";
};

const referrerHost = (referrer: string | undefined, ownHost: string) => {
    if (!referrer) return null;
    try {
        const host = new URL(referrer).hostname.replace(/^www\./, "").toLowerCase();
        return host && host !== ownHost.replace(/^www\./, "").toLowerCase() ? host.slice(0, 255) : null;
    } catch {
        return null;
    }
};

export interface CollectedEvent {
    url: string;
    name?: string;
    referrer?: string;
    ip: string;
    userAgent: string;
    host: string;
    country?: string;
}

export const recordEvent = async (event: CollectedEvent) => {
    if (isBot(event.userAgent)) return;
    // Query strings may contain personal data, so only the path is kept.
    const path = event.url.split(/[?#]/, 1)[0].slice(0, 300);
    if (!path.startsWith("/") || /^\/admin(\/|$)/.test(path)) return;

    const now = new Date();
    const visitorId = crypto
        .createHmac("sha256", env.JWT_SECRET)
        .update(`analytics|${now.toISOString().slice(0, 7)}|${event.ip}|${event.userAgent}`)
        .digest("hex")
        .slice(0, 32);
    const recent = await prisma.analyticsEvent.findFirst({
        where: { visitorId, createdAt: { gte: new Date(now.getTime() - VISIT_TIMEOUT_MS) } },
        orderBy: { createdAt: "desc" },
        select: { visitId: true }
    });
    const country = event.country?.toUpperCase();

    await prisma.analyticsEvent.create({
        data: {
            createdAt: now,
            visitorId,
            visitId: recent?.visitId ?? crypto.randomUUID(),
            name: event.name ?? null,
            path,
            referrer: referrerHost(event.referrer, event.host),
            // XX (unknown) and T1 (Tor) are Cloudflare codes, not countries.
            country: country && /^[A-Z]{2}$/.test(country) && country !== "XX" ? country : null,
            device: deviceOf(event.userAgent),
            browser: browserOf(event.userAgent)
        },
        select: { id: true }
    });
};

export const deleteOldEvents = async () =>
    prisma.analyticsEvent.deleteMany({
        where: { createdAt: { lt: new Date(Date.now() - RETENTION_DAYS * DAY_MS) } }
    });

const inRange = (range: AnalyticsDateRange) => {
    const { startAt, endAt } = timestampsFor(range);
    return Prisma.sql`"createdAt" >= ${new Date(startAt)}::timestamp AND "createdAt" <= ${new Date(endAt)}::timestamp`;
};

const countryNames = new Intl.DisplayNames(["en"], { type: "region" });

interface GroupRow {
    label: string | null;
    views: number;
    users: number;
    sessions: number;
}

const groupBy = (
    column: "path" | "referrer" | "country" | "device" | "browser" | "name",
    range: AnalyticsDateRange,
    limit = 10
) => {
    const field = Prisma.raw(`"${column}"`);
    const kind = column === "name" ? Prisma.sql`"name" IS NOT NULL` : Prisma.sql`"name" IS NULL`;
    return prisma.$queryRaw<GroupRow[]>`
        SELECT ${field} AS label,
               count(*)::int AS views,
               count(DISTINCT "visitorId")::int AS users,
               count(DISTINCT "visitId")::int AS sessions
        FROM "AnalyticsEvent"
        WHERE ${inRange(range)} AND ${kind}
        GROUP BY 1
        ORDER BY ${column === "path" || column === "name" ? Prisma.sql`views` : Prisma.sql`sessions`} DESC, 1
        LIMIT ${limit}
    `;
};

const activeUsers = async () => {
    const [row] = await prisma.$queryRaw<Array<{ users: number }>>`
        SELECT count(DISTINCT "visitorId")::int AS users
        FROM "AnalyticsEvent"
        WHERE "createdAt" >= ${new Date(Date.now() - ACTIVE_WINDOW_MS)}::timestamp
    `;
    return row.users;
};

export const databaseAnalyticsService = {
    async getOverview(range: AnalyticsDateRange = DEFAULT_RANGE): Promise<AnalyticsOverview> {
        const [[totals], trafficOverTime, active] = await Promise.all([
            prisma.$queryRaw<Array<{ users: number; sessions: number; pageViews: number; bounces: number; seconds: number }>>`
                WITH visits AS (
                    SELECT "visitId", count(*) AS views,
                           extract(epoch FROM max("createdAt") - min("createdAt")) AS seconds
                    FROM "AnalyticsEvent"
                    WHERE ${inRange(range)} AND "name" IS NULL
                    GROUP BY 1
                )
                SELECT (SELECT count(DISTINCT "visitorId") FROM "AnalyticsEvent"
                        WHERE ${inRange(range)} AND "name" IS NULL)::int AS users,
                       count(*)::int AS sessions,
                       coalesce(sum(views), 0)::int AS "pageViews",
                       (count(*) FILTER (WHERE views = 1))::int AS bounces,
                       coalesce(sum(seconds), 0)::float8 AS seconds
                FROM visits
            `,
            prisma.$queryRaw<AnalyticsOverview["trafficOverTime"]>`
                SELECT to_char("createdAt", 'YYYY-MM-DD') AS date,
                       count(DISTINCT "visitorId")::int AS users,
                       count(DISTINCT "visitId")::int AS sessions,
                       count(*)::int AS "pageViews"
                FROM "AnalyticsEvent"
                WHERE ${inRange(range)} AND "name" IS NULL
                GROUP BY 1
                ORDER BY 1
            `,
            activeUsers()
        ]);
        const { users, sessions, pageViews, bounces, seconds } = totals;
        const bounceRate = sessions > 0 ? bounces / sessions : 0;
        return {
            users,
            // Visitor hashes change monthly, so "new" cannot be known (same as Umami).
            newUsers: 0,
            activeUsers: active,
            sessions,
            pageViews,
            engagementRate: sessions > 0 ? 1 - bounceRate : 0,
            averageSessionDuration: sessions > 0 ? seconds / sessions : 0,
            bounceRate,
            trafficOverTime
        };
    },

    async getPages(range: AnalyticsDateRange = DEFAULT_RANGE) {
        const rows = await groupBy("path", range);
        return {
            pages: rows.map((row) => ({
                path: row.label ?? "",
                title: row.label ?? "",
                pageViews: row.views,
                users: row.users
            }))
        };
    },

    async getSources(range: AnalyticsDateRange = DEFAULT_RANGE) {
        const rows = await groupBy("referrer", range);
        return {
            sources: rows.map((row) => ({
                source: row.label ?? "",
                medium: row.label ? "referral" : "direct",
                sessions: row.sessions,
                users: row.users
            }))
        };
    },

    async getCountries(range: AnalyticsDateRange = DEFAULT_RANGE) {
        const rows = await groupBy("country", range);
        return {
            countries: rows.map((row) => ({
                country: row.label ? countryNames.of(row.label) ?? row.label : "Unknown",
                users: row.users,
                sessions: row.sessions
            }))
        };
    },

    async getDevices(range: AnalyticsDateRange = DEFAULT_RANGE) {
        const rows = await groupBy("device", range);
        return {
            devices: (["desktop", "mobile", "tablet"] as const).map((device) => {
                const row = rows.find((item) => item.label === device);
                return { device, users: row?.users ?? 0, sessions: row?.sessions ?? 0 };
            })
        };
    },

    async getBrowsers(range: AnalyticsDateRange = DEFAULT_RANGE) {
        const rows = await groupBy("browser", range);
        return {
            browsers: rows.map((row) => ({ browser: row.label ?? "Unknown", users: row.users, sessions: row.sessions }))
        };
    },

    async getEvents(range: AnalyticsDateRange = DEFAULT_RANGE) {
        const rows = await groupBy("name", range, 20);
        return {
            events: rows.map((row) => ({ event: row.label ?? "", eventCount: row.views, users: row.users }))
        };
    },

    async getRealtime() {
        const [active, topActivePages] = await Promise.all([
            activeUsers(),
            prisma.$queryRaw<Array<{ page: string; activeUsers: number }>>`
                SELECT "path" AS page, count(DISTINCT "visitorId")::int AS "activeUsers"
                FROM "AnalyticsEvent"
                WHERE "createdAt" >= ${new Date(Date.now() - ACTIVE_WINDOW_MS)}::timestamp AND "name" IS NULL
                GROUP BY 1
                ORDER BY 2 DESC, 1
                LIMIT 10
            `
        ]);
        return { activeUsers: active, topActivePages };
    },

    async getHealth(_force = false): Promise<AnalyticsHealth> {
        let apiReachable = true;
        try {
            await prisma.analyticsEvent.findFirst({ select: { id: true } });
        } catch {
            apiReachable = false;
        }
        return {
            umamiConfigured: true,
            urlConfigured: true,
            websiteIdConfigured: true,
            authentication: "success",
            apiReachable,
            lastCheck: new Date().toISOString(),
            errors: apiReachable ? [] : ["The analytics database is unavailable."]
        };
    }
};
