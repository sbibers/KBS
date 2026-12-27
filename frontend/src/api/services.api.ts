import { api } from "./axios";
import type { Service } from "@/types/models";

export interface ServicePayload {
  slug?: string | null;
  titleEn: string;
  titleAr: string;
  descriptionEn: string;
  descriptionAr: string;
  detailsEn?: string | null;
  detailsAr?: string | null;
  imageId?: number | null;
  displayOrder?: number;
  status?: boolean;
}

export const servicesApi = {
  list: () => api.get<Service[]>("/services").then((r) => r.data),

  create: (payload: ServicePayload) =>
    api.post<Service>("/services", payload).then((r) => r.data),

  update: (id: number, payload: Partial<ServicePayload>) =>
    api.put<Service>(`/services/${id}`, payload).then((r) => r.data),

  remove: (id: number) => api.delete(`/services/${id}`).then((r) => r.data),
};
