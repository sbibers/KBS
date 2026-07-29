import { useTranslation } from "react-i18next";
import { useQuery } from "@tanstack/react-query";
import { statisticsApi } from "@/api/statistics.api";
import { Section, EyebrowPill } from "@/components/ui/Section";
import { EmphasisHeading } from "@/components/ui/EmphasisHeading";
import { FadeIn, StaggerGroup, StaggerChild } from "@/components/animation/FadeIn";
import { Counter } from "@/components/animation/Counter";
import { pick } from "@/utils/localized";
import { officialStatistics } from "@/content/officialContent";

interface StatisticsSectionProps {
  badge?: string;
  titleBefore?: string;
  titleEmphasis?: string;
  titleAfter?: string;
  className?: string;
}

export const StatisticsSection = ({
  badge,
  titleBefore,
  titleEmphasis,
  titleAfter,
  className = "bg-surface",
}: StatisticsSectionProps) => {
  const { t, i18n } = useTranslation();
  const { data } = useQuery({ queryKey: ["statistics"], queryFn: statisticsApi.list });

  const statistics = data && data.length > 0 ? data : data ? officialStatistics : [];

  if (statistics.length === 0) return null;

  return (
    <Section className={className}>
      <FadeIn>
        <EyebrowPill>{badge ?? t("home.stats.badge")}</EyebrowPill>
        <EmphasisHeading
          className="mt-4 max-w-3xl text-3xl sm:text-5xl"
          before={titleBefore ?? t("home.stats.titleBefore")}
          emphasis={titleEmphasis ?? t("home.stats.titleEmphasis")}
          after={titleAfter ?? t("home.stats.titleAfter")}
        />
      </FadeIn>

      <StaggerGroup className="mt-16 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {statistics.map((stat) => (
          <StaggerChild key={stat.id}>
            <div className="premium-card h-full rounded-3xl bg-surface-container-low p-8">
              <Counter value={stat.value} className="text-5xl font-extrabold text-space-900" />
              <p className="mt-3 text-sm leading-relaxed text-on-surface-variant">
                {pick(stat.titleEn, stat.titleAr, i18n.language)}
              </p>
            </div>
          </StaggerChild>
        ))}
      </StaggerGroup>
    </Section>
  );
};
