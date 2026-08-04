import { api } from "./axios";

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

export interface AnalyticsPageItem {
  path: string;
  title: string;
  pageViews: number;
  users: number;
}

export interface AnalyticsSourceItem {
  source: string;
  medium: string;
  sessions: number;
  users: number;
}

export interface AnalyticsCountryItem {
  country: string;
  users: number;
  sessions: number;
}

export interface AnalyticsDeviceItem {
  device: "desktop" | "mobile" | "tablet";
  users: number;
  sessions: number;
}

export interface AnalyticsBrowserItem {
  browser: string;
  users: number;
  sessions: number;
}

export interface AnalyticsEventItem {
  event: string;
  eventCount: number;
  users: number;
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

export interface AnalyticsRealtime {
  activeUsers: number;
  topActivePages: Array<{ page: string; activeUsers: number }>;
}

export interface AnalyticsDateRange {
  startDate?: string;
  endDate?: string;
}

export const analyticsApi = {
  overview: (range?: AnalyticsDateRange) =>
    api.get<AnalyticsOverview>("/admin/analytics/overview", { params: range }).then((response) => response.data),
  pages: (range?: AnalyticsDateRange) =>
    api.get<{ pages: AnalyticsPageItem[] }>("/admin/analytics/pages", { params: range }).then((response) => response.data),
  sources: (range?: AnalyticsDateRange) =>
    api.get<{ sources: AnalyticsSourceItem[] }>("/admin/analytics/sources", { params: range }).then((response) => response.data),
  countries: (range?: AnalyticsDateRange) =>
    api.get<{ countries: AnalyticsCountryItem[] }>("/admin/analytics/countries", { params: range }).then((response) => response.data),
  devices: (range?: AnalyticsDateRange) =>
    api.get<{ devices: AnalyticsDeviceItem[] }>("/admin/analytics/devices", { params: range }).then((response) => response.data),
  browsers: (range?: AnalyticsDateRange) =>
    api.get<{ browsers: AnalyticsBrowserItem[] }>("/admin/analytics/browsers", { params: range }).then((response) => response.data),
  events: (range?: AnalyticsDateRange) =>
    api.get<{ events: AnalyticsEventItem[] }>("/admin/analytics/events", { params: range }).then((response) => response.data),
  realtime: () => api.get<AnalyticsRealtime>("/admin/analytics/realtime").then((response) => response.data),
  health: () => api.get<AnalyticsHealth>("/admin/analytics/health").then((response) => response.data),
};
