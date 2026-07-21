import { api } from "./axios";
import type { Section } from "@/types/models";

export interface SectionPayload {
  name: string;
  titleEn: string;
  titleAr: string;
  contentEn: string;
  contentAr: string;
  imageId?: number;
  status?: boolean;
}

export const sectionsApi = {
  list: () => api.get<Section[]>("/sections").then((r) => r.data),
  get: (id: number) => api.get<Section>(`/sections/${id}`).then((r) => r.data),
  create: (payload: SectionPayload) => api.post<Section>("/sections", payload).then((r) => r.data),
  update: (id: number, payload: Partial<SectionPayload>) =>
    api.put<Section>(`/sections/${id}`, payload).then((r) => r.data),
  remove: (id: number) => api.delete(`/sections/${id}`).then((r) => r.data),
};
