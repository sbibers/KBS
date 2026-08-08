import { api } from "./axios";
import type { PageHero, PageHeroKey } from "@/types/models";

export const pageHeroesApi = {
  list: () => api.get<PageHero[]>("/heroes").then((response) => response.data),

  update: (page: PageHeroKey, mediaId: number | null) =>
    api.put<PageHero>(`/heroes/${page}`, { mediaId }).then((response) => response.data),
};
