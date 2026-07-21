import { api } from "./axios";
import type { Statistic } from "@/types/models";

export interface StatisticPayload {
  titleEn: string;
  titleAr: string;
  value: string;
  icon?: string;
  status?: boolean;
}

export const statisticsApi = {
  list: () => api.get<Statistic[]>("/statistics").then((r) => r.data),
  get: (id: number) => api.get<Statistic>(`/statistics/${id}`).then((r) => r.data),
  create: (payload: StatisticPayload) =>
    api.post<Statistic>("/statistics", payload).then((r) => r.data),
  update: (id: number, payload: Partial<StatisticPayload>) =>
    api.put<Statistic>(`/statistics/${id}`, payload).then((r) => r.data),
  remove: (id: number) => api.delete(`/statistics/${id}`).then((r) => r.data),
};
