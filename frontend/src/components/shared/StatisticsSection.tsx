import { useTranslation } from "react-i18next";
import { useQuery } from "@tanstack/react-query";
import { statisticsApi } from "@/api/statistics.api";
import { Section, EyebrowPill } from "@/components/ui/Section";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { EmphasisHeading } from "@/components/ui/EmphasisHeading";
import { FadeIn, StaggerGroup, StaggerChild } from "@/components/animation/FadeIn";
import { Counter } from "@/components/animation/Counter";
import { pick } from "@/utils/localized";
import { officialStatistics } from "@/content/officialContent";
import { cn } from "@/utils/cn";

interface StatisticsSectionProps {
  badge?: string;
  titleBefore?: string;
  titleEmphasis?: string;
  titleAfter?: string;
  className?: string;
  tone?: "light" | "dark";
}

export const StatisticsSection = ({
  badge,
  titleBefore,
  titleEmphasis,
  titleAfter,
  className,
  tone = "light",
}: StatisticsSectionProps) => {
  const { t, i18n } = useTranslation();
  const { data } = useQuery({ queryKey: ["statistics"], queryFn: statisticsApi.list });

  const statistics = data && data.length > 0 ? data : data ? officialStatistics : [];

  if (statistics.length === 0) return null;

  const dark = tone === "dark";

  return (
    <Section fullBleed className={className ?? (dark ? "bg-space-950" : "bg-surface")}>
      <FadeIn>
        {dark ? (
          <SectionLabel light>{badge ?? t("home.stats.badge")}</SectionLabel>
        ) : (
          <EyebrowPill>{badge ?? t("home.stats.badge")}</EyebrowPill>
        )}
        <EmphasisHeading
          light={dark}
          className="mt-5 max-w-3xl text-3xl sm:text-5xl"
          before={titleBefore ?? t("home.stats.titleBefore")}
          emphasis={titleEmphasis ?? t("home.stats.titleEmphasis")}
          after={titleAfter ?? t("home.stats.titleAfter")}
        />
      </FadeIn>

      <StaggerGroup className={cn("mt-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4", dark ? "gap-x-8" : "gap-5")}>
        {statistics.map((stat) => (
          <StaggerChild key={stat.id}>
            <div className={cn("h-full", dark ? "border-t border-white/15 py-8" : "editorial-card rounded-2xl p-8")}>
              <Counter value={stat.value} className={cn("text-5xl font-extrabold", dark ? "text-white" : "text-space-900")} />
              <p className={cn("mt-3 text-sm leading-relaxed", dark ? "text-white/60" : "text-on-surface-variant")}>
                {pick(stat.titleEn, stat.titleAr, i18n.language)}
              </p>
            </div>
          </StaggerChild>
        ))}
      </StaggerGroup>
    </Section>
  );
};
