import { useQuery } from "@tanstack/react-query";
import { pageHeroesApi } from "@/api/pageHeroes.api";
import type { PageHeroKey } from "@/types/models";

export const usePageHero = (page?: PageHeroKey) => {
  const query = useQuery({
    queryKey: ["page-heroes"],
    queryFn: pageHeroesApi.list,
    staleTime: 5 * 60 * 1000,
    enabled: Boolean(page),
  });

  return {
    ...query,
    hero: page ? query.data?.find((item) => item.page === page) : undefined,
  };
};
