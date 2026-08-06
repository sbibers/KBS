import { useTranslation } from "react-i18next";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { newsApi } from "@/api/news.api";
import { Section } from "@/components/ui/Section";
import { HeroBanner } from "@/components/shared/HeroBanner";
import { CTASection } from "@/components/shared/CTASection";
import { Badge } from "@/components/ui/Card";
import { StaggerGroup, FadeIn } from "@/components/animation/FadeIn";
import { NewsCard } from "@/components/sections/NewsCard";
import { SkeletonGrid, ErrorState, EmptyState, LoadingState } from "@/components/ui/States";
import { MediaImage } from "@/components/ui/MediaImage";
import { assetUrl } from "@/api/axios";
import { pick, formatDate } from "@/utils/localized";
import { placeholders } from "@/utils/placeholders";
import { useSeo } from "@/hooks/useSeo";

export const NewsPage = () => {
  const { t, i18n } = useTranslation();
  useSeo(t("news.title"), t("news.subtitle"));

  const { data, isLoading, isError, refetch } = useQuery({ queryKey: ["news"], queryFn: newsApi.list });

  const [featured, ...rest] = data ?? [];

  return (
    <div>
      <HeroBanner image={placeholders.newsHero} eyebrow={t("home.news.eyebrow")} title={t("news.title")} subtitle={t("news.subtitle")} />

      <Section fullBleed className="bg-surface">
        {isLoading && <LoadingState />}
        {isError && <ErrorState onRetry={() => refetch()} />}
        {!isLoading && !isError && (!data || data.length === 0) && <EmptyState />}

        {!isLoading && !isError && featured && (
          <FadeIn>
            <Link
              to={`/news/${featured.id}`}
              className="editorial-card group grid grid-cols-1 overflow-hidden rounded-2xl lg:grid-cols-2"
            >
              <div className="relative h-64 w-full overflow-hidden bg-space-900 lg:h-full">
                {assetUrl(featured.image?.url) ? (
                  <MediaImage
                    src={assetUrl(featured.image?.url)!}
                    alt=""
                    loading="lazy"
                    className="h-full w-full object-cover group-hover:scale-[1.035]"
                  />
                ) : (
                  <MediaImage
                    src={placeholders.newsFeatured}
                    alt=""
                    loading="lazy"
                    className="h-full w-full object-cover group-hover:scale-[1.035]"
                  />
                )}
              </div>
              <div className="flex flex-col justify-center p-8 sm:p-12">
                <Badge tone="gold">{t("news.featured")}</Badge>
                {featured.publishedAt && (
                  <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-on-surface-variant">
                    {formatDate(featured.publishedAt, i18n.language)}
                  </p>
                )}
                <h2 className="mt-3 text-2xl font-extrabold text-on-surface sm:text-3xl">
                  {pick(featured.titleEn, featured.titleAr, i18n.language)}
                </h2>
                <p className="mt-3 line-clamp-3 leading-relaxed text-on-surface-variant">
                  {pick(featured.contentEn, featured.contentAr, i18n.language)}
                </p>
                <span className="mt-6 inline-flex w-fit items-center gap-2 text-sm font-semibold text-green-700">
                  {t("common.readMore")}
                  <ArrowRight size={16} className="rtl:rotate-180" />
                </span>
              </div>
            </Link>
          </FadeIn>
        )}
      </Section>

      {!isLoading && !isError && rest.length > 0 && (
        <Section fullBleed className="bg-surface-container-low">
          <StaggerGroup className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {rest.map((item) => (
              <NewsCard key={item.id} news={item} />
            ))}
          </StaggerGroup>
        </Section>
      )}

      {isLoading && (
        <Section fullBleed className="bg-surface-container-low">
          <SkeletonGrid count={3} />
        </Section>
      )}

      <CTASection
        image={placeholders.contactHero}
        titleBefore={t("news.cta.titleBefore")}
        titleEmphasis={t("news.cta.titleEmphasis")}
        titleAfter={t("news.cta.titleAfter")}
        subtitle={t("news.cta.subtitle")}
        ctaLabel={t("news.cta.button")}
        ctaTo="/contact"
        sectionClassName="bg-surface"
      />
    </div>
  );
};
