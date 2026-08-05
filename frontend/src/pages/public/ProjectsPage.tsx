import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { projectsApi } from "@/api/projects.api";
import { Section } from "@/components/ui/Section";
import { HeroBanner } from "@/components/shared/HeroBanner";
import { CTASection } from "@/components/shared/CTASection";
import { StatisticsSection } from "@/components/shared/StatisticsSection";
import { Button } from "@/components/ui/Button";
import { FadeIn } from "@/components/animation/FadeIn";
import { staggerContainer } from "@/components/animation/motionPresets";
import { ProjectCard } from "@/components/sections/ProjectCard";
import { SkeletonGrid, ErrorState, EmptyState } from "@/components/ui/States";
import { pick } from "@/utils/localized";
import { cn } from "@/utils/cn";
import { placeholders } from "@/utils/placeholders";
import { useSeo } from "@/hooks/useSeo";
import { officialIndustries } from "@/content/officialContent";

export const ProjectsPage = () => {
  const { t, i18n } = useTranslation();
  useSeo(t("projects.title"), t("projects.subtitle"));
  const reduceMotion = useReducedMotion();
  const [activeCategory, setActiveCategory] = useState<string | "all">("all");

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["projects"],
    queryFn: projectsApi.list,
  });

  // Categories are free text on each project now (no managed list to fetch)
  // -- the filter chips are just the distinct values present in the data.
  const categories = useMemo(() => {
    if (!data) return [];
    const seen = new Map<string, { categoryEn: string; categoryAr: string }>();
    for (const project of data) {
      if (!seen.has(project.categoryEn)) {
        seen.set(project.categoryEn, { categoryEn: project.categoryEn, categoryAr: project.categoryAr });
      }
    }
    return Array.from(seen.values());
  }, [data]);

  const filtered = useMemo(() => {
    if (!data) return [];
    if (activeCategory === "all") return data;
    return data.filter((project) => project.categoryEn === activeCategory);
  }, [data, activeCategory]);

  return (
    <div>
      <HeroBanner
        image={placeholders.projectsHero}
        eyebrow={t("home.projects.eyebrow")}
        title={t("projects.title")}
        subtitle={t("projects.subtitle")}
      >
        <Link to="/contact">
          <Button size="lg">
            {t("projects.cta.button")}
            <ArrowRight size={18} className="rtl:rotate-180" />
          </Button>
        </Link>
      </HeroBanner>

      <Section className="bg-surface text-center">
        <FadeIn className="mx-auto max-w-2xl">
          <h2 className="text-balance text-3xl font-extrabold text-on-surface sm:text-4xl">
            {t("projects.intro.title")}
          </h2>
          <p className="mt-4 leading-relaxed text-on-surface-variant">{t("projects.intro.body")}</p>
          <div className="mt-8 flex flex-wrap justify-center gap-2.5">
            {officialIndustries.map((industry) => (
              <span key={industry.en} className="rounded-full bg-surface-container-low px-4 py-2 text-sm font-semibold text-on-surface">
                {pick(industry.en, industry.ar, i18n.language)}
              </span>
            ))}
          </div>
          <p className="mt-7 font-semibold text-on-surface">{t("projects.flexible")}</p>
        </FadeIn>
      </Section>

      <Section className="bg-surface-container-low">
        {categories && categories.length > 0 && (
          <div className="mb-10 flex flex-wrap justify-center gap-2">
            <button
              onClick={() => setActiveCategory("all")}
              className={cn(
                "rounded-full px-4 py-2 text-sm font-semibold transition-[color,background-color,box-shadow,transform] duration-300 hover:-translate-y-0.5 active:translate-y-0 motion-reduce:transform-none",
                activeCategory === "all"
                  ? "bg-space-900 text-white"
                  : "bg-surface-container-lowest text-on-surface hover:bg-surface-container-high"
              )}
            >
              {t("projects.allCategories")}
            </button>
            {categories.map((cat) => (
              <button
                key={cat.categoryEn}
                onClick={() => setActiveCategory(cat.categoryEn)}
                className={cn(
                  "rounded-full px-4 py-2 text-sm font-semibold transition-[color,background-color,box-shadow,transform] duration-300 hover:-translate-y-0.5 active:translate-y-0 motion-reduce:transform-none",
                  activeCategory === cat.categoryEn
                    ? "bg-space-900 text-white"
                    : "bg-surface-container-lowest text-on-surface hover:bg-surface-container-high"
                )}
              >
                {pick(cat.categoryEn, cat.categoryAr, i18n.language)}
              </button>
            ))}
          </div>
        )}

        {isLoading && <SkeletonGrid count={6} />}
        {isError && <ErrorState onRetry={() => refetch()} />}
        {!isLoading && !isError && filtered.length === 0 && <EmptyState />}
        {!isLoading && !isError && filtered.length > 0 && (
          // `key={activeCategory}` remounts this grid on every filter change,
          // so `animate="visible"` (mount-triggered) reliably reveals the new
          // set of cards every time -- see the comment below for why a plain
          // `StaggerGroup` (whileInView + viewport once:true) doesn't.
          <motion.div
            key={activeCategory}
            initial={reduceMotion ? false : "hidden"}
            animate="visible"
            variants={reduceMotion ? undefined : staggerContainer}
            className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
          >
            {filtered.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </motion.div>
        )}
      </Section>

      <StatisticsSection />

      <CTASection
        image={placeholders.cta}
        titleBefore={t("projects.cta.titleBefore")}
        titleEmphasis={t("projects.cta.titleEmphasis")}
        titleAfter={t("projects.cta.titleAfter")}
        subtitle={t("projects.cta.subtitle")}
        ctaLabel={t("projects.cta.button")}
        ctaTo="/contact"
        sectionClassName="bg-surface-container-low"
      />
    </div>
  );
};
