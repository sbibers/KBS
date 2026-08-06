import { useTranslation } from "react-i18next";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { projectsApi } from "@/api/projects.api";
import { assetUrl } from "@/api/axios";
import { Section, EyebrowPill } from "@/components/ui/Section";
import { EmphasisHeading } from "@/components/ui/EmphasisHeading";
import { FadeIn } from "@/components/animation/FadeIn";
import { LoadingState } from "@/components/ui/States";
import { MediaImage } from "@/components/ui/MediaImage";
import { pick } from "@/utils/localized";
import { placeholders } from "@/utils/placeholders";

const fallbackImages = [placeholders.caseStudyAccounting, placeholders.caseStudyTax, placeholders.caseStudyProgramming];

export const CaseStudiesSection = () => {
  const { t, i18n } = useTranslation();
  const { data, isLoading } = useQuery({ queryKey: ["projects"], queryFn: projectsApi.list });

  if (!isLoading && (!data || data.length === 0)) return null;

  const projects = data?.slice(0, 3) ?? [];

  return (
    <Section fullBleed className="bg-surface-container-low">
      <FadeIn>
        <EyebrowPill>{t("home.caseStudies.badge")}</EyebrowPill>
        <EmphasisHeading
          className="mt-4 text-3xl sm:text-5xl"
          before={t("home.caseStudies.titleBefore")}
          emphasis={t("home.caseStudies.titleEmphasis")}
          after={t("home.caseStudies.titleAfter")}
        />
      </FadeIn>

      <div className="mt-14 flex flex-col gap-6">
        {isLoading && <LoadingState />}

        {!isLoading &&
          projects.map((project, index) => {
            const title = pick(project.titleEn, project.titleAr, i18n.language);
            const description = pick(project.descriptionEn, project.descriptionAr, i18n.language);
            const category = pick(project.categoryEn, project.categoryAr, i18n.language);
            const image = assetUrl(project.image?.url) ?? fallbackImages[index % fallbackImages.length];

            return (
              <FadeIn key={project.id} delay={index * 0.08}>
                <div className="premium-panel group relative flex min-h-[26rem] flex-col justify-between overflow-hidden rounded-2xl sm:min-h-[30rem]">
                  <MediaImage
                    src={image}
                    alt=""
                    loading="lazy"
                    className="absolute inset-0 h-full w-full object-cover group-hover:scale-[1.035]"
                  />
                  <div className="absolute inset-0 bg-linear-to-t from-space-950 via-space-950/35 to-space-950/10" />

                  <div className="relative flex flex-wrap gap-2 p-6 sm:p-8">
                    {category && (
                      <span className="rounded-full bg-green-500 px-3.5 py-1.5 text-xs font-bold uppercase tracking-wide text-white">
                        {category}
                      </span>
                    )}
                    {!project.status && (
                      <span className="rounded-full border border-white/40 px-3.5 py-1.5 text-xs font-bold uppercase tracking-wide text-white">
                        {t("common.inactive")}
                      </span>
                    )}
                  </div>

                  <div className="relative flex flex-wrap items-end justify-between gap-6 p-6 sm:p-8">
                    <div className="max-w-2xl rounded-2xl bg-space-950/40 p-5 backdrop-blur-sm">
                      <h3 className="text-2xl font-extrabold text-white sm:text-3xl">{title}</h3>
                      <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-white/75">{description}</p>
                    </div>
                    <Link
                      to={`/projects/${project.id}`}
                      className="inline-flex shrink-0 items-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-semibold text-space-900 transition-[background-color,box-shadow,transform] duration-300 hover:-translate-y-0.5 hover:bg-white/90 hover:shadow-premium-sm active:translate-y-0 motion-reduce:transform-none"
                    >
                      {t("home.caseStudies.viewCaseStudy")}
                      <ArrowUpRight size={16} className="rtl:-scale-x-100" />
                    </Link>
                  </div>
                </div>
              </FadeIn>
            );
          })}
      </div>

      {!isLoading && data && data.length > 3 && (
        <div className="mt-10 text-center">
          <Link
            to="/projects"
            className="inline-flex items-center gap-2 rounded-full bg-space-900 px-6 py-3.5 text-sm font-semibold text-white transition-[background-color,box-shadow,transform] duration-300 hover:-translate-y-0.5 hover:bg-space-800 hover:shadow-premium-sm active:translate-y-0 motion-reduce:transform-none"
          >
            {t("home.caseStudies.viewMore")}
            <ArrowRight size={16} className="rtl:rotate-180" />
          </Link>
        </div>
      )}
    </Section>
  );
};
