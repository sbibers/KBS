import { useTranslation } from "react-i18next";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { Lightbulb, LineChart, Rocket, MessageCircle, Check, ArrowRight, Search, Settings } from "lucide-react";
import { servicesApi } from "@/api/services.api";
import { Section } from "@/components/ui/Section";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { HeroBanner } from "@/components/shared/HeroBanner";
import { CTASection } from "@/components/shared/CTASection";
import { Button } from "@/components/ui/Button";
import { StaggerGroup, StaggerChild, FadeIn } from "@/components/animation/FadeIn";
import { SkeletonGrid, ErrorState, EmptyState } from "@/components/ui/States";
import { MediaImage } from "@/components/ui/MediaImage";
import { pick } from "@/utils/localized";
import { pickServiceIcon } from "@/utils/serviceIcon";
import { resolveServiceImage } from "@/utils/serviceImage";
import { placeholders } from "@/utils/placeholders";
import { useSeo } from "@/hooks/useSeo";
import { officialIndustries, officialServices } from "@/content/officialContent";
import { getServiceDetails } from "@/utils/serviceDetails";

const processSteps = [
  { key: "consultation", icon: MessageCircle },
  { key: "analysis", icon: Search },
  { key: "solution", icon: Lightbulb },
  { key: "implementation", icon: Settings },
  { key: "monitoring", icon: LineChart },
  { key: "improvement", icon: Rocket },
] as const;

export const ServicesPage = () => {
  const { t, i18n } = useTranslation();
  useSeo(t("services.title"), t("services.subtitle"));

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["services"],
    queryFn: servicesApi.list,
  });
  const services = data && data.length > 0 ? data : data ? officialServices : [];
  const serviceCount = data && data.length > 0 ? data.length : officialServices.length;

  return (
    <div>
      <HeroBanner
        image={placeholders.servicesHero}
        title={t("services.title")}
        subtitle={t("services.subtitle")}
      >
        <Link to="/contact">
          <Button size="lg">
            {t("services.cta.button")}
            <ArrowRight size={18} className="rtl:rotate-180" />
          </Button>
        </Link>
      </HeroBanner>

      <Section fullBleed className="bg-surface text-center">
        <FadeIn className="mx-auto max-w-2xl">
          <h2 className="text-balance text-3xl font-extrabold text-on-surface sm:text-4xl">
            {t("services.intro.title", { count: serviceCount })}
          </h2>
          <p className="mt-4 leading-relaxed text-on-surface-variant">{t("services.intro.body")}</p>
        </FadeIn>
      </Section>

      <Section fullBleed className="bg-surface-container-low">
        {isLoading && <SkeletonGrid count={3} />}
        {isError && <ErrorState onRetry={() => refetch()} />}
        {!isLoading && !isError && services.length === 0 && <EmptyState />}
        {!isLoading && !isError && services.length > 0 && (
          <StaggerGroup className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            {services.map((service) => {
              const title = pick(service.titleEn, service.titleAr, i18n.language);
              const description = pick(service.descriptionEn, service.descriptionAr, i18n.language);
              const Icon = pickServiceIcon(service.titleEn);
              const benefits = getServiceDetails(service, i18n.language);
              const image = resolveServiceImage(service);

              return (
                <StaggerChild key={service.id}>
                  <div className="editorial-card group flex h-full flex-col overflow-hidden rounded-2xl">
                    {image ? (
                      <MediaImage
                        src={image}
                        alt={title}
                        loading="lazy"
                        className="h-44 w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-44 w-full items-center justify-center bg-space-900">
                        <Icon size={40} className="text-green-400" />
                      </div>
                    )}

                    <div className="flex flex-1 flex-col p-7">
                      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-fawn-100 text-fawn-600">
                        <Icon size={22} />
                      </div>
                      <h3 className="mt-5 text-xl font-bold text-on-surface">{title}</h3>
                      <p className="mt-2.5 text-sm leading-relaxed text-on-surface-variant">{description}</p>

                      {benefits.length > 0 && (
                        <>
                          <p className="mt-5 text-xs font-bold uppercase tracking-wider text-green-700">
                            {t("services.benefitsLabel")}
                          </p>
                          <ul className="mt-2.5 flex flex-col gap-2">
                            {benefits.map((benefit) => (
                            <li key={benefit} className="flex items-start gap-2 text-sm text-on-surface-variant">
                              <Check size={16} className="mt-0.5 shrink-0 text-green-600" />
                              {benefit}
                            </li>
                            ))}
                          </ul>
                        </>
                      )}

                      <Link to={`/services/${service.id}`} className="mt-auto pt-6">
                        <Button variant="outline" size="sm" className="w-full">
                          {t("home.services.learnMore")}
                        </Button>
                      </Link>
                    </div>
                  </div>
                </StaggerChild>
              );
            })}
          </StaggerGroup>
        )}
      </Section>

      <Section fullBleed className="bg-surface-container-low">
        <div className="grid gap-14 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-20">
          <div>
            <SectionLabel>{t("services.industries.badge")}</SectionLabel>
            <h2 className="mt-5 max-w-xl text-balance text-3xl font-extrabold leading-tight text-on-surface sm:text-5xl">
              {t("services.industries.title")}
            </h2>
            <p className="mt-6 max-w-xl text-base leading-8 text-on-surface-variant sm:text-lg">
              {t("services.industries.subtitle")}
            </p>

            <div className="mt-10 max-w-xl border-s-2 border-green-500 ps-6">
              <p className="text-base font-semibold leading-8 text-on-surface">
                {t("services.industries.flexible")}
              </p>
            </div>
          </div>

          <StaggerGroup className="grid border-t border-space-800/15 sm:grid-cols-2">
            {officialIndustries.map((industry, index) => (
              <StaggerChild key={industry.en} className="border-b border-space-800/15 sm:odd:border-e">
                <div className="grid min-h-24 grid-cols-[3rem_minmax(0,1fr)] items-start gap-3 py-6 sm:px-6 sm:ps-0">
                  <span className="pt-0.5 text-xs font-bold tracking-[0.18em] text-green-700">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <h3 className="text-base font-bold leading-7 text-on-surface sm:text-lg">
                    {pick(industry.en, industry.ar, i18n.language)}
                  </h3>
                </div>
              </StaggerChild>
            ))}
          </StaggerGroup>
        </div>
      </Section>

      <Section fullBleed className="bg-space-950">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,0.75fr)_minmax(0,1.25fr)] lg:gap-20">
          <div>
            <SectionLabel light>{t("services.process.badge")}</SectionLabel>
            <h2 className="mt-5 max-w-xl text-balance text-3xl font-extrabold leading-tight text-white sm:text-5xl">
              {t("services.process.titleBefore")}
              <span className="font-light italic text-green-400">{t("services.process.titleEmphasis")}</span>
              {t("services.process.titleAfter")}
            </h2>
          </div>

          <StaggerGroup className="border-t border-white/15">
            {processSteps.map((step, index) => (
              <StaggerChild key={step.key}>
                <article className="group grid grid-cols-[3rem_minmax(0,1fr)] gap-4 border-b border-white/15 py-7 sm:grid-cols-[4rem_minmax(0,1fr)_auto] sm:gap-6">
                  <span className="pt-0.5 text-sm font-bold tracking-[0.16em] text-green-400">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <div>
                    <h3 className="text-lg font-bold text-white sm:text-xl">
                      {t(`services.process.steps.${step.key}.title`)}
                    </h3>
                    <p className="mt-2 max-w-xl text-sm leading-7 text-white/60 sm:text-base">
                      {t(`services.process.steps.${step.key}.description`)}
                    </p>
                  </div>
                  <step.icon
                    size={23}
                    strokeWidth={1.5}
                    className="hidden text-white/35 transition-colors duration-300 group-hover:text-green-400 sm:block"
                  />
                </article>
              </StaggerChild>
            ))}
          </StaggerGroup>
        </div>
      </Section>

      <CTASection
        image={placeholders.servicesClosingCta}
        titleBefore={t("services.cta.titleBefore")}
        titleEmphasis={t("services.cta.titleEmphasis")}
        titleAfter={t("services.cta.titleAfter")}
        subtitle={t("services.cta.subtitle")}
        ctaLabel={t("services.cta.button")}
        ctaTo="/contact"
        sectionClassName="bg-surface-container-low"
        editorial
      />
    </div>
  );
};
