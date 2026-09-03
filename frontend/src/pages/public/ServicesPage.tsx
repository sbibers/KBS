import { useTranslation } from "react-i18next";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { Check, ArrowRight } from "lucide-react";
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
import { resolveServiceImage } from "@/utils/serviceImage";
import { placeholders } from "@/utils/placeholders";
import { useSeo } from "@/hooks/useSeo";
import { officialIndustries, officialServices } from "@/content/officialContent";
import { getServiceDetails } from "@/utils/serviceDetails";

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
        page="SERVICES"
        image={placeholders.servicesHero}
        title={t("services.title")}
        subtitle={t("services.subtitle")}
        imageClassName="object-[76%_center] rtl:object-[24%_center] sm:object-[72%_center] sm:rtl:object-[28%_center] lg:object-center"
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
              const benefits = getServiceDetails(service, i18n.language);
              const image = resolveServiceImage(service);

              return (
                <StaggerChild key={service.id}>
                  <div className="editorial-card group flex h-full flex-col overflow-hidden rounded-2xl">
                    <div className="relative aspect-[16/10] w-full overflow-hidden bg-space-900">
                      {image ? (
                        <MediaImage
                          src={image}
                          alt={title}
                          loading="lazy"
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="h-full w-full bg-space-900" aria-hidden="true" />
                      )}
                    </div>

                    <div className="flex flex-1 flex-col p-7">
                      <h3 className="text-xl font-bold text-on-surface">{title}</h3>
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

      <Section fullBleed className="bg-space-950">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-20">
          <FadeIn className="relative lg:sticky lg:top-28 lg:self-start">
            <SectionLabel light>{t("services.industries.badge")}</SectionLabel>
            <h2 className="mt-5 max-w-xl text-balance text-3xl font-extrabold leading-tight text-white sm:text-5xl">
              {t("services.industries.title")}
            </h2>
            <p className="mt-6 max-w-xl text-base leading-8 text-white/65 sm:text-lg">
              {t("services.industries.subtitle")}
            </p>

            <div className="mt-10 max-w-xl border-s-2 border-green-400 ps-6">
              <p className="text-base font-semibold leading-8 text-white">
                {t("services.industries.flexible")}
              </p>
            </div>
          </FadeIn>

          <StaggerGroup className="border-t border-white/15">
            {officialIndustries.map((industry, index) => (
              <StaggerChild key={industry.en}>
                <article className="group grid grid-cols-[3rem_minmax(0,1fr)] gap-4 border-b border-white/15 py-7 sm:grid-cols-[4rem_minmax(0,1fr)] sm:gap-6">
                  <span className="pt-0.5 text-sm font-bold tracking-[0.16em] text-green-400">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <h3 className="text-lg font-bold text-white sm:text-xl">
                    {pick(industry.en, industry.ar, i18n.language)}
                  </h3>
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
