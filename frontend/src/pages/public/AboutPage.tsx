import { useTranslation } from "react-i18next";
import { useQuery } from "@tanstack/react-query";
import {
  BarChart3,
  Cloud,
  Handshake,
  History,
  Landmark,
  ShieldCheck,
  SlidersHorizontal,
  UsersRound,
  type LucideIcon,
} from "lucide-react";
import { aboutApi } from "@/api/about.api";
import { assetUrl } from "@/api/axios";
import { FadeIn, StaggerChild, StaggerGroup } from "@/components/animation/FadeIn";
import { HeroBanner } from "@/components/shared/HeroBanner";
import { MediaImage } from "@/components/ui/MediaImage";
import { Section } from "@/components/ui/Section";
import { Card } from "@/components/ui/Card";
import { EmptyState, ErrorState, LoadingState } from "@/components/ui/States";
import { placeholders } from "@/utils/placeholders";
import { pick } from "@/utils/localized";
import { useSeo } from "@/hooks/useSeo";

const WHY_ICONS: LucideIcon[] = [
  Landmark,
  History,
  UsersRound,
  SlidersHorizontal,
  Cloud,
  BarChart3,
  ShieldCheck,
  Handshake,
];

export const AboutPage = () => {
  const { t, i18n } = useTranslation();
  useSeo(t("about.title"), t("about.subtitle"));

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["about"],
    queryFn: aboutApi.get,
  });

  return (
    <div>
      <HeroBanner
        image={placeholders.aboutHero}
        title={t("about.title")}
        subtitle={t("about.subtitle")}
        align="center"
      />

      {isLoading && (
        <Section className="bg-surface">
          <LoadingState />
        </Section>
      )}

      {isError && (
        <Section className="bg-surface">
          <ErrorState onRetry={() => refetch()} />
        </Section>
      )}

      {!isLoading && !isError && data && (
        <>
          <Section className="bg-surface">
            <FadeIn className="mx-auto max-w-4xl text-center">
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-green-600">{t("about.aboutEyebrow")}</p>
              <h2 className="mt-4 text-balance text-3xl font-extrabold text-on-surface sm:text-4xl">
                {t("about.aboutHeading")}
              </h2>
              <div className="mt-6 space-y-4 text-start text-lg leading-relaxed text-on-surface-variant">
                {pick(data.aboutTextEn, data.aboutTextAr, i18n.language).split(/\n\s*\n/).map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
            </FadeIn>
          </Section>

          <Section className="bg-surface-container-low">
            <FadeIn className="mx-auto max-w-2xl text-center">
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-green-600">{t("about.whyEyebrow")}</p>
              <h2 className="mt-4 text-balance text-3xl font-extrabold text-on-surface sm:text-4xl">
                {t("about.whyHeading")}
              </h2>
            </FadeIn>

            <StaggerGroup className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {data.whyKbs.map((point, index) => {
                const Icon = WHY_ICONS[index % WHY_ICONS.length];
                const text = pick(point.en, point.ar, i18n.language);
                return (
                  <StaggerChild key={`${text}-${index}`}>
                    <Card className="h-full p-6 transition-transform duration-300 hover:-translate-y-1">
                      <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-green-50 text-green-600">
                        <Icon size={21} />
                      </div>
                      <p className="mt-5 leading-relaxed text-on-surface">{text}</p>
                    </Card>
                  </StaggerChild>
                );
              })}
            </StaggerGroup>
          </Section>

          <Section className="bg-surface">
            <FadeIn className="mx-auto max-w-2xl text-center">
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-green-600">{t("about.teamEyebrow")}</p>
              <h2 className="mt-4 text-balance text-3xl font-extrabold text-on-surface sm:text-4xl">
                {t("about.teamHeading")}
              </h2>
            </FadeIn>

            {data.employees.length === 0 ? (
              <div className="mt-12">
                <EmptyState label={t("about.noTeam")} />
              </div>
            ) : (
              <StaggerGroup className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {data.employees.map((employee) => {
                  const image = assetUrl(employee.image?.url);
                  const name = pick(employee.nameEn, employee.nameAr, i18n.language);
                  const position = pick(employee.positionEn, employee.positionAr, i18n.language);
                  const biography = pick(employee.biographyEn, employee.biographyAr, i18n.language);
                  return (
                    <StaggerChild key={employee.id}>
                      <Card className="h-full overflow-hidden">
                        <div className="aspect-[4/3] bg-space-800/5">
                          {image ? (
                            <MediaImage src={image} alt={name} className="h-full w-full object-cover" loading="lazy" />
                          ) : (
                            <div className="flex h-full items-center justify-center text-5xl font-extrabold text-green-600/30">
                              {name.charAt(0).toUpperCase()}
                            </div>
                          )}
                        </div>
                        <div className="p-6">
                          <h3 className="text-xl font-bold text-on-surface">{name}</h3>
                          <p className="mt-1 text-sm font-semibold text-green-600">{position}</p>
                          <p className="mt-4 line-clamp-5 text-sm leading-relaxed text-on-surface-variant">
                            {biography}
                          </p>
                        </div>
                      </Card>
                    </StaggerChild>
                  );
                })}
              </StaggerGroup>
            )}
          </Section>
        </>
      )}
    </div>
  );
};
