import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { pick } from "@/utils/localized";
import { assetUrl } from "@/api/axios";
import type { Project } from "@/types/models";
import { StaggerChild } from "@/components/animation/FadeIn";
import { Badge } from "@/components/ui/Card";
import { FolderKanban } from "lucide-react";

export const ProjectCard = ({ project }: { project: Project }) => {
  const { i18n, t } = useTranslation();
  const title = pick(project.titleEn, project.titleAr, i18n.language);
  const description = pick(project.descriptionEn, project.descriptionAr, i18n.language);
  const category = project.category ? pick(project.category.nameEn, project.category.nameAr, i18n.language) : null;
  const image = assetUrl(project.image?.url);

  return (
    <StaggerChild>
      <Link
        to={`/projects/${project.id}`}
        className="group block h-full overflow-hidden rounded-3xl bg-surface-container-lowest shadow-card transition-all duration-300 hover:-translate-y-1.5 hover:shadow-premium-sm"
      >
        <div className="relative h-48 w-full overflow-hidden bg-space-900">
          {image ? (
            <img
              src={image}
              alt={title}
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center">
              <FolderKanban size={36} className="text-fawn-400/60" />
            </div>
          )}
          {category && (
            <span className="absolute top-3 rtl:right-3 ltr:left-3">
              <Badge tone="gold">{category}</Badge>
            </span>
          )}
          {!project.status && (
            <span className="absolute top-3 rtl:left-3 ltr:right-3">
              <Badge tone="neutral">{t("common.inactive")}</Badge>
            </span>
          )}
        </div>
        <div className="p-6">
          <h3 className="text-lg font-bold text-on-surface">{title}</h3>
          <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-on-surface-variant">{description}</p>
        </div>
      </Link>
    </StaggerChild>
  );
};
