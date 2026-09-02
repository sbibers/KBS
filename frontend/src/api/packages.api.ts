import { api } from "./axios";
import type {
  PricingContentSection,
  PricingLocation,
  PricingMarket,
  PricingPackage,
  PricingPackageFeature,
  PricingPackageGroup,
} from "@/types/models";

export type PricingFeaturePayload = Omit<PricingPackageFeature, "id" | "packageId"> & { id?: number };
export type PricingPackagePayload = Omit<PricingPackage, "id" | "features"> & {
  features?: PricingFeaturePayload[];
};
export type PricingMarketPayload = Partial<Pick<PricingMarket,
  "countryCode" | "countryNameEn" | "countryNameAr" | "currencyCode" | "isDefault" | "displayOrder" | "isActive">>;
export type PricingGroupPayload = Partial<Omit<PricingPackageGroup, "id" | "marketId" | "code" | "packages">>;
export type PricingContentPayload = Omit<PricingContentSection, "id" | "marketId" | "items"> & {
  items?: Array<Omit<PricingContentSection["items"][number], "id" | "sectionId"> & { id?: number }>;
};

export const packagesApi = {
  location: () => api.get<PricingLocation>("/packages/location").then((response) => response.data),
  publicPricing: () => api.get<PricingMarket>("/packages").then((response) => response.data),
  adminConfig: () => api.get<PricingMarket[]>("/packages/admin/config").then((response) => response.data),
  createPackage: (payload: PricingPackagePayload) => api.post<PricingPackage>("/packages/admin/packages", payload).then((response) => response.data),
  updatePackage: (id: number, payload: Partial<PricingPackagePayload>) => api.put<PricingPackage>(`/packages/admin/packages/${id}`, payload).then((response) => response.data),
  removePackage: (id: number) => api.delete(`/packages/admin/packages/${id}`).then((response) => response.data),
  updateMarket: (id: number, payload: PricingMarketPayload) => api.put<PricingMarket>(`/packages/admin/markets/${id}`, payload).then((response) => response.data),
  updateGroup: (id: number, payload: PricingGroupPayload) => api.put<PricingPackageGroup>(`/packages/admin/groups/${id}`, payload).then((response) => response.data),
  createContent: (marketId: number, payload: PricingContentPayload) => api.post<PricingContentSection>(`/packages/admin/markets/${marketId}/content`, payload).then((response) => response.data),
  updateContent: (id: number, payload: Partial<PricingContentPayload>) => api.put<PricingContentSection>(`/packages/admin/content/${id}`, payload).then((response) => response.data),
  removeContent: (id: number) => api.delete(`/packages/admin/content/${id}`).then((response) => response.data),
};
