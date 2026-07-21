import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Newspaper } from "lucide-react";
import { pick, formatDate } from "@/utils/localized";
import { assetUrl } from "@/api/axios";
import type { News } from "@/types/models";
import { StaggerChild } from "@/components/animation/FadeIn";
import { Badge } from "@/components/ui/Card";

export const NewsCard = ({ news }: { news: News }) => {
  const { i18n } = useTranslation();
  const title = pick(news.titleEn, news.titleAr, i18n.language);
  const content = pick(news.contentEn, news.contentAr, i18n.language);
  const image = assetUrl(news.image?.url);

  return (
    <StaggerChild>
      <Link
        to={`/news/${news.id}`}
        className="group block h-full overflow-hidden rounded-3xl bg-surface-container-lowest shadow-card transition-all duration-300 hover:-translate-y-1.5 hover:shadow-premium-sm"
      >
        <div className="relative h-44 w-full overflow-hidden bg-space-900">
          {image ? (
            <img
              src={image}
              alt={title}
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center">
              <Newspaper size={32} className="text-fawn-400/60" />
            </div>
          )}
        </div>
        <div className="p-6">
          {news.publishedAt && (
            <Badge tone="success">{formatDate(news.publishedAt, i18n.language)}</Badge>
          )}
          <h3 className="mt-3 text-lg font-bold text-on-surface">{title}</h3>
          <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-on-surface-variant">{content}</p>
        </div>
      </Link>
    </StaggerChild>
  );
};
