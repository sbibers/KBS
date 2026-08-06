import { useParams, Link } from "react-router-dom";
import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { useQuery } from "@tanstack/react-query";
import { Newspaper } from "lucide-react";
import { newsApi } from "@/api/news.api";
import { Section } from "@/components/ui/Section";
import { FadeIn } from "@/components/animation/FadeIn";
import { LoadingState, ErrorState } from "@/components/ui/States";
import { EditorialDetailHero } from "@/components/shared/EditorialDetailHero";
import { Badge } from "@/components/ui/Card";
import { assetUrl, type ApiErrorShape } from "@/api/axios";
import { pick, formatDate } from "@/utils/localized";
import { useSeo } from "@/hooks/useSeo";
import { trackEvent } from "@/analytics/umami";

export const NewsDetailPage = () => {
  const { id } = useParams();
  const { t, i18n } = useTranslation();
  const newsId = Number(id);

  const { data: news, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["news", newsId],
    queryFn: () => newsApi.get(newsId),
    retry: false,
  });

  const title = news ? pick(news.titleEn, news.titleAr, i18n.language) : "";
  const trackedNewsId = useRef<number | null>(null);
  useSeo(title || t("news.title"));

  useEffect(() => {
    if (!news || trackedNewsId.current === news.id) return;
    trackedNewsId.current = news.id;
    trackEvent("news_view", {
      news_id: news.id,
      news_title: news.titleEn,
      language: i18n.language,
      page_path: window.location.pathname,
    });
  }, [i18n.language, news]);

  if (isLoading) return <div className="pt-32 sm:pt-40"><LoadingState /></div>;
  if (isError && (error as ApiErrorShape)?.status !== 404) {
    return <div className="pt-32 sm:pt-40"><ErrorState onRetry={() => refetch()} /></div>;
  }
  if (!news) {
    return (
      <Section fullBleed className="bg-surface pt-32 text-center sm:pt-40" contentClassName="max-w-3xl">
        <p className="text-on-surface-variant">{t("news.detailNotFound")}</p>
        <Link to="/news" className="mt-4 inline-block text-green-600 transition-colors hover:text-green-700 hover:underline">
          {t("common.back")}
        </Link>
      </Section>
    );
  }

  const content = pick(news.contentEn, news.contentAr, i18n.language);
  const image = assetUrl(news.image?.url);

  return (
    <div>
      <EditorialDetailHero
        image={image}
        imageAlt={title}
        title={title}
        eyebrow={t("nav.news")}
        backTo="/news"
        backLabel={t("common.back")}
        fallback={<Newspaper size={72} className="text-fawn-400" />}
        meta={
          news.publishedAt ? (
            <Badge tone="success">
              {t("news.publishedOn")} {formatDate(news.publishedAt, i18n.language)}
            </Badge>
          ) : undefined
        }
      />

      <Section fullBleed className="bg-surface" contentClassName="max-w-4xl">
        <FadeIn>
          <article className="border-s-2 border-green-500 ps-6 sm:ps-10">
            <p className="whitespace-pre-line text-lg leading-9 text-on-surface sm:text-xl sm:leading-10">{content}</p>
          </article>
        </FadeIn>
      </Section>
    </div>
  );
};
