import { BetaAnalyticsDataClient, protos } from "@google-analytics/data";
import fs from "fs";
import { env } from "../config/env";
import { AppError } from "../utils/AppError";
import type { AnalyticsDateRange } from "../validation/analytics.validation";

const CACHE_TTL_MS = 60_000;
const REPORT_START_DATE = "29daysAgo";
const REPORT_END_DATE = "today";
const DEFAULT_DATE_RANGE: AnalyticsDateRange = {
    startDate: REPORT_START_DATE,
    endDate: REPORT_END_DATE
};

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

export interface AnalyticsHealth {
    googleAnalyticsConfigured: boolean;
    credentialsFound: boolean;
    propertyIdConfigured: boolean;
    authentication: "success" | "failed" | "not_configured";
    apiReachable: boolean;
    lastCheck: string;
    errors: string[];
}

interface ServiceAccountCredentials {
    client_email: string;
    private_key: string;
}

export interface AnalyticsServiceOptions {
    propertyId?: string | null;
    credentialsPath?: string | null;
    clientFactory?: (credentials: ServiceAccountCredentials) => BetaAnalyticsDataClient;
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

const safeErrorCode = (error: unknown) => {
    if (!error || typeof error !== "object") return undefined;
    const value = (error as { code?: unknown }).code;
    return typeof value === "string" || typeof value === "number" ? String(value) : undefined;
};

const logAnalyticsFailure = (context: string, error: unknown) => {
    const code = safeErrorCode(error);
    console.error(`[analytics] ${context}${code ? ` (code: ${code})` : ""}`);
};

const diagnosticError = (message: string, error?: unknown) => {
    const code = safeErrorCode(error);
    return env.NODE_ENV !== "production" && code ? `${message} (code: ${code})` : message;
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
    private credentialsLoaded = false;
    private readonly cache = new Map<string, CacheEntry<unknown>>();
    private readonly inFlight = new Map<string, Promise<unknown>>();
    private healthCache: CacheEntry<AnalyticsHealth> | null = null;
    private readonly propertyId: string | undefined;
    private readonly credentialsPath: string | undefined;
    private readonly clientFactory: (credentials: ServiceAccountCredentials) => BetaAnalyticsDataClient;

    constructor(options: AnalyticsServiceOptions = {}) {
        this.propertyId = Object.prototype.hasOwnProperty.call(options, "propertyId")
            ? options.propertyId?.trim() || undefined
            : env.GA_PROPERTY_ID;
        this.credentialsPath = Object.prototype.hasOwnProperty.call(options, "credentialsPath")
            ? options.credentialsPath?.trim() || undefined
            : env.GOOGLE_APPLICATION_CREDENTIALS;
        this.clientFactory = options.clientFactory
            ?? ((credentials) => new BetaAnalyticsDataClient({ credentials }));
    }

    private get property() {
        if (!this.propertyId) {
            throw new AppError("Google Analytics is not configured", 503);
        }

        const propertyId = this.propertyId.replace(/^properties\//, "");
        if (!/^\d+$/.test(propertyId)) {
            throw new AppError("Google Analytics Property ID is invalid", 503);
        }
        return `properties/${propertyId}`;
    }

    private credentialsFileFound() {
        if (this.credentialsLoaded) return true;
        if (!this.credentialsPath) return false;
        try {
            fs.accessSync(this.credentialsPath, fs.constants.R_OK);
            return fs.statSync(this.credentialsPath).isFile();
        } catch {
            return false;
        }
    }

    private getClient() {
        if (!this.client) {
            if (!this.credentialsPath) {
                throw new AppError("Google Analytics credentials are not configured", 503);
            }

            try {
                const rawCredentials = fs.readFileSync(this.credentialsPath, "utf8");
                const parsedCredentials = JSON.parse(rawCredentials) as {
                    client_email?: unknown;
                    private_key?: unknown;
                };

                if (
                    typeof parsedCredentials.client_email !== "string" ||
                    typeof parsedCredentials.private_key !== "string"
                ) {
                    throw new Error("Required service-account fields are missing");
                }

                const credentials = {
                    client_email: parsedCredentials.client_email,
                    private_key: parsedCredentials.private_key
                };
                this.credentialsLoaded = true;

                // Supplying the parsed object avoids a deferred key-file read
                // inside google-auth-library. A missing key file can otherwise
                // create a second, unhandled rejection after the API response
                // has already been converted to a controlled 503.
                this.client = this.clientFactory(credentials);
            } catch (error) {
                logAnalyticsFailure("credentials could not be loaded", error);
                throw new AppError("Google Analytics credentials are unavailable", 503);
            }
        }
        return this.client;
    }

    async getHealth(force = false): Promise<AnalyticsHealth> {
        if (!force && this.healthCache && this.healthCache.expiresAt > Date.now()) {
            return this.healthCache.value;
        }

        const errors: string[] = [];
        const propertyIdConfigured = Boolean(this.propertyId);
        const propertyIdValid = Boolean(
            this.propertyId && /^\d+$/.test(this.propertyId.replace(/^properties\//, ""))
        );
        const credentialsFound = this.credentialsFileFound();
        let authentication: AnalyticsHealth["authentication"] = "not_configured";
        let apiReachable = false;
        let client: BetaAnalyticsDataClient | null = null;

        if (!propertyIdConfigured) {
            errors.push("Google Analytics Property ID is not configured.");
        } else if (!propertyIdValid) {
            errors.push("Google Analytics Property ID is invalid.");
        }

        if (!this.credentialsPath) {
            errors.push("Google Analytics credentials path is not configured.");
        } else if (!credentialsFound) {
            errors.push("Google Analytics credentials file was not found or is not readable.");
        }

        if (credentialsFound) {
            try {
                client = this.getClient();
                const authClient = await client.auth.getClient();
                await authClient.getAccessToken();
                authentication = "success";
            } catch (error) {
                authentication = "failed";
                logAnalyticsFailure("authentication diagnostic failed", error);
                errors.push(diagnosticError("Google Analytics authentication failed.", error));
            }
        }

        if (authentication === "success" && propertyIdValid && client) {
            try {
                await client.runReport({
                    property: this.property,
                    dateRanges: [{ startDate: "today", endDate: "today" }],
                    metrics: [{ name: "activeUsers" }],
                    limit: 1
                });
                apiReachable = true;
            } catch (error) {
                logAnalyticsFailure("Data API diagnostic failed", error);
                errors.push(diagnosticError(
                    "Google Analytics Data API is unavailable or the Property ID is inaccessible.",
                    error
                ));
            }
        }

        const health: AnalyticsHealth = {
            googleAnalyticsConfigured: propertyIdValid && credentialsFound,
            credentialsFound,
            propertyIdConfigured,
            authentication,
            apiReachable,
            lastCheck: new Date().toISOString(),
            errors
        };

        this.healthCache = { value: health, expiresAt: Date.now() + CACHE_TTL_MS };
        return health;
    }

    async runStartupDiagnostic() {
        const health = await this.getHealth(true);
        const log = health.apiReachable ? console.info : console.error;
        log("[analytics] startup diagnostic", health);
        return health;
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

                logAnalyticsFailure("Data API report request failed", error);
                throw new AppError("Analytics data is temporarily unavailable", 503);
            })
            .finally(() => this.inFlight.delete(key));

        this.inFlight.set(key, request);
        return request;
    }

    async getOverview(dateRange: AnalyticsDateRange = DEFAULT_DATE_RANGE): Promise<AnalyticsOverview> {
        return this.cached(`overview:${dateRange.startDate}:${dateRange.endDate}`, async () => {
            const property = this.property;
            const client = this.getClient();
            const [summaryResponse, trafficResponse] = await Promise.all([
                client.runReport({
                    property,
                    dateRanges: [dateRange],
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
                    dateRanges: [dateRange],
                    dimensions: [{ name: "date" }],
                    metrics: [
                        { name: "activeUsers" },
                        { name: "sessions" },
                        { name: "screenPageViews" }
                    ],
                    dimensionFilter: publicPageFilter(),
                    orderBys: [{ dimension: { dimensionName: "date" } }],
                    limit: 366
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

    async getPages(dateRange: AnalyticsDateRange = DEFAULT_DATE_RANGE) {
        return this.cached(`pages:${dateRange.startDate}:${dateRange.endDate}`, async () => {
            const property = this.property;
            const client = this.getClient();
            const [response] = await client.runReport({
                property,
                dateRanges: [dateRange],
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

    async getSources(dateRange: AnalyticsDateRange = DEFAULT_DATE_RANGE) {
        return this.cached(`sources:${dateRange.startDate}:${dateRange.endDate}`, async () => {
            const property = this.property;
            const client = this.getClient();
            const [response] = await client.runReport({
                property,
                dateRanges: [dateRange],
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

    async getCountries(dateRange: AnalyticsDateRange = DEFAULT_DATE_RANGE) {
        return this.cached(`countries:${dateRange.startDate}:${dateRange.endDate}`, async () => {
            const property = this.property;
            const client = this.getClient();
            const [response] = await client.runReport({
                property,
                dateRanges: [dateRange],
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

    async getDevices(dateRange: AnalyticsDateRange = DEFAULT_DATE_RANGE) {
        return this.cached(`devices:${dateRange.startDate}:${dateRange.endDate}`, async () => {
            const property = this.property;
            const client = this.getClient();
            const [response] = await client.runReport({
                property,
                dateRanges: [dateRange],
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

    async getBrowsers(dateRange: AnalyticsDateRange = DEFAULT_DATE_RANGE) {
        return this.cached(`browsers:${dateRange.startDate}:${dateRange.endDate}`, async () => {
            const property = this.property;
            const client = this.getClient();
            const [response] = await client.runReport({
                property,
                dateRanges: [dateRange],
                dimensions: [{ name: "browser" }],
                metrics: [{ name: "activeUsers" }, { name: "sessions" }],
                dimensionFilter: publicPageFilter(),
                orderBys: [{ metric: { metricName: "activeUsers" }, desc: true }],
                limit: 10
            });

            return {
                browsers: (response.rows ?? []).map((row) => ({
                    browser: dimensionValue(row, 0),
                    users: metricValue(row, 0),
                    sessions: metricValue(row, 1)
                }))
            };
        });
    }

    async getEvents(dateRange: AnalyticsDateRange = DEFAULT_DATE_RANGE) {
        return this.cached(`events:${dateRange.startDate}:${dateRange.endDate}`, async () => {
            const property = this.property;
            const client = this.getClient();
            const [response] = await client.runReport({
                property,
                dateRanges: [dateRange],
                dimensions: [{ name: "eventName" }],
                metrics: [{ name: "eventCount" }, { name: "activeUsers" }],
                dimensionFilter: publicPageFilter(),
                orderBys: [{ metric: { metricName: "eventCount" }, desc: true }],
                limit: 20
            });

            return {
                events: (response.rows ?? []).map((row) => ({
                    event: dimensionValue(row, 0),
                    eventCount: metricValue(row, 0),
                    users: metricValue(row, 1)
                }))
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
