import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useQuery } from "@tanstack/react-query";
import { MapPin, Clock, ArrowRight, ArrowLeft, Briefcase, ShieldCheck, BadgeCheck, Lightbulb, Handshake, Target } from "lucide-react";
import { jobsApi } from "@/api/jobs.api";
import { Section, EyebrowPill } from "@/components/ui/Section";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { HeroBanner } from "@/components/shared/HeroBanner";
import { EmphasisHeading } from "@/components/ui/EmphasisHeading";
import { StaggerGroup, StaggerChild, FadeIn } from "@/components/animation/FadeIn";
import { LoadingState, ErrorState, EmptyState } from "@/components/ui/States";
import { Badge } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { MediaImage } from "@/components/ui/MediaImage";
import { pick } from "@/utils/localized";
import { placeholders } from "@/utils/placeholders";
import { useSeo } from "@/hooks/useSeo";

const whyValues = [
  { key: "integrity", icon: ShieldCheck },
  { key: "professionalism", icon: BadgeCheck },
  { key: "innovation", icon: Lightbulb },
  { key: "partnership", icon: Handshake },
  { key: "commitment", icon: Target },
] as const;

export const CareersPage = () => {
  const { t, i18n } = useTranslation();
  useSeo(t("careers.title"), t("careers.subtitle"));
  const isRtl = i18n.language.startsWith("ar");
  const ArrowIcon = isRtl ? ArrowLeft : ArrowRight;

  const { data, isLoading, isError, refetch } = useQuery({ queryKey: ["jobs"], queryFn: jobsApi.list });

  return (
    <div>
      <HeroBanner image={placeholders.careersHero} title={t("careers.title")} subtitle={t("careers.subtitle")}>
        <div className="flex w-fit">
          <a href="#openings">
            <Button size="lg">
              {t("careers.viewJobs")}
              <ArrowIcon size={18} />
            </Button>
          </a>
        </div>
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

      <Section fullBleed className="bg-space-950">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-20">
          <div>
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
                <article className="group grid grid-cols-[3rem_minmax(0,1fr)] gap-4 border-b border-white/15 py-7 sm:grid-cols-[4rem_minmax(0,1fr)_auto] sm:gap-6">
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
                  <value.icon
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

      <Section fullBleed id="openings" className="bg-surface-container-low" contentClassName="max-w-4xl">
        <FadeIn className="mx-auto mb-12 max-w-2xl text-center">
          <span className="inline-block">
            <EyebrowPill>{t("careers.openings.badge")}</EyebrowPill>
          </span>
          <h2 className="mt-4 text-balance text-3xl font-extrabold text-on-surface sm:text-4xl">
            {t("careers.openings.title")}
          </h2>
          <p className="mt-4 leading-relaxed text-on-surface-variant">{t("careers.openings.subtitle")}</p>
        </FadeIn>
        {isLoading && <LoadingState />}
        {isError && <ErrorState onRetry={() => refetch()} />}
        {!isLoading && !isError && data && data.length === 0 && (
          <EmptyState label={t("careers.noOpenings")} icon={<Briefcase size={32} />} />
        )}

        {!isLoading && !isError && data && data.length > 0 && (
          <StaggerGroup className="flex flex-col gap-4">
            {data.map((job) => {
              const title = pick(job.titleEn, job.titleAr, i18n.language);
              const description = pick(job.descriptionEn, job.descriptionAr, i18n.language);
              return (
                <StaggerChild key={job.id}>
                  <div className="editorial-card rounded-2xl p-6 sm:p-8">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-xl font-bold text-on-surface">{title}</h3>
                          {job.status === "CLOSED" && <Badge tone="neutral">{t("careers.closed")}</Badge>}
                        </div>
                        <div className="mt-2 flex flex-wrap gap-4 text-sm text-on-surface-variant">
                          {job.location && (
                            <span className="flex items-center gap-1.5">
                              <MapPin size={14} /> {job.location}
                            </span>
                          )}
                          {job.employmentType && (
                            <span className="flex items-center gap-1.5">
                              <Clock size={14} /> {job.employmentType}
                            </span>
                          )}
                        </div>
                      </div>
                      {job.status === "OPEN" && (
                        <Link to={`/careers/${job.id}/apply`}>
                          <Button size="sm">
                            {t("careers.applyNow")}
                            <ArrowIcon size={16} />
                          </Button>
                        </Link>
                      )}
                    </div>
                    <p className="mt-4 line-clamp-3 text-sm leading-relaxed text-on-surface-variant">{description}</p>
                  </div>
                </StaggerChild>
              );
            })}
          </StaggerGroup>
        )}
      </Section>

      <Section fullBleed className="bg-surface py-0 sm:py-0" contentClassName="max-w-none px-0 sm:px-0">
        <FadeIn>
          <div className="relative flex min-h-[42rem] items-center overflow-hidden">
            <MediaImage
              src={placeholders.careersCulture}
              alt=""
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover object-[68%_center]"
            />
            <div className="absolute inset-0 bg-space-950/70 lg:bg-transparent lg:bg-linear-to-r lg:from-space-950/95 lg:via-space-950/75 lg:to-space-950/10" />
            <div className="relative mx-auto flex w-full max-w-7xl px-5 sm:px-8">
              <div className="max-w-2xl py-20 sm:py-24">
                <EyebrowPill light>{t("careers.culture.badge")}</EyebrowPill>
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
                  <Link to="/contact" className="mt-6 inline-block">
                    <Button>
                      {t("careers.cta.button")}
                      <ArrowIcon size={17} />
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </FadeIn>
      </Section>
    </div>
  );
};
