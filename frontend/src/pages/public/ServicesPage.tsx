import { useTranslation } from "react-i18next";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { Lightbulb, LineChart, Rocket, MessageCircle, Check, ArrowRight, Search, Settings } from "lucide-react";
import { servicesApi } from "@/api/services.api";
import { Section, EyebrowPill } from "@/components/ui/Section";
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
import { officialIndustries, officialServiceDetails, officialServices } from "@/content/officialContent";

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

  return (
    <div>
      <HeroBanner
        image={placeholders.servicesHero}
        eyebrow={t("home.services.badge")}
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

      <Section className="bg-surface text-center">
        <FadeIn className="mx-auto max-w-2xl">
          <h2 className="text-balance text-3xl font-extrabold text-on-surface sm:text-4xl">
            {t("services.intro.title")}
          </h2>
          <p className="mt-4 leading-relaxed text-on-surface-variant">{t("services.intro.body")}</p>
        </FadeIn>
      </Section>

      <Section className="bg-surface-container-low">
        {isLoading && <SkeletonGrid count={3} />}
        {isError && <ErrorState onRetry={() => refetch()} />}
        {!isLoading && !isError && services.length === 0 && <EmptyState />}
        {!isLoading && !isError && services.length > 0 && (
          <StaggerGroup className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            {services.map((service) => {
              const title = pick(service.titleEn, service.titleAr, i18n.language);
              const description = pick(service.descriptionEn, service.descriptionAr, i18n.language);
              const Icon = pickServiceIcon(service.titleEn);
              const details = officialServiceDetails[service.id];
              const benefits = details ? (i18n.language.startsWith("ar") ? details.ar : details.en) : [];
              const image = resolveServiceImage(service);

              return (
                <StaggerChild key={service.id}>
                  <div className="premium-card group flex h-full flex-col overflow-hidden rounded-3xl bg-surface-container-lowest">
                    {image ? (
                      <MediaImage
                        src={image}
                        alt={title}
                        loading="lazy"
                        className="h-44 w-full object-cover group-hover:scale-[1.035]"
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

      <Section className="bg-surface text-center">
        <FadeIn className="mx-auto max-w-3xl">
          <span className="inline-block">
            <EyebrowPill>{t("services.industries.badge")}</EyebrowPill>
          </span>
          <h2 className="mt-4 text-balance text-3xl font-extrabold text-on-surface sm:text-4xl">
            {t("services.industries.title")}
          </h2>
          <p className="mt-4 leading-relaxed text-on-surface-variant">{t("services.industries.subtitle")}</p>
          <div className="mt-8 flex flex-wrap justify-center gap-2.5">
            {officialIndustries.map((industry) => (
              <span
                key={industry.en}
                className="rounded-full bg-surface-container-low px-4 py-2 text-sm font-semibold text-on-surface"
              >
                {pick(industry.en, industry.ar, i18n.language)}
              </span>
            ))}
          </div>
          <p className="mt-7 font-semibold text-on-surface">{t("services.industries.flexible")}</p>
        </FadeIn>
      </Section>

      <Section className="bg-surface">
        <FadeIn className="text-center">
          <span className="inline-block">
            <EyebrowPill>{t("services.process.badge")}</EyebrowPill>
          </span>
          <h2 className="mx-auto mt-4 max-w-2xl text-balance text-3xl font-extrabold text-on-surface sm:text-4xl">
            {t("services.process.titleBefore")}
            <span className="font-light italic text-green-600">{t("services.process.titleEmphasis")}</span>
            {t("services.process.titleAfter")}
          </h2>
        </FadeIn>

        <StaggerGroup className="mt-14 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {processSteps.map((step, index) => (
            <StaggerChild key={step.key}>
              <div className="premium-card h-full rounded-3xl bg-surface-container-low p-7">
                <div className="flex items-center justify-between">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-green-50 text-green-600">
                    <step.icon size={22} />
                  </div>
                  <span className="text-2xl font-extrabold text-outline-variant">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                </div>
                <h3 className="mt-5 text-lg font-bold text-on-surface">
                  {t(`services.process.steps.${step.key}.title`)}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-on-surface-variant">
                  {t(`services.process.steps.${step.key}.description`)}
                </p>
              </div>
            </StaggerChild>
          ))}
        </StaggerGroup>
      </Section>

      <CTASection
        image={placeholders.servicesCta}
        titleBefore={t("services.cta.titleBefore")}
        titleEmphasis={t("services.cta.titleEmphasis")}
        titleAfter={t("services.cta.titleAfter")}
        subtitle={t("services.cta.subtitle")}
        ctaLabel={t("services.cta.button")}
        ctaTo="/contact"
        sectionClassName="bg-surface-container-low"
      />
    </div>
  );
};
