import { api } from "./axios";
import type { News, NewsStatus } from "@/types/models";

export interface NewsPayload {
  titleEn: string;
  titleAr: string;
  contentEn: string;
  contentAr: string;
  imageId?: number | null;
  displayOrder?: number;
  status?: NewsStatus;
}

export const newsApi = {
  list: () => api.get<News[]>("/news").then((r) => r.data),
  get: (id: number) => api.get<News>(`/news/${id}`).then((r) => r.data),
  create: (payload: NewsPayload) => api.post<News>("/news", payload).then((r) => r.data),
  update: (id: number, payload: Partial<NewsPayload>) =>
    api.put<News>(`/news/${id}`, payload).then((r) => r.data),
  remove: (id: number) => api.delete(`/news/${id}`).then((r) => r.data),
};
