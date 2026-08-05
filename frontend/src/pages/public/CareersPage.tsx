import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useQuery } from "@tanstack/react-query";
import { MapPin, Clock, ArrowRight, ArrowLeft, Briefcase, ShieldCheck, BadgeCheck, Lightbulb, Handshake, Target } from "lucide-react";
import { jobsApi } from "@/api/jobs.api";
import { Section, EyebrowPill } from "@/components/ui/Section";
import { HeroBanner } from "@/components/shared/HeroBanner";
import { CTASection } from "@/components/shared/CTASection";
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
      <HeroBanner image={placeholders.careersHero} title={t("careers.title")} subtitle={t("careers.subtitle")} align="center" size="lg">
        <div className="mx-auto flex w-fit">
          <a href="#openings">
            <Button size="lg">
              {t("careers.viewJobs")}
              <ArrowIcon size={18} />
            </Button>
          </a>
        </div>
      </HeroBanner>

      <Section className="bg-surface">
        <FadeIn className="mx-auto max-w-2xl text-center">
          <span className="inline-block">
            <EyebrowPill>{t("careers.why.badge")}</EyebrowPill>
          </span>
          <h2 className="mt-4 text-balance text-3xl font-extrabold text-on-surface sm:text-4xl">
            {t("careers.why.titleBefore")}
            <span className="font-light italic text-green-600">{t("careers.why.titleEmphasis")}</span>
            {t("careers.why.titleAfter")}
          </h2>
        </FadeIn>

        <StaggerGroup className="mt-14 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {whyValues.map((value) => (
            <StaggerChild key={value.key} className="group text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-fawn-100 text-fawn-600 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-1 group-hover:scale-105 motion-reduce:transform-none motion-reduce:transition-none">
                <value.icon size={22} />
              </div>
              <p className="mt-4 text-lg font-bold text-on-surface">{t(`careers.why.values.${value.key}.title`)}</p>
              <p className="mt-1.5 text-sm leading-relaxed text-on-surface-variant">
                {t(`careers.why.values.${value.key}.description`)}
              </p>
            </StaggerChild>
          ))}
        </StaggerGroup>
      </Section>

      <Section id="openings" className="bg-surface-container-low max-w-4xl">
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
                  <div className="premium-card rounded-3xl bg-surface-container-lowest p-6 sm:p-8">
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

      <Section className="bg-surface">
        <FadeIn>
          <div className="premium-panel group grid grid-cols-1 overflow-hidden rounded-3xl bg-surface-container-lowest lg:grid-cols-2">
            <div className="min-h-72">
              <MediaImage
                src={placeholders.careersCulture}
                alt=""
                loading="lazy"
                className="h-full w-full object-cover group-hover:scale-[1.025]"
              />
            </div>
            <div className="flex flex-col justify-center p-8 sm:p-12">
              <span className="inline-block">
                <EyebrowPill>{t("careers.culture.badge")}</EyebrowPill>
              </span>
              <EmphasisHeading
                className="mt-4 text-3xl sm:text-4xl"
                before={t("careers.culture.titleBefore")}
                emphasis={t("careers.culture.titleEmphasis")}
                after={t("careers.culture.titleAfter")}
              />
              <p className="mt-5 leading-relaxed text-on-surface-variant">{t("careers.culture.body")}</p>
            </div>
          </div>
        </FadeIn>
      </Section>

      <CTASection
        image={placeholders.careersHero}
        titleBefore={t("careers.cta.titleBefore")}
        titleEmphasis={t("careers.cta.titleEmphasis")}
        titleAfter={t("careers.cta.titleAfter")}
        subtitle={t("careers.cta.subtitle")}
        ctaLabel={t("careers.cta.button")}
        ctaTo="/contact"
        sectionClassName="bg-surface-container-low"
      />
    </div>
  );
};
