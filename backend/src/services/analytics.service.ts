import { BetaAnalyticsDataClient, protos } from "@google-analytics/data";
import { env } from "../config/env";
import { AppError } from "../utils/AppError";

const CACHE_TTL_MS = 60_000;
const REPORT_START_DATE = "29daysAgo";
const REPORT_END_DATE = "today";

type AnalyticsRow = protos.google.analytics.data.v1beta.IRow;

export interface TrafficPoint {
    date: string;
    users: number;
    sessions: number;
    pageViews: number;
}

export interface AnalyticsOverview {
    users: number;
    newUsers: number;
    activeUsers: number;
    sessions: number;
    pageViews: number;
    engagementRate: number;
    averageSessionDuration: number;
    bounceRate: number;
    trafficOverTime: TrafficPoint[];
}

interface CacheEntry<T> {
    value: T;
    expiresAt: number;
}

const dimensionValue = (row: AnalyticsRow, index: number) =>
    row.dimensionValues?.[index]?.value ?? "";

const metricValue = (row: AnalyticsRow, index: number) => {
    const value = Number(row.metricValues?.[index]?.value ?? 0);
    return Number.isFinite(value) ? value : 0;
};

const formatAnalyticsDate = (value: string) =>
    value.length === 8
        ? `${value.slice(0, 4)}-${value.slice(4, 6)}-${value.slice(6, 8)}`
        : value;

const publicPageFilter = () => ({
    notExpression: {
        filter: {
            fieldName: "pagePath",
            stringFilter: {
                matchType: "BEGINS_WITH" as const,
                value: "/admin",
                caseSensitive: false
            }
        }
    }
});

export class AnalyticsService {
    private client: BetaAnalyticsDataClient | null = null;
    private readonly cache = new Map<string, CacheEntry<unknown>>();
    private readonly inFlight = new Map<string, Promise<unknown>>();

    private get property() {
        if (!env.GA_PROPERTY_ID) {
            throw new AppError("Google Analytics is not configured", 503);
        }

        const propertyId = env.GA_PROPERTY_ID.replace(/^properties\//, "");
        return `properties/${propertyId}`;
    }

    private getClient() {
        if (!this.client) {
            this.client = new BetaAnalyticsDataClient(
                env.GOOGLE_APPLICATION_CREDENTIALS
                    ? { keyFilename: env.GOOGLE_APPLICATION_CREDENTIALS }
                    : undefined
            );
        }
        return this.client;
    }

    private async cached<T>(key: string, loader: () => Promise<T>): Promise<T> {
        const existing = this.cache.get(key) as CacheEntry<T> | undefined;
        if (existing && existing.expiresAt > Date.now()) return existing.value;

        const running = this.inFlight.get(key) as Promise<T> | undefined;
        if (running) return running;

        const request = loader()
            .then((value) => {
                this.cache.set(key, { value, expiresAt: Date.now() + CACHE_TTL_MS });
                return value;
            })
            .catch((error: unknown) => {
                if (existing) {
                    this.cache.set(key, {
                        value: existing.value,
                        expiresAt: Date.now() + CACHE_TTL_MS
                    });
                    return existing.value;
                }
                if (error instanceof AppError) throw error;

                const message = error instanceof Error ? error.message : "Unknown Google Analytics error";
                console.error("Google Analytics Data API request failed:", message);
                throw new AppError("Analytics data is temporarily unavailable", 503);
            })
            .finally(() => this.inFlight.delete(key));

        this.inFlight.set(key, request);
        return request;
    }

    async getOverview(): Promise<AnalyticsOverview> {
        return this.cached("overview", async () => {
            const property = this.property;
            const client = this.getClient();
            const [summaryResponse, trafficResponse] = await Promise.all([
                client.runReport({
                    property,
                    dateRanges: [{ startDate: REPORT_START_DATE, endDate: REPORT_END_DATE }],
                    metrics: [
                        { name: "totalUsers" },
                        { name: "newUsers" },
                        { name: "activeUsers" },
                        { name: "sessions" },
                        { name: "screenPageViews" },
                        { name: "engagementRate" },
                        { name: "averageSessionDuration" },
                        { name: "bounceRate" }
                    ],
                    dimensionFilter: publicPageFilter()
                }),
                client.runReport({
                    property,
                    dateRanges: [{ startDate: REPORT_START_DATE, endDate: REPORT_END_DATE }],
                    dimensions: [{ name: "date" }],
                    metrics: [
                        { name: "activeUsers" },
                        { name: "sessions" },
                        { name: "screenPageViews" }
                    ],
                    dimensionFilter: publicPageFilter(),
                    orderBys: [{ dimension: { dimensionName: "date" } }],
                    limit: 31
                })
            ]);

            const summaryRow = summaryResponse[0].rows?.[0];
            const trafficOverTime = (trafficResponse[0].rows ?? []).map((row) => ({
                date: formatAnalyticsDate(dimensionValue(row, 0)),
                users: metricValue(row, 0),
                sessions: metricValue(row, 1),
                pageViews: metricValue(row, 2)
            }));

            return {
                users: summaryRow ? metricValue(summaryRow, 0) : 0,
                newUsers: summaryRow ? metricValue(summaryRow, 1) : 0,
                activeUsers: summaryRow ? metricValue(summaryRow, 2) : 0,
                sessions: summaryRow ? metricValue(summaryRow, 3) : 0,
                pageViews: summaryRow ? metricValue(summaryRow, 4) : 0,
                engagementRate: summaryRow ? metricValue(summaryRow, 5) : 0,
                averageSessionDuration: summaryRow ? metricValue(summaryRow, 6) : 0,
                bounceRate: summaryRow ? metricValue(summaryRow, 7) : 0,
                trafficOverTime
            };
        });
    }

    async getPages() {
        return this.cached("pages", async () => {
            const property = this.property;
            const client = this.getClient();
            const [response] = await client.runReport({
                property,
                dateRanges: [{ startDate: REPORT_START_DATE, endDate: REPORT_END_DATE }],
                dimensions: [{ name: "pagePath" }, { name: "pageTitle" }],
                metrics: [{ name: "screenPageViews" }, { name: "activeUsers" }],
                dimensionFilter: publicPageFilter(),
                orderBys: [{ metric: { metricName: "screenPageViews" }, desc: true }],
                limit: 10
            });

            return {
                pages: (response.rows ?? []).map((row) => ({
                    path: dimensionValue(row, 0),
                    title: dimensionValue(row, 1),
                    pageViews: metricValue(row, 0),
                    users: metricValue(row, 1)
                }))
            };
        });
    }

    async getSources() {
        return this.cached("sources", async () => {
            const property = this.property;
            const client = this.getClient();
            const [response] = await client.runReport({
                property,
                dateRanges: [{ startDate: REPORT_START_DATE, endDate: REPORT_END_DATE }],
                dimensions: [{ name: "sessionSource" }, { name: "sessionMedium" }],
                metrics: [{ name: "sessions" }, { name: "activeUsers" }],
                dimensionFilter: publicPageFilter(),
                orderBys: [{ metric: { metricName: "sessions" }, desc: true }],
                limit: 10
            });

            return {
                sources: (response.rows ?? []).map((row) => ({
                    source: dimensionValue(row, 0),
                    medium: dimensionValue(row, 1),
                    sessions: metricValue(row, 0),
                    users: metricValue(row, 1)
                }))
            };
        });
    }

    async getCountries() {
        return this.cached("countries", async () => {
            const property = this.property;
            const client = this.getClient();
            const [response] = await client.runReport({
                property,
                dateRanges: [{ startDate: REPORT_START_DATE, endDate: REPORT_END_DATE }],
                dimensions: [{ name: "country" }],
                metrics: [{ name: "activeUsers" }, { name: "sessions" }],
                dimensionFilter: publicPageFilter(),
                orderBys: [{ metric: { metricName: "activeUsers" }, desc: true }],
                limit: 10
            });

            return {
                countries: (response.rows ?? []).map((row) => ({
                    country: dimensionValue(row, 0),
                    users: metricValue(row, 0),
                    sessions: metricValue(row, 1)
                }))
            };
        });
    }

    async getDevices() {
        return this.cached("devices", async () => {
            const property = this.property;
            const client = this.getClient();
            const [response] = await client.runReport({
                property,
                dateRanges: [{ startDate: REPORT_START_DATE, endDate: REPORT_END_DATE }],
                dimensions: [{ name: "deviceCategory" }],
                metrics: [{ name: "activeUsers" }, { name: "sessions" }],
                dimensionFilter: publicPageFilter(),
                orderBys: [{ metric: { metricName: "activeUsers" }, desc: true }]
            });

            const values = new Map(
                (response.rows ?? []).map((row) => [dimensionValue(row, 0).toLowerCase(), row])
            );

            return {
                devices: ["desktop", "mobile", "tablet"].map((device) => {
                    const row = values.get(device);
                    return {
                        device,
                        users: row ? metricValue(row, 0) : 0,
                        sessions: row ? metricValue(row, 1) : 0
                    };
                })
            };
        });
    }

    async getRealtime() {
        return this.cached("realtime", async () => {
            const property = this.property;
            const client = this.getClient();
            const [totalResponse, pagesResponse] = await Promise.all([
                client.runRealtimeReport({
                    property,
                    metrics: [{ name: "activeUsers" }]
                }),
                client.runRealtimeReport({
                    property,
                    dimensions: [{ name: "unifiedScreenName" }],
                    metrics: [{ name: "activeUsers" }],
                    orderBys: [{ metric: { metricName: "activeUsers" }, desc: true }],
                    limit: 10
                })
            ]);

            const totalRow = totalResponse[0].rows?.[0];
            return {
                activeUsers: totalRow ? metricValue(totalRow, 0) : 0,
                topActivePages: (pagesResponse[0].rows ?? []).map((row) => ({
                    page: dimensionValue(row, 0),
                    activeUsers: metricValue(row, 0)
                }))
            };
        });
    }
}

export const analyticsService = new AnalyticsService();
