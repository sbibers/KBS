import { useTranslation } from "react-i18next";
import { useQuery } from "@tanstack/react-query";
import { MapPin, Clock, ArrowRight, ArrowLeft } from "lucide-react";
import { jobsApi } from "@/api/jobs.api";
import { Section } from "@/components/ui/Section";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { HeroBanner } from "@/components/shared/HeroBanner";
import { EmphasisHeading } from "@/components/ui/EmphasisHeading";
import { StaggerGroup, StaggerChild, FadeIn } from "@/components/animation/FadeIn";
import { ErrorState } from "@/components/ui/States";
import { LocalizedLink } from "@/components/routing/LocalizedLink";
import { TrainingBanner } from "@/components/shared/TrainingBanner";
import { Button } from "@/components/ui/Button";
import { MediaImage } from "@/components/ui/MediaImage";
import { pick } from "@/utils/localized";
import { placeholders } from "@/utils/placeholders";
import { useSeo } from "@/hooks/useSeo";

const whyValues = [
  { key: "integrity" },
  { key: "professionalism" },
  { key: "innovation" },
  { key: "partnership" },
  { key: "commitment" },
] as const;

export const CareersPage = () => {
  const { t, i18n } = useTranslation();
  useSeo(t("seo.careers.title"), t("seo.careers.description"));
  const isRtl = i18n.language.startsWith("ar");
  const ArrowIcon = isRtl ? ArrowLeft : ArrowRight;

  const { data, isError, refetch } = useQuery({ queryKey: ["jobs"], queryFn: jobsApi.list });
  const openJobs = (data ?? []).filter((job) => job.status === "OPEN");
  const hasOpenings = openJobs.length > 0;

  return (
    <div>
      <HeroBanner
        page="CAREERS"
        image={placeholders.careersHero}
        title={t("careers.title")}
        subtitle={t("careers.subtitle")}
        imageClassName="object-[72%_center] rtl:object-[28%_center] sm:object-[68%_center] sm:rtl:object-[32%_center] lg:object-center"
      >
        {hasOpenings && (
          <div className="flex w-fit">
            <a href="#openings">
              <Button size="lg" tabIndex={-1}>
                {t("careers.viewJobs")}
                <ArrowIcon size={18} aria-hidden="true" />
              </Button>
            </a>
          </div>
        )}
      </HeroBanner>

      <Section fullBleed className="bg-surface">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-end lg:gap-20">
          <FadeIn>
            <SectionLabel>{t("careers.intro.badge")}</SectionLabel>
            <EmphasisHeading
              className="mt-5 max-w-xl text-3xl leading-tight sm:text-5xl"
              before={t("careers.intro.titleBefore")}
              emphasis={t("careers.intro.titleEmphasis")}
              after={t("careers.intro.titleAfter")}
            />
          </FadeIn>
          <FadeIn delay={0.08} className="border-s-2 border-green-500 ps-6 sm:ps-8">
            <p className="text-lg leading-8 text-on-surface-variant">{t("careers.intro.body")}</p>
            <p className="mt-5 font-semibold leading-7 text-on-surface">{t("careers.intro.note")}</p>
          </FadeIn>
        </div>
      </Section>

      {isError && (
        <Section fullBleed className="bg-surface-container-low" contentClassName="max-w-4xl">
          <ErrorState onRetry={() => refetch()} />
        </Section>
      )}

      {/* The list and its hero button only exist while there are open vacancies. */}
      {hasOpenings && (
        <Section fullBleed id="openings" className="scroll-mt-24 bg-surface-container-low" contentClassName="max-w-4xl">
          <FadeIn className="mx-auto mb-12 max-w-2xl text-center">
            <h2 className="mt-4 text-balance text-3xl font-extrabold text-on-surface sm:text-4xl">
              {t("careers.openings.title")}
            </h2>
            <p className="mt-4 leading-relaxed text-on-surface-variant">{t("careers.openings.subtitle")}</p>
          </FadeIn>
          <StaggerGroup className="flex flex-col gap-4">
            {openJobs.map((job) => {
              const title = pick(job.titleEn, job.titleAr, i18n.language);
              const description = pick(job.descriptionEn, job.descriptionAr, i18n.language);
              return (
                <StaggerChild key={job.id}>
                  <div className="editorial-card rounded-2xl p-6 sm:p-8">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div>
                        <h3 className="text-xl font-bold text-on-surface">{title}</h3>
                        <div className="mt-2 flex flex-wrap gap-4 text-sm text-on-surface-variant">
                          {job.location && (
                            <span className="flex items-center gap-1.5">
                              <MapPin size={14} aria-hidden="true" /> {job.location}
                            </span>
                          )}
                          {job.employmentType && (
                            <span className="flex items-center gap-1.5">
                              <Clock size={14} aria-hidden="true" /> {job.employmentType}
                            </span>
                          )}
                        </div>
                      </div>
                      <LocalizedLink to={`/careers/${job.id}/apply`}>
                        <Button size="sm" tabIndex={-1}>
                          <span className="sr-only">{title}: </span>
                          {t("careers.applyNow")}
                          <ArrowIcon size={16} aria-hidden="true" />
                        </Button>
                      </LocalizedLink>
                    </div>
                    <p className="mt-4 line-clamp-3 text-sm leading-relaxed text-on-surface-variant">{description}</p>
                  </div>
                </StaggerChild>
              );
            })}
          </StaggerGroup>
        </Section>
      )}

      <TrainingBanner className="bg-surface-container-low" />

      <Section fullBleed className="bg-space-950">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-20">
          <div className="relative lg:sticky lg:top-28 lg:self-start">
            <SectionLabel light>{t("careers.why.badge")}</SectionLabel>
            <EmphasisHeading
              light
              className="mt-5 max-w-xl text-3xl leading-tight sm:text-5xl"
              before={t("careers.why.titleBefore")}
              emphasis={t("careers.why.titleEmphasis")}
              after={t("careers.why.titleAfter")}
            />
          </div>

          <StaggerGroup className="border-t border-white/15">
            {whyValues.map((value, index) => (
              <StaggerChild key={value.key}>
                <article className="group grid grid-cols-[3rem_minmax(0,1fr)] gap-4 border-b border-white/15 py-7 sm:grid-cols-[4rem_minmax(0,1fr)] sm:gap-6">
                  <span className="pt-0.5 text-sm font-bold tracking-[0.16em] text-green-400">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <div>
                    <h3 className="text-lg font-bold text-white sm:text-xl">
                      {t(`careers.why.values.${value.key}.title`)}
                    </h3>
                    <p className="mt-2 max-w-xl leading-7 text-white/60">
                      {t(`careers.why.values.${value.key}.description`)}
                    </p>
                  </div>
                </article>
              </StaggerChild>
            ))}
          </StaggerGroup>
        </div>
      </Section>

      <Section fullBleed className="bg-surface py-0 sm:py-0" contentClassName="max-w-none px-0 sm:px-0">
        <FadeIn>
          <div className="relative flex min-h-[clamp(26rem,65svh,42rem)] items-center overflow-hidden sm:min-h-[clamp(30rem,65svh,42rem)] lg:min-h-[42rem]">
            <MediaImage
              src={placeholders.careersCulture}
              alt=""
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover object-[72%_center] rtl:object-[28%_center] sm:object-[68%_center] sm:rtl:object-[32%_center]"
            />
            <div className="absolute inset-0 bg-space-950/70 lg:bg-transparent lg:bg-linear-to-r lg:from-space-950/95 lg:via-space-950/75 lg:to-space-950/10" />
            <div className="relative mx-auto flex w-full max-w-7xl px-5 sm:px-8">
              <div className="max-w-2xl py-20 sm:py-24">
                <EmphasisHeading
                  light
                  className="mt-5 text-3xl sm:text-5xl"
                  before={t("careers.culture.titleBefore")}
                  emphasis={t("careers.culture.titleEmphasis")}
                  after={t("careers.culture.titleAfter")}
                />
                <p className="mt-6 max-w-xl text-base leading-8 text-white/75">{t("careers.culture.body")}</p>

                <div className="mt-10 max-w-xl border-t border-white/20 pt-8">
                  <EmphasisHeading
                    light
                    className="text-2xl sm:text-3xl"
                    before={t("careers.cta.titleBefore")}
                    emphasis={t("careers.cta.titleEmphasis")}
                    after={t("careers.cta.titleAfter")}
                  />
                  <p className="mt-4 leading-7 text-white/70">{t("careers.cta.subtitle")}</p>
                  <LocalizedLink to="/contact" className="mt-6 inline-block">
                    <Button tabIndex={-1}>
                      {t("careers.cta.button")}
                      <ArrowIcon size={17} aria-hidden="true" />
                    </Button>
                  </LocalizedLink>
                </div>
              </div>
            </div>
          </div>
        </FadeIn>
      </Section>
    </div>
  );
};
