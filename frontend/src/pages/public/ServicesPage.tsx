import { useTranslation } from "react-i18next";
import { useQuery } from "@tanstack/react-query";
import { Check, ArrowRight, Building2, HeartPulse, ShieldCheck, TrendingUp, Wallet } from "lucide-react";
import { servicesApi } from "@/api/services.api";
import { Section } from "@/components/ui/Section";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { HeroBanner } from "@/components/shared/HeroBanner";
import { CTASection } from "@/components/shared/CTASection";
import { Button } from "@/components/ui/Button";
import { StaggerGroup, StaggerChild, FadeIn } from "@/components/animation/FadeIn";
import { SkeletonGrid, ErrorState, EmptyState } from "@/components/ui/States";
import { MediaImage } from "@/components/ui/MediaImage";
import { LocalizedLink } from "@/components/routing/LocalizedLink";
import { pick } from "@/utils/localized";
import { resolveServiceImage } from "@/utils/serviceImage";
import { servicePath } from "@/utils/serviceSlug";
import { placeholders } from "@/utils/placeholders";
import { useSeo } from "@/hooks/useSeo";
import { officialIndustries, officialServices } from "@/content/officialContent";
import { getServiceDetails } from "@/utils/serviceDetails";

const WHITE_LABEL_SOFTWARE = ["QuickBooks", "Xero", "Zoho Books", "Odoo", "SAP"];
const WHITE_LABEL_STANDARDS = ["IFRS", "GAAP"];
const whiteLabelIcons = [TrendingUp, Wallet, ShieldCheck];

export const ServicesPage = () => {
  const { t, i18n } = useTranslation();
  useSeo(t("seo.services.title"), t("seo.services.description"));

  const { data, isPending, isError, refetch } = useQuery({
    queryKey: ["services"],
    queryFn: servicesApi.list,
  });
  const services = data && data.length > 0 ? data : data ? officialServices : [];
  const serviceCount = data && data.length > 0 ? data.length : officialServices.length;
  const whiteLabelBenefits = t("services.whiteLabel.benefits", { returnObjects: true }) as Array<{ title: string; description: string }>;
  const healthcareItems = t("services.healthcare.items", { returnObjects: true }) as string[];

  return (
    <div>
      <HeroBanner
        page="SERVICES"
        image={placeholders.servicesHero}
        title={t("services.title")}
        subtitle={t("services.subtitle")}
        imageClassName="object-[76%_center] rtl:object-[24%_center] sm:object-[72%_center] sm:rtl:object-[28%_center] lg:object-center"
      >
        <LocalizedLink to="/contact">
          <Button size="lg" tabIndex={-1}>
            {t("services.cta.button")}
            <ArrowRight size={18} className="rtl:rotate-180" aria-hidden="true" />
          </Button>
        </LocalizedLink>
      </HeroBanner>

      <Section fullBleed className="bg-surface text-center">
        <FadeIn className="mx-auto max-w-2xl">
          <h2 className="text-balance text-3xl font-extrabold text-on-surface sm:text-4xl">
            {t("services.intro.title", { count: serviceCount })}
          </h2>
        </FadeIn>
      </Section>

      <Section fullBleed className="bg-surface-container-low">
        {isPending && !isError && <SkeletonGrid count={3} />}
        {isError && <ErrorState onRetry={() => refetch()} />}
        {!isPending && !isError && services.length === 0 && <EmptyState />}
        {!isPending && !isError && services.length > 0 && (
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
                              <Check size={16} className="mt-0.5 shrink-0 text-green-600" aria-hidden="true" />
                              {benefit}
                            </li>
                            ))}
                          </ul>
                        </>
                      )}

                      <div className="mt-auto pt-6">
                        <LocalizedLink
                          to={servicePath(service)}
                          className="inline-flex w-full items-center justify-center rounded-full border border-space-800/15 px-3.5 py-2 text-sm font-semibold text-space-800 transition-[color,background-color,box-shadow,transform] duration-300 hover:-translate-y-0.5 hover:bg-space-800/5 hover:shadow-card motion-reduce:transform-none"
                        >
                          <span className="sr-only">{title}: </span>
                          {t("home.services.learnMore")}
                        </LocalizedLink>
                      </div>
                    </div>
                  </div>
                </StaggerChild>
              );
            })}
          </StaggerGroup>
        )}
      </Section>

      {/* White-label accounting for accounting firms */}
      <Section fullBleed id="white-label" className="bg-space-950">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-20">
          <FadeIn className="relative lg:sticky lg:top-28 lg:self-start">
            <SectionLabel light>{t("services.whiteLabel.badge")}</SectionLabel>
            <h2 className="mt-5 max-w-xl text-balance text-3xl font-extrabold leading-tight text-white sm:text-5xl">
              {t("services.whiteLabel.title")}
            </h2>
            <p className="mt-6 max-w-xl text-base leading-8 text-white/70 sm:text-lg">{t("services.whiteLabel.body")}</p>

            <dl className="mt-10 grid max-w-xl gap-6 border-s-2 border-green-400 ps-6">
              <div>
                <dt className="text-xs font-bold uppercase tracking-[0.16em] text-green-400">{t("services.whiteLabel.softwareLabel")}</dt>
                <dd className="mt-3 flex flex-wrap gap-2" dir="ltr">
                  {WHITE_LABEL_SOFTWARE.map((name) => (
                    <span key={name} className="rounded-full border border-white/15 bg-white/5 px-3 py-1 text-sm font-semibold text-white">{name}</span>
                  ))}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-bold uppercase tracking-[0.16em] text-green-400">{t("services.whiteLabel.standardsLabel")}</dt>
                <dd className="mt-3 flex flex-wrap gap-2" dir="ltr">
                  {WHITE_LABEL_STANDARDS.map((name) => (
                    <span key={name} className="rounded-full border border-white/15 bg-white/5 px-3 py-1 text-sm font-semibold text-white">{name}</span>
                  ))}
                </dd>
              </div>
            </dl>
          </FadeIn>

          <StaggerGroup className="border-t border-white/15">
            {whiteLabelBenefits.map((benefit, index) => {
              const Icon = whiteLabelIcons[index] ?? Building2;
              return (
                <StaggerChild key={benefit.title}>
                  <article className="grid grid-cols-[3rem_minmax(0,1fr)] gap-4 border-b border-white/15 py-7 sm:grid-cols-[4rem_minmax(0,1fr)] sm:gap-6">
                    <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-green-400/10 text-green-400">
                      <Icon size={20} aria-hidden="true" />
                    </span>
                    <div>
                      <h3 className="text-lg font-bold text-white sm:text-xl">{benefit.title}</h3>
                      <p className="mt-2 max-w-xl leading-7 text-white/65">{benefit.description}</p>
                    </div>
                  </article>
                </StaggerChild>
              );
            })}
          </StaggerGroup>
        </div>
      </Section>

      {/* Healthcare providers */}
      <Section fullBleed id="healthcare" className="bg-surface">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-center lg:gap-20">
          <FadeIn>
            <SectionLabel>{t("services.healthcare.badge")}</SectionLabel>
            <h2 className="mt-5 max-w-xl text-balance text-3xl font-extrabold leading-tight text-on-surface sm:text-5xl">
              {t("services.healthcare.title")}
            </h2>
            <p className="mt-6 max-w-xl text-base leading-8 text-on-surface-variant sm:text-lg">{t("services.healthcare.body")}</p>
          </FadeIn>
          <StaggerGroup className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {healthcareItems.map((item) => (
              <StaggerChild key={item}>
                <div className="editorial-card flex h-full items-center gap-4 rounded-2xl p-5">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-green-50 text-green-600">
                    <HeartPulse size={20} aria-hidden="true" />
                  </span>
                  <span className="font-bold text-on-surface">{item}</span>
                </div>
              </StaggerChild>
            ))}
          </StaggerGroup>
        </div>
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
