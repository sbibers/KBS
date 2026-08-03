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

export interface AnalyticsRealtime {
  activeUsers: number;
  topActivePages: Array<{ page: string; activeUsers: number }>;
}

export const analyticsApi = {
  overview: () => api.get<AnalyticsOverview>("/admin/analytics/overview").then((response) => response.data),
  pages: () =>
    api.get<{ pages: AnalyticsPageItem[] }>("/admin/analytics/pages").then((response) => response.data),
  sources: () =>
    api.get<{ sources: AnalyticsSourceItem[] }>("/admin/analytics/sources").then((response) => response.data),
  countries: () =>
    api.get<{ countries: AnalyticsCountryItem[] }>("/admin/analytics/countries").then((response) => response.data),
  devices: () =>
    api.get<{ devices: AnalyticsDeviceItem[] }>("/admin/analytics/devices").then((response) => response.data),
  realtime: () => api.get<AnalyticsRealtime>("/admin/analytics/realtime").then((response) => response.data),
};
