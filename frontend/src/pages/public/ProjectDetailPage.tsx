import { useParams, Link } from "react-router-dom";
import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, ArrowRight, FolderKanban } from "lucide-react";
import { projectsApi } from "@/api/projects.api";
import { Section } from "@/components/ui/Section";
import { FadeIn } from "@/components/animation/FadeIn";
import { LoadingState, ErrorState } from "@/components/ui/States";
import { MediaImage } from "@/components/ui/MediaImage";
import { Badge } from "@/components/ui/Card";
import { assetUrl, type ApiErrorShape } from "@/api/axios";
import { pick } from "@/utils/localized";
import { useSeo } from "@/hooks/useSeo";
import { trackEvent } from "@/analytics/umami";

export const ProjectDetailPage = () => {
  const { id } = useParams();
  const { t, i18n } = useTranslation();
  const isRtl = i18n.language.startsWith("ar");
  const BackIcon = isRtl ? ArrowRight : ArrowLeft;
  const projectId = Number(id);

  const { data: project, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["project", projectId],
    queryFn: () => projectsApi.get(projectId),
    retry: false,
  });

  const title = project ? pick(project.titleEn, project.titleAr, i18n.language) : "";
  const trackedProjectId = useRef<number | null>(null);
  useSeo(title || t("projects.title"));

  useEffect(() => {
    if (!project || trackedProjectId.current === project.id) return;
    trackedProjectId.current = project.id;
    trackEvent("project_view", {
      project_id: project.id,
      project_name: project.titleEn,
      project_category: project.categoryEn,
      language: i18n.language,
      page_path: window.location.pathname,
    });
  }, [i18n.language, project]);

  if (isLoading) return <div className="pt-32 sm:pt-40"><LoadingState /></div>;
  if (isError && (error as ApiErrorShape)?.status !== 404) {
    return <div className="pt-32 sm:pt-40"><ErrorState onRetry={() => refetch()} /></div>;
  }
  if (!project) {
    return (
      <Section fullBleed className="bg-surface pt-32 text-center sm:pt-40" contentClassName="max-w-4xl">
        <p className="text-on-surface-variant">{t("projects.detailNotFound")}</p>
        <Link to="/projects" className="mt-4 inline-block text-green-600 transition-colors hover:text-green-700 hover:underline">
          {t("common.back")}
        </Link>
      </Section>
    );
  }

  const description = pick(project.descriptionEn, project.descriptionAr, i18n.language);
  const category = pick(project.categoryEn, project.categoryAr, i18n.language);
  const image = assetUrl(project.image?.url);

  return (
    <Section fullBleed className="bg-surface pt-32 sm:pt-40" contentClassName="max-w-4xl">
      <FadeIn>
        <Link
          to="/projects"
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
            <FolderKanban size={56} className="text-fawn-400" />
          </div>
        )}

        <div className="mt-6 flex flex-wrap items-center gap-3">
          {category && <Badge tone="gold">{category}</Badge>}
          {!project.status && <Badge tone="neutral">{t("common.inactive")}</Badge>}
        </div>
        <h1 className="mt-3 text-3xl font-extrabold text-on-surface sm:text-4xl">{title}</h1>
        <p className="mt-5 whitespace-pre-line text-lg leading-relaxed text-on-surface-variant">{description}</p>
      </FadeIn>
    </Section>
  );
};
