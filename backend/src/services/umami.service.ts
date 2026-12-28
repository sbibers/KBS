import { env } from "../config/env";
import { AppError } from "../utils/AppError";
import type { AnalyticsDateRange } from "../validation/analytics.validation";

const CACHE_TTL_MS = 60_000;
const REALTIME_CACHE_TTL_MS = 10_000;
const DEFAULT_DATE_RANGE: AnalyticsDateRange = {
    startDate: "29daysAgo",
    endDate: "today"
};

interface CacheEntry<T> {
    value: T;
    expiresAt: number;
}

interface UmamiMetricRow {
    x?: unknown;
    y?: unknown;
}

interface UmamiStatsResponse {
    pageviews?: unknown;
    visitors?: unknown;
    visits?: unknown;
    bounces?: unknown;
    totaltime?: unknown;
}

interface UmamiPageviewsResponse {
    pageviews?: UmamiMetricRow[];
    sessions?: UmamiMetricRow[];
    visitors?: UmamiMetricRow[];
}

interface UmamiRealtimeResponse {
    urls?: Record<string, unknown>;
    totals?: { visitors?: unknown };
}

interface UmamiLoginResponse {
    token?: unknown;
}

type FetchLike = typeof fetch;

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
    umamiConfigured: boolean;
    urlConfigured: boolean;
    websiteIdConfigured: boolean;
    authentication: "success" | "failed" | "not_configured";
    apiReachable: boolean;
    lastCheck: string;
    errors: string[];
}

export interface UmamiServiceOptions {
    baseUrl?: string | null;
    websiteId?: string | null;
    apiKey?: string | null;
    username?: string | null;
    password?: string | null;
    fetchImpl?: FetchLike;
}

class UmamiRequestError extends Error {
    constructor(readonly status: number) {
        super(`Umami request failed with status ${status}`);
    }
}

const clean = (value: string | null | undefined) => value?.trim() || undefined;

const numericValue = (value: unknown): number => {
    const candidate = value && typeof value === "object" && "value" in value
        ? (value as { value?: unknown }).value
        : value;
    const number = Number(candidate ?? 0);
    return Number.isFinite(number) ? number : 0;
};

const metricRows = (value: unknown): UmamiMetricRow[] => {
    if (Array.isArray(value)) return value as UmamiMetricRow[];
    if (value && typeof value === "object" && Array.isArray((value as { data?: unknown }).data)) {
        return (value as { data: UmamiMetricRow[] }).data;
    }
    return [];
};

const metricName = (row: UmamiMetricRow) => typeof row.x === "string" ? row.x : "";
const metricCount = (row: UmamiMetricRow) => numericValue(row.y);

const isValidWebsiteId = (value: string | undefined) =>
    Boolean(value && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value));

const isValidBaseUrl = (value: string | undefined) => {
    if (!value) return false;
    try {
        const url = new URL(value);
        return url.protocol === "http:" || url.protocol === "https:";
    } catch {
        return false;
    }
};

const startOfUtcDay = (value: string) => new Date(`${value}T00:00:00.000Z`).getTime();
const endOfUtcDay = (value: string) => new Date(`${value}T23:59:59.999Z`).getTime();

export const timestampsFor = (range: AnalyticsDateRange) => {
    const now = new Date();
    const today = now.toISOString().slice(0, 10);
    const startAt = range.startDate === "29daysAgo"
        ? Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - 29)
        : startOfUtcDay(range.startDate);
    const endAt = range.endDate === "today" || range.endDate === today
        ? Date.now()
        : endOfUtcDay(range.endDate);
    return { startAt, endAt };
};

const dateLabel = (value: string) => {
    const parsed = new Date(value);
    return Number.isNaN(parsed.getTime()) ? value.slice(0, 10) : parsed.toISOString().slice(0, 10);
};

const safeStatus = (error: unknown) => error instanceof UmamiRequestError ? error.status : undefined;

const logFailure = (context: string, error: unknown) => {
    const status = safeStatus(error);
    console.error(`[umami] ${context}${status ? ` (status: ${status})` : ""}`);
};

export class UmamiService {
    private readonly baseUrlValue: string | undefined;
    private readonly websiteIdValue: string | undefined;
    private readonly apiKey: string | undefined;
    private readonly username: string | undefined;
    private readonly password: string | undefined;
    private readonly fetchImpl: FetchLike;
    private bearerToken: string | null = null;
    private readonly cache = new Map<string, CacheEntry<unknown>>();
    private readonly inFlight = new Map<string, Promise<unknown>>();
    private healthCache: CacheEntry<AnalyticsHealth> | null = null;

    constructor(options: UmamiServiceOptions = {}) {
        this.baseUrlValue = Object.prototype.hasOwnProperty.call(options, "baseUrl")
            ? clean(options.baseUrl)
            : env.UMAMI_URL;
        this.websiteIdValue = Object.prototype.hasOwnProperty.call(options, "websiteId")
            ? clean(options.websiteId)
            : env.UMAMI_WEBSITE_ID;
        this.apiKey = Object.prototype.hasOwnProperty.call(options, "apiKey")
            ? clean(options.apiKey)
            : env.UMAMI_API_KEY;
        this.username = Object.prototype.hasOwnProperty.call(options, "username")
            ? clean(options.username)
            : env.UMAMI_USERNAME;
        this.password = Object.prototype.hasOwnProperty.call(options, "password")
            ? clean(options.password)
            : env.UMAMI_PASSWORD;
        this.fetchImpl = options.fetchImpl ?? fetch;
    }

    private get baseUrl() {
        if (!this.baseUrlValue || !this.websiteIdValue) {
            throw new AppError("Umami is not configured", 503);
        }
        if (!isValidBaseUrl(this.baseUrlValue)) {
            throw new AppError("Umami URL is invalid", 503);
        }
        return this.baseUrlValue.replace(/\/+$/, "");
    }

    private get websiteId() {
        if (!this.baseUrlValue || !this.websiteIdValue) {
            throw new AppError("Umami is not configured", 503);
        }
        if (!isValidWebsiteId(this.websiteIdValue)) {
            throw new AppError("Umami Website ID is invalid", 503);
        }
        return this.websiteIdValue;
    }

    private endpoint(path: string, query?: Record<string, string | number>) {
        const url = new URL(`${this.baseUrl}${path.startsWith("/") ? path : `/${path}`}`);
        for (const [key, value] of Object.entries(query ?? {})) {
            url.searchParams.set(key, String(value));
        }
        return url;
    }

    private async authenticate(force = false): Promise<Record<string, string>> {
        if (this.apiKey) return { "x-umami-api-key": this.apiKey };
        if (!this.username || !this.password) {
            throw new AppError("Umami authentication is not configured", 503);
        }
        if (this.bearerToken && !force) return { Authorization: `Bearer ${this.bearerToken}` };

        const response = await this.fetchImpl(this.endpoint("/api/auth/login"), {
            method: "POST",
            headers: { "Content-Type": "application/json", Accept: "application/json" },
            body: JSON.stringify({ username: this.username, password: this.password })
        });
        if (!response.ok) throw new UmamiRequestError(response.status);
        const result = await response.json() as UmamiLoginResponse;
        if (typeof result.token !== "string" || !result.token) throw new UmamiRequestError(502);
        this.bearerToken = result.token;
        return { Authorization: `Bearer ${this.bearerToken}` };
    }

    private async request<T>(path: string, query?: Record<string, string | number>): Promise<T> {
        // Resolve these first so configuration errors remain controlled AppErrors.
        void this.websiteId;
        let headers = await this.authenticate();
        let response = await this.fetchImpl(this.endpoint(path, query), {
            headers: { ...headers, Accept: "application/json" }
        });

        if ((response.status === 401 || response.status === 403) && !this.apiKey) {
            this.bearerToken = null;
            headers = await this.authenticate(true);
            response = await this.fetchImpl(this.endpoint(path, query), {
                headers: { ...headers, Accept: "application/json" }
            });
        }
        if (!response.ok) throw new UmamiRequestError(response.status);
        return response.json() as Promise<T>;
    }

    async getHealth(force = false): Promise<AnalyticsHealth> {
        if (!force && this.healthCache && this.healthCache.expiresAt > Date.now()) {
            return this.healthCache.value;
        }

        const errors: string[] = [];
        const urlConfigured = Boolean(this.baseUrlValue);
        const websiteIdConfigured = Boolean(this.websiteIdValue);
        const urlValid = isValidBaseUrl(this.baseUrlValue);
        const websiteIdValid = isValidWebsiteId(this.websiteIdValue);
        const authenticationConfigured = Boolean(this.apiKey || (this.username && this.password));
        let authentication: AnalyticsHealth["authentication"] = "not_configured";
        let apiReachable = false;

        if (!urlConfigured) errors.push("Umami URL is not configured.");
        else if (!urlValid) errors.push("Umami URL is invalid.");
        if (!websiteIdConfigured) errors.push("Umami Website ID is not configured.");
        else if (!websiteIdValid) errors.push("Umami Website ID is invalid.");
        if (!authenticationConfigured) errors.push("Umami authentication is not configured.");

        if (urlValid && websiteIdValid && authenticationConfigured) {
            try {
                await this.authenticate(true);
                authentication = "success";
                await this.request(`/api/websites/${this.websiteIdValue}`);
                apiReachable = true;
            } catch (error) {
                authentication = safeStatus(error) === 401 || safeStatus(error) === 403
                    ? "failed"
                    : authentication;
                logFailure("startup diagnostic failed", error);
                errors.push(
                    authentication === "failed"
                        ? "Umami authentication failed."
                        : "Umami API or Website ID is unavailable."
                );
            }
        }

        const health: AnalyticsHealth = {
            umamiConfigured: urlValid && websiteIdValid && authenticationConfigured,
            urlConfigured,
            websiteIdConfigured,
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
        log("[umami] startup diagnostic", health);
        return health;
    }

    private async cached<T>(key: string, loader: () => Promise<T>, ttlMs = CACHE_TTL_MS): Promise<T> {
        const existing = this.cache.get(key) as CacheEntry<T> | undefined;
        if (existing && existing.expiresAt > Date.now()) return existing.value;
        const running = this.inFlight.get(key) as Promise<T> | undefined;
        if (running) return running;

        const request = loader()
            .then((value) => {
                this.cache.set(key, { value, expiresAt: Date.now() + ttlMs });
                return value;
            })
            .catch((error: unknown) => {
                if (existing) return existing.value;
                if (error instanceof AppError) throw error;
                logFailure("report request failed", error);
                throw new AppError("Analytics data is temporarily unavailable", 503);
            })
            .finally(() => this.inFlight.delete(key));

        this.inFlight.set(key, request);
        return request;
    }

    private metrics(type: "path" | "referrer" | "country" | "device" | "browser" | "event", range: AnalyticsDateRange, limit = 10) {
        const { startAt, endAt } = timestampsFor(range);
        return this.request<unknown>(`/api/websites/${this.websiteId}/metrics`, {
            startAt,
            endAt,
            type,
            limit
        }).then(metricRows);
    }

    async getOverview(range: AnalyticsDateRange = DEFAULT_DATE_RANGE): Promise<AnalyticsOverview> {
        return this.cached(`overview:${range.startDate}:${range.endDate}`, async () => {
            const { startAt, endAt } = timestampsFor(range);
            const [stats, pageviews, active] = await Promise.all([
                this.request<UmamiStatsResponse>(`/api/websites/${this.websiteId}/stats`, { startAt, endAt }),
                this.request<UmamiPageviewsResponse>(`/api/websites/${this.websiteId}/pageviews`, {
                    startAt,
                    endAt,
                    unit: "day",
                    timezone: "UTC"
                }),
                this.request<{ visitors?: unknown }>(`/api/websites/${this.websiteId}/active`)
            ]);

            const visitors = numericValue(stats.visitors);
            const sessions = numericValue(stats.visits);
            const pageViews = numericValue(stats.pageviews);
            const bounces = numericValue(stats.bounces);
            const totalTime = numericValue(stats.totaltime);
            const bounceRate = sessions > 0 ? bounces / sessions : 0;
            const pageviewSeries = new Map(
                (pageviews.pageviews ?? []).map((row) => [dateLabel(metricName(row)), metricCount(row)])
            );
            const sessionSeries = new Map(
                (pageviews.sessions ?? pageviews.visitors ?? []).map((row) => [dateLabel(metricName(row)), metricCount(row)])
            );
            const dates = [...new Set([...pageviewSeries.keys(), ...sessionSeries.keys()])].sort();

            return {
                users: visitors,
                newUsers: 0,
                activeUsers: numericValue(active.visitors),
                sessions,
                pageViews,
                engagementRate: sessions > 0 ? 1 - bounceRate : 0,
                averageSessionDuration: sessions > 0 ? totalTime / sessions : 0,
                bounceRate,
                trafficOverTime: dates.map((date) => ({
                    date,
                    users: sessionSeries.get(date) ?? 0,
                    sessions: sessionSeries.get(date) ?? 0,
                    pageViews: pageviewSeries.get(date) ?? 0
                }))
            };
        });
    }

    async getPages(range: AnalyticsDateRange = DEFAULT_DATE_RANGE) {
        return this.cached(`pages:${range.startDate}:${range.endDate}`, async () => ({
            pages: (await this.metrics("path", range))
                .filter((row) => !metricName(row).startsWith("/admin"))
                .map((row) => ({
                    path: metricName(row),
                    title: metricName(row),
                    pageViews: metricCount(row),
                    users: 0
                }))
        }));
    }

    async getSources(range: AnalyticsDateRange = DEFAULT_DATE_RANGE) {
        return this.cached(`sources:${range.startDate}:${range.endDate}`, async () => ({
            sources: (await this.metrics("referrer", range)).map((row) => ({
                source: metricName(row),
                medium: metricName(row) ? "referral" : "direct",
                sessions: metricCount(row),
                users: metricCount(row)
            }))
        }));
    }

    async getCountries(range: AnalyticsDateRange = DEFAULT_DATE_RANGE) {
        return this.cached(`countries:${range.startDate}:${range.endDate}`, async () => ({
            countries: (await this.metrics("country", range)).map((row) => ({
                country: metricName(row) || "Unknown",
                users: metricCount(row),
                sessions: metricCount(row)
            }))
        }));
    }

    async getDevices(range: AnalyticsDateRange = DEFAULT_DATE_RANGE) {
        return this.cached(`devices:${range.startDate}:${range.endDate}`, async () => {
            const rows = await this.metrics("device", range, 50);
            const counts = new Map(rows.map((row) => [metricName(row).toLowerCase(), metricCount(row)]));
            // Current Umami releases classify desktop browsers as `laptop`.
            // Preserve the dashboard's existing three-device contract while
            // retaining those counts (and tolerate `phone` from older data).
            const normalizedCounts = new Map([
                ["desktop", (counts.get("desktop") ?? 0) + (counts.get("laptop") ?? 0)],
                ["mobile", (counts.get("mobile") ?? 0) + (counts.get("phone") ?? 0)],
                ["tablet", counts.get("tablet") ?? 0]
            ]);
            return {
                devices: (["desktop", "mobile", "tablet"] as const).map((device) => ({
                    device,
                    users: normalizedCounts.get(device) ?? 0,
                    sessions: normalizedCounts.get(device) ?? 0
                }))
            };
        });
    }

    async getBrowsers(range: AnalyticsDateRange = DEFAULT_DATE_RANGE) {
        return this.cached(`browsers:${range.startDate}:${range.endDate}`, async () => ({
            browsers: (await this.metrics("browser", range)).map((row) => ({
                browser: metricName(row) || "Unknown",
                users: metricCount(row),
                sessions: metricCount(row)
            }))
        }));
    }

    async getEvents(range: AnalyticsDateRange = DEFAULT_DATE_RANGE) {
        return this.cached(`events:${range.startDate}:${range.endDate}`, async () => ({
            events: (await this.metrics("event", range, 20)).map((row) => ({
                event: metricName(row),
                eventCount: metricCount(row),
                users: 0
            }))
        }));
    }

    async getRealtime() {
        return this.cached("realtime", async () => {
            const [response, active] = await Promise.all([
                this.request<UmamiRealtimeResponse>(`/api/realtime/${this.websiteId}`),
                this.request<{ visitors?: unknown }>(`/api/websites/${this.websiteId}/active`)
            ]);
            return {
                activeUsers: numericValue(active.visitors),
                topActivePages: Object.entries(response.urls ?? {})
                    .filter(([page]) => !page.startsWith("/admin"))
                    .map(([page, count]) => ({ page, activeUsers: numericValue(count) }))
                    .sort((left, right) => right.activeUsers - left.activeUsers)
                    .slice(0, 10)
            };
        }, REALTIME_CACHE_TTL_MS);
    }
}

export const umamiService = new UmamiService();
