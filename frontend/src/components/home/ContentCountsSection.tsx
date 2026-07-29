import { useTranslation } from "react-i18next";
import { useQuery } from "@tanstack/react-query";
import { jobsApi } from "@/api/jobs.api";
import { newsApi } from "@/api/news.api";
import { projectsApi } from "@/api/projects.api";
import { servicesApi } from "@/api/services.api";
import { Section, EyebrowPill } from "@/components/ui/Section";
import { EmphasisHeading } from "@/components/ui/EmphasisHeading";
import { FadeIn, StaggerChild, StaggerGroup } from "@/components/animation/FadeIn";
import { Counter } from "@/components/animation/Counter";

const REFRESH_INTERVAL = 30_000;

export const ContentCountsSection = () => {
  const { t } = useTranslation();
  const queryOptions = { refetchInterval: REFRESH_INTERVAL, refetchOnWindowFocus: true } as const;

  const services = useQuery({ queryKey: ["services"], queryFn: servicesApi.list, ...queryOptions });
  const projects = useQuery({ queryKey: ["projects"], queryFn: projectsApi.list, ...queryOptions });
  const news = useQuery({ queryKey: ["news"], queryFn: newsApi.list, ...queryOptions });
  const jobs = useQuery({ queryKey: ["jobs"], queryFn: jobsApi.list, ...queryOptions });

  const counts = [
    { key: "services", value: services.data?.length, isError: services.isError },
    { key: "projects", value: projects.data?.length, isError: projects.isError },
    { key: "news", value: news.data?.length, isError: news.isError },
    { key: "jobs", value: jobs.data?.length, isError: jobs.isError },
  ];

  return (
    <Section className="bg-surface-container-low">
      <FadeIn>
        <EyebrowPill>{t("home.contentCounts.badge")}</EyebrowPill>
        <EmphasisHeading
          className="mt-4 max-w-3xl text-3xl sm:text-5xl"
          before={t("home.contentCounts.titleBefore")}
          emphasis={t("home.contentCounts.titleEmphasis")}
          after={t("home.contentCounts.titleAfter")}
        />
      </FadeIn>

      <StaggerGroup className="mt-16 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {counts.map((count) => (
          <StaggerChild key={count.key}>
            <div className="premium-card h-full rounded-3xl bg-surface-container-lowest p-8">
              <Counter
                value={count.isError ? "—" : count.value === undefined ? "—" : String(count.value)}
                className="text-5xl font-extrabold text-space-900"
              />
              <p className="mt-3 text-sm leading-relaxed text-on-surface-variant">
                {t(`home.contentCounts.${count.key}`)}
              </p>
            </div>
          </StaggerChild>
        ))}
      </StaggerGroup>
    </Section>
  );
};
