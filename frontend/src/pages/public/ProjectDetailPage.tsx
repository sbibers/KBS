import { useParams, Link } from "react-router-dom";
import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { useQuery } from "@tanstack/react-query";
import { FolderKanban } from "lucide-react";
import { projectsApi } from "@/api/projects.api";
import { Section } from "@/components/ui/Section";
import { FadeIn } from "@/components/animation/FadeIn";
import { LoadingState, ErrorState } from "@/components/ui/States";
import { EditorialDetailHero } from "@/components/shared/EditorialDetailHero";
import { Badge } from "@/components/ui/Card";
import { assetUrl, type ApiErrorShape } from "@/api/axios";
import { pick } from "@/utils/localized";
import { useSeo } from "@/hooks/useSeo";
import { trackEvent } from "@/analytics/umami";

export const ProjectDetailPage = () => {
  const { id } = useParams();
  const { t, i18n } = useTranslation();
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
    <div>
      <EditorialDetailHero
        image={image}
        imageAlt={title}
        title={title}
        eyebrow={t("nav.projects")}
        backTo="/projects"
        backLabel={t("common.back")}
        fallback={<FolderKanban size={72} className="text-fawn-400" />}
        meta={category ? <Badge tone="gold">{category}</Badge> : undefined}
      />

      <Section fullBleed className="bg-surface" contentClassName="grid gap-12 lg:grid-cols-[minmax(0,1fr)_18rem] lg:gap-20">
        <FadeIn>
          <div className="flex items-center gap-3">
            <span className="h-px w-10 bg-green-600" />
            <span className="text-xs font-bold uppercase tracking-[0.18em] text-green-700">{t("nav.projects")}</span>
          </div>
          <p className="mt-6 whitespace-pre-line text-xl leading-9 text-on-surface sm:text-2xl sm:leading-10">{description}</p>
        </FadeIn>

        <FadeIn delay={0.08}>
          <dl className="editorial-card overflow-hidden rounded-2xl">
            <div className="border-b border-space-800/10 px-6 py-5">
              <dt className="text-xs font-bold uppercase tracking-[0.16em] text-on-surface-variant">{t("projects.category")}</dt>
              <dd className="mt-2 font-bold text-on-surface">{category || "—"}</dd>
            </div>
            <div className="px-6 py-5">
              <dt className="text-xs font-bold uppercase tracking-[0.16em] text-on-surface-variant">{t("common.status")}</dt>
              <dd className="mt-2">
                <Badge tone={project.status ? "success" : "neutral"}>
                  {project.status ? t("common.active") : t("common.inactive")}
                </Badge>
              </dd>
            </div>
          </dl>
        </FadeIn>
      </Section>
    </div>
  );
};
