import { useTranslation } from "react-i18next";
import { useQuery } from "@tanstack/react-query";
import {
  BarChart3,
  Cloud,
  Handshake,
  History,
  Landmark,
  Mail,
  Phone,
  Globe2,
  ShieldCheck,
  SlidersHorizontal,
  UsersRound,
  type LucideIcon,
} from "lucide-react";
import { aboutApi } from "@/api/about.api";
import { assetUrl } from "@/api/axios";
import { settingsApi } from "@/api/settings.api";
import { FadeIn, StaggerChild, StaggerGroup } from "@/components/animation/FadeIn";
import { HeroBanner } from "@/components/shared/HeroBanner";
import { MediaImage } from "@/components/ui/MediaImage";
import { Section } from "@/components/ui/Section";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { SocialIcon, type SocialNetwork } from "@/components/shared/SocialIcon";
import { EmptyState, ErrorState, LoadingState } from "@/components/ui/States";
import { placeholders } from "@/utils/placeholders";
import { pick } from "@/utils/localized";
import { useSeo } from "@/hooks/useSeo";
import { officialContact } from "@/content/officialContent";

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

const assurancePillars = ["professional", "regulatory", "governance", "confidence"] as const;

const splitWhyPoint = (value: string) => {
  const [title = value, ...description] = value
    .split(/\n+/)
    .map((part) => part.trim())
    .filter(Boolean);

  return { title, description: description.join(" ") };
};

export const AboutPage = () => {
  const { t, i18n } = useTranslation();
  useSeo(t("about.title"), t("about.subtitle"));

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["about"],
    queryFn: aboutApi.get,
  });
  const { data: settings } = useQuery({ queryKey: ["settings"], queryFn: settingsApi.get });

  // Preserve the official profile if Settings has not been initialized yet.
  const email = settings?.email || officialContact.email;
  const phone = settings?.phone || officialContact.phone;
  const socials: Record<SocialNetwork, { label: string; href: string }> = {
    instagram: {
      label: officialContact.socials.instagram.label,
      href: settings?.instagram || officialContact.socials.instagram.href,
    },
    linkedin: {
      label: officialContact.socials.linkedin.label,
      href: settings?.linkedin || officialContact.socials.linkedin.href,
    },
    facebook: {
      label: officialContact.socials.facebook.label,
      href: settings?.facebook || officialContact.socials.facebook.href,
    },
  };

  return (
    <div>
      <HeroBanner
        image={placeholders.aboutHero}
        title={t("about.title")}
        subtitle={t("about.subtitle")}
      />

      {isLoading && (
        <Section fullBleed className="bg-surface">
          <LoadingState />
        </Section>
      )}

      {isError && (
        <Section fullBleed className="bg-surface">
          <ErrorState onRetry={() => refetch()} />
        </Section>
      )}

      {!isLoading && !isError && data && (
        <>
          <Section fullBleed className="bg-surface">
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

          <Section fullBleed className="bg-space-950">
            <div className="grid gap-12 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-20">
              <div>
                <SectionLabel light>{t("about.whyEyebrow")}</SectionLabel>
                <h2 className="mt-5 max-w-xl text-balance text-3xl font-extrabold leading-tight text-white sm:text-5xl">
                  {t("about.whyHeading")}
                </h2>
                <p className="mt-5 max-w-xl leading-7 text-white/65">{t("about.whyIntro")}</p>
              </div>

              <StaggerGroup className="border-t border-white/15">
                {data.whyKbs.map((point, index) => {
                  const Icon = WHY_ICONS[index % WHY_ICONS.length];
                  const text = pick(point.en, point.ar, i18n.language);
                  const { title, description } = splitWhyPoint(text);
                  return (
                    <StaggerChild key={`${text}-${index}`}>
                      <article className="group grid grid-cols-[3rem_minmax(0,1fr)] gap-4 border-b border-white/15 py-7 sm:grid-cols-[4rem_minmax(0,1fr)_auto] sm:gap-6">
                        <span className="pt-0.5 text-sm font-bold tracking-[0.16em] text-green-400">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                        <div>
                          <h3 className="text-lg font-bold text-white sm:text-xl">{title}</h3>
                          {description && <p className="mt-2 max-w-xl leading-7 text-white/60">{description}</p>}
                        </div>
                        <Icon
                          size={23}
                          strokeWidth={1.5}
                          className="hidden text-white/35 transition-colors duration-300 group-hover:text-green-400 sm:block"
                        />
                      </article>
                    </StaggerChild>
                  );
                })}
              </StaggerGroup>
            </div>
          </Section>

          <Section fullBleed className="bg-surface">
            <FadeIn className="mx-auto max-w-2xl text-center">
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-green-600">{t("about.teamEyebrow")}</p>
              <h2 className="mt-4 text-balance text-3xl font-extrabold text-on-surface sm:text-4xl">
                {t("about.teamHeading")}
              </h2>
              <p className="mt-4 text-balance leading-relaxed text-on-surface-variant">{t("about.teamIntro")}</p>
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
                      <article className="editorial-card h-full overflow-hidden rounded-2xl">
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
                      </article>
                    </StaggerChild>
                  );
                })}
              </StaggerGroup>
            )}
          </Section>

          <Section fullBleed className="bg-space-950">
            <div className="grid gap-8 lg:grid-cols-2 lg:items-end lg:gap-16">
              <FadeIn>
                <SectionLabel light>{t("about.qualityEyebrow")}</SectionLabel>
                <h2 className="mt-5 max-w-xl text-balance text-3xl font-extrabold leading-tight text-white sm:text-5xl">
                  {t("about.qualityHeading")}
                </h2>
              </FadeIn>
              <FadeIn delay={0.08}>
                <p className="max-w-2xl leading-7 text-white/65">{t("about.qualityBody")}</p>
              </FadeIn>
            </div>

            <StaggerGroup className="mt-14 grid grid-cols-1 gap-x-8 sm:grid-cols-2 lg:grid-cols-4">
              {assurancePillars.map((pillar, index) => (
                <StaggerChild key={pillar}>
                  <article className="h-full border-t border-white/15 py-7">
                    <span className="text-xs font-bold tracking-[0.18em] text-green-400">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <h3 className="mt-7 text-lg font-bold text-white">{t(`about.qualityPillars.${pillar}.title`)}</h3>
                    <p className="mt-3 text-sm leading-6 text-white/60">
                      {t(`about.qualityPillars.${pillar}.description`)}
                    </p>
                  </article>
                </StaggerChild>
              ))}
            </StaggerGroup>
            <FadeIn className="mt-8 max-w-4xl border-s-2 border-green-400 ps-5 text-lg font-semibold leading-8 text-white">
              {t("about.qualityStatement")}
            </FadeIn>
          </Section>

          <Section fullBleed className="bg-surface-container-low">
            <FadeIn className="mx-auto max-w-3xl text-center">
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-green-600">{t("about.contactEyebrow")}</p>
              <h2 className="mt-4 text-balance text-3xl font-extrabold text-on-surface sm:text-4xl">
                {t("about.contactHeading")}
              </h2>
              <p className="mt-5 leading-relaxed text-on-surface-variant">{t("about.contactBody")}</p>
            </FadeIn>
            <div className="mx-auto mt-12 grid max-w-5xl grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <a href={`https://${officialContact.website}`} target="_blank" rel="noreferrer">
                <div className="editorial-card flex h-full items-center gap-4 rounded-2xl p-5">
                  <Globe2 className="text-green-600" />
                  <div><p className="text-xs font-bold uppercase text-on-surface-variant">{t("about.contactDetails.website")}</p><p className="mt-1 font-semibold text-on-surface">{officialContact.website}</p></div>
                </div>
              </a>
              <a href={`mailto:${email}`}>
                <div className="editorial-card flex h-full items-center gap-4 rounded-2xl p-5">
                  <Mail className="text-green-600" />
                  <div><p className="text-xs font-bold uppercase text-on-surface-variant">{t("about.contactDetails.email")}</p><p className="mt-1 font-semibold text-on-surface">{email}</p></div>
                </div>
              </a>
              <a href={`tel:${phone.replace(/\s/g, "")}`}>
                <div className="editorial-card flex h-full items-center gap-4 rounded-2xl p-5">
                  <Phone className="text-green-600" />
                  <div><p className="text-xs font-bold uppercase text-on-surface-variant">{t("about.contactDetails.phone")}</p><p className="mt-1 font-semibold text-on-surface" dir="ltr">{phone}</p></div>
                </div>
              </a>
              {(["instagram", "linkedin", "facebook"] as const).map((network) => {
                const social = socials[network];
                return (
                  <a key={network} href={social.href} target="_blank" rel="noreferrer">
                    <div className="editorial-card flex h-full items-center gap-4 rounded-2xl p-5">
                      <SocialIcon network={network as SocialNetwork} className="text-green-600" />
                      <div><p className="text-xs font-bold uppercase text-on-surface-variant">{t("about.contactDetails.socialMedia")}</p><p className="mt-1 font-semibold text-on-surface">{social.label}</p></div>
                    </div>
                  </a>
                );
              })}
            </div>
          </Section>
        </>
      )}
    </div>
  );
};
