import { api } from "./axios";
import type { Statistic } from "@/types/models";

export const statisticsApi = {
  list: () => api.get<Statistic[]>("/statistics").then((r) => r.data),
};
