import { useCallback, useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { projectsApi } from "@/api/projects.api";
import { assetUrl } from "@/api/axios";
import { premiumEase } from "@/components/animation/motionPresets";
import { Section } from "@/components/ui/Section";
import { ErrorState, EmptyState, LoadingState } from "@/components/ui/States";
import { MediaImage } from "@/components/ui/MediaImage";
import { pick } from "@/utils/localized";
import { placeholders } from "@/utils/placeholders";

const fallbackImages = [placeholders.caseStudyAccounting, placeholders.caseStudyTax, placeholders.caseStudyProgramming];
const ROTATION_INTERVAL = 5000;

export const CaseStudiesSection = () => {
  const { t, i18n } = useTranslation();
  const reduceMotion = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["projects"],
    queryFn: projectsApi.list,
  });
  const projects = useMemo(() => data ?? [], [data]);
  const projectCount = projects.length;
  const activeProject = projects[activeIndex];

  const showNext = useCallback(() => {
    setActiveIndex((current) => (projectCount > 0 ? (current + 1) % projectCount : 0));
  }, [projectCount]);

  const showPrevious = useCallback(() => {
    setActiveIndex((current) => (projectCount > 0 ? (current - 1 + projectCount) % projectCount : 0));
  }, [projectCount]);

  useEffect(() => {
    setActiveIndex((current) => (projectCount > 0 ? current % projectCount : 0));
  }, [projectCount]);

  useEffect(() => {
    if (projectCount <= 1) return;
    const timer = window.setTimeout(showNext, ROTATION_INTERVAL);
    return () => window.clearTimeout(timer);
  }, [activeIndex, projectCount, showNext]);

  useEffect(() => {
    if (projectCount <= 1) return;
    const nextProject = projects[(activeIndex + 1) % projectCount];
    const nextImage = assetUrl(nextProject.image?.url);
    if (!nextImage) return;

    const preload = new Image();
    preload.src = nextImage;
  }, [activeIndex, projectCount, projects]);

  if (isLoading) {
    return (
      <Section fullBleed className="bg-space-950">
        <LoadingState />
      </Section>
    );
  }

  if (isError) {
    return (
      <Section fullBleed className="bg-space-950">
        <ErrorState onRetry={() => refetch()} />
      </Section>
    );
  }

  if (!activeProject) {
    return (
      <Section fullBleed className="bg-surface">
        <EmptyState />
      </Section>
    );
  }

  const title = pick(activeProject.titleEn, activeProject.titleAr, i18n.language);
  const description = pick(activeProject.descriptionEn, activeProject.descriptionAr, i18n.language);
  const category = pick(activeProject.categoryEn, activeProject.categoryAr, i18n.language);
  const activeImage = assetUrl(activeProject.image?.url)
    ?? fallbackImages[activeIndex % fallbackImages.length];

  return (
    <section className="relative flex min-h-[clamp(32rem,78svh,47.5rem)] w-full overflow-hidden bg-space-950 sm:min-h-[clamp(36rem,78svh,47.5rem)] lg:min-h-[47.5rem]">
      <AnimatePresence initial={false} mode="sync">
        <motion.div
          key={activeProject.id}
          initial={reduceMotion ? false : { opacity: 0, scale: 1.035 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 1.015 }}
          transition={reduceMotion ? { duration: 0 } : { duration: 0.85, ease: premiumEase }}
          className="absolute inset-0"
        >
          <MediaImage src={activeImage} alt={title} loading="lazy" className="h-full w-full object-cover" />
        </motion.div>
      </AnimatePresence>

      <div className="absolute inset-0 bg-linear-to-r from-space-950/58 via-space-950/34 to-space-950/8 rtl:bg-linear-to-l" />
      <div className="absolute inset-0 bg-linear-to-t from-space-950/48 via-transparent to-space-950/18" />
      <div className="bg-grid-fawn absolute inset-0 opacity-15" />

      <div className="relative z-10 mx-auto flex min-h-[clamp(32rem,78svh,47.5rem)] w-full max-w-7xl flex-col px-5 py-16 sm:min-h-[clamp(36rem,78svh,47.5rem)] sm:px-8 sm:py-20 lg:min-h-[47.5rem]">
        <div className="flex flex-wrap items-start justify-between gap-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-green-400">
              {t("home.caseStudies.badge")}
            </p>
            <h2 className="mt-4 max-w-2xl text-balance text-3xl font-extrabold leading-tight text-white sm:text-5xl">
              {t("home.caseStudies.titleBefore")}
              <span className="text-green-400">{t("home.caseStudies.titleEmphasis")}</span>
              {t("home.caseStudies.titleAfter")}
            </h2>
          </div>

          <Link
            to="/projects"
            className="inline-flex shrink-0 items-center gap-2 rounded-full border border-white/20 bg-space-950/25 px-5 py-2.5 text-sm font-semibold text-white backdrop-blur-md transition-[border-color,background-color,transform] duration-300 hover:-translate-y-0.5 hover:border-green-400/50 hover:bg-space-950/45 motion-reduce:transform-none"
          >
            {t("home.caseStudies.viewMore")}
            <ArrowRight size={16} className="rtl:rotate-180" />
          </Link>
        </div>

        <div className="mt-auto flex flex-col gap-9 pt-20 lg:flex-row lg:items-end lg:justify-between">
          <AnimatePresence initial={false} mode="wait">
            <motion.div
              key={activeProject.id}
              initial={reduceMotion ? false : { opacity: 0, x: i18n.dir() === "rtl" ? -28 : 28 }}
              animate={{ opacity: 1, x: 0 }}
              exit={reduceMotion ? { opacity: 0 } : { opacity: 0, x: i18n.dir() === "rtl" ? 18 : -18 }}
              transition={reduceMotion ? { duration: 0 } : { duration: 0.55, ease: premiumEase }}
              className="max-w-2xl"
            >
              <div className="flex flex-wrap items-center gap-3">
                <p className="text-sm font-bold tracking-[0.16em] text-green-400">
                  {String(activeIndex + 1).padStart(2, "0")} / {String(projectCount).padStart(2, "0")}
                </p>
                {category && (
                  <span className="rounded-full border border-green-400/45 bg-space-950/30 px-3 py-1 text-xs font-bold uppercase tracking-wide text-green-300 backdrop-blur-md">
                    {category}
                  </span>
                )}
              </div>
              <h3 className="mt-4 text-balance text-4xl font-extrabold leading-tight text-white sm:text-6xl">
                {title}
              </h3>
              <p className="mt-5 max-w-xl text-base leading-8 text-white/72 sm:text-lg">{description}</p>
              <Link
                to={`/projects/${activeProject.id}`}
                className="mt-8 inline-flex items-center gap-2 rounded-full bg-green-500 px-6 py-3 text-sm font-bold text-white transition-[background-color,transform,box-shadow] duration-300 hover:-translate-y-0.5 hover:bg-green-600 hover:shadow-premium-sm motion-reduce:transform-none"
              >
                {t("home.caseStudies.viewCaseStudy")}
                <ArrowUpRight size={16} className="rtl:-scale-x-100" />
              </Link>
            </motion.div>
          </AnimatePresence>

          {projectCount > 1 && (
            <div className="shrink-0 lg:w-80">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={showPrevious}
                    aria-label="Previous project"
                    className="flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-space-950/30 text-white backdrop-blur-md transition-colors hover:border-green-400/50 hover:bg-white/10"
                  >
                    <ArrowLeft size={18} className="rtl:rotate-180" />
                  </button>
                  <button
                    type="button"
                    onClick={showNext}
                    aria-label="Next project"
                    className="flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-space-950/30 text-white backdrop-blur-md transition-colors hover:border-green-400/50 hover:bg-white/10"
                  >
                    <ArrowRight size={18} className="rtl:rotate-180" />
                  </button>
                </div>

                <div className="flex items-center gap-1.5">
                  {projects.map((project, index) => (
                    <button
                      key={project.id}
                      type="button"
                      onClick={() => setActiveIndex(index)}
                      aria-label={`Show ${pick(project.titleEn, project.titleAr, i18n.language)}`}
                      aria-current={index === activeIndex ? "true" : undefined}
                      className={`h-2 rounded-full transition-[width,background-color] duration-300 ${
                        index === activeIndex ? "w-7 bg-green-400" : "w-2 bg-white/45 hover:bg-white/75"
                      }`}
                    />
                  ))}
                </div>
              </div>

              <div className="mt-5 h-px overflow-hidden bg-white/20">
                <motion.span
                  key={activeProject.id}
                  initial={reduceMotion ? { scaleX: 1 } : { scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={reduceMotion ? { duration: 0 } : { duration: ROTATION_INTERVAL / 1000, ease: "linear" }}
                  className="block h-full origin-left bg-green-400 rtl:origin-right"
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
