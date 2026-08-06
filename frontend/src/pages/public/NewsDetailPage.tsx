import { useParams, Link } from "react-router-dom";
import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, ArrowRight, Newspaper } from "lucide-react";
import { newsApi } from "@/api/news.api";
import { Section } from "@/components/ui/Section";
import { FadeIn } from "@/components/animation/FadeIn";
import { LoadingState, ErrorState } from "@/components/ui/States";
import { MediaImage } from "@/components/ui/MediaImage";
import { Badge } from "@/components/ui/Card";
import { assetUrl, type ApiErrorShape } from "@/api/axios";
import { pick, formatDate } from "@/utils/localized";
import { useSeo } from "@/hooks/useSeo";
import { trackEvent } from "@/analytics/umami";

export const NewsDetailPage = () => {
  const { id } = useParams();
  const { t, i18n } = useTranslation();
  const isRtl = i18n.language.startsWith("ar");
  const BackIcon = isRtl ? ArrowRight : ArrowLeft;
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
    <Section fullBleed className="bg-surface pt-32 sm:pt-40" contentClassName="max-w-3xl">
      <FadeIn>
        <Link
          to="/news"
          className="inline-flex items-center gap-2 text-sm font-medium text-on-surface-variant transition-colors hover:text-green-600"
        >
          <BackIcon size={16} />
          {t("common.back")}
        </Link>

        {image ? (
          <MediaImage
            src={image}
            alt={title}
            loading="eager"
            className="editorial-card mt-6 h-80 w-full rounded-2xl object-cover"
          />
        ) : (
          <div className="mt-6 flex h-80 w-full items-center justify-center rounded-2xl bg-space-900">
            <Newspaper size={56} className="text-fawn-400" />
          </div>
        )}

        {news.publishedAt && (
          <span className="mt-6 block">
            <Badge tone="success">
              {t("news.publishedOn")} {formatDate(news.publishedAt, i18n.language)}
            </Badge>
          </span>
        )}
        <h1 className="mt-4 text-3xl font-extrabold text-on-surface sm:text-4xl">{title}</h1>
        <p className="mt-5 whitespace-pre-line text-lg leading-relaxed text-on-surface-variant">{content}</p>
      </FadeIn>
    </Section>
  );
};
