import { useTranslation } from "react-i18next";
import { useQuery } from "@tanstack/react-query";
import { ArrowUpRight, Globe2, Mail, Phone } from "lucide-react";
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
  const contactItems = [
    {
      key: "website",
      label: t("about.contactDetails.website"),
      value: officialContact.website,
      href: `https://${officialContact.website}`,
      icon: <Globe2 size={21} />,
      external: true,
    },
    {
      key: "email",
      label: t("about.contactDetails.email"),
      value: email,
      href: `mailto:${email}`,
      icon: <Mail size={21} />,
      external: false,
    },
    {
      key: "phone",
      label: t("about.contactDetails.phone"),
      value: phone,
      href: `tel:${phone.replace(/\s/g, "")}`,
      icon: <Phone size={21} />,
      external: false,
    },
    ...(["instagram", "linkedin", "facebook"] as const).map((network) => ({
      key: network,
      label: t("about.contactDetails.socialMedia"),
      value: socials[network].label,
      href: socials[network].href,
      icon: <SocialIcon network={network} />,
      external: true,
    })),
  ];

  return (
    <div>
      <HeroBanner
        page="ABOUT"
        image={placeholders.aboutHero}
        title={t("about.title")}
        subtitle={t("about.subtitle")}
        containerClassName="min-h-[68svh] sm:min-h-[72svh] lg:min-h-[86vh]"
        imageClassName="object-[72%_center] rtl:object-[28%_center] sm:object-[68%_center] sm:rtl:object-[32%_center] lg:object-center"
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
              <div className="relative lg:sticky lg:top-28 lg:self-start">
                <SectionLabel light>{t("about.whyEyebrow")}</SectionLabel>
                <h2 className="mt-5 max-w-xl text-balance text-3xl font-extrabold leading-tight text-white sm:text-5xl">
                  {t("about.whyHeading")}
                </h2>
                <p className="mt-5 max-w-xl leading-7 text-white/65">{t("about.whyIntro")}</p>
              </div>

              <StaggerGroup className="border-t border-white/15">
                {data.whyKbs.map((point, index) => {
                  const text = pick(point.en, point.ar, i18n.language);
                  const { title, description } = splitWhyPoint(text);
                  return (
                    <StaggerChild key={`${text}-${index}`}>
                      <article className="group grid grid-cols-[3rem_minmax(0,1fr)] gap-4 border-b border-white/15 py-7 sm:grid-cols-[4rem_minmax(0,1fr)] sm:gap-6">
                        <span className="pt-0.5 text-sm font-bold tracking-[0.16em] text-green-400">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                        <div>
                          <h3 className="text-lg font-bold text-white sm:text-xl">{title}</h3>
                          {description && <p className="mt-2 max-w-xl leading-7 text-white/60">{description}</p>}
                        </div>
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
            <StaggerGroup className="mx-auto mt-12 grid max-w-6xl grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {contactItems.map((item) => (
                <StaggerChild key={item.key} className="h-full">
                  <a
                    href={item.href}
                    target={item.external ? "_blank" : undefined}
                    rel={item.external ? "noreferrer" : undefined}
                    className="group relative flex min-h-48 h-full flex-col overflow-hidden rounded-3xl border border-space-800/8 bg-white/85 p-6 shadow-card transition-[border-color,background-color,box-shadow,transform] duration-300 hover:-translate-y-1 hover:border-green-500/30 hover:bg-white hover:shadow-premium-sm motion-reduce:transform-none sm:p-7"
                  >
                    <span className="absolute inset-x-0 top-0 h-1 origin-start scale-x-0 bg-green-500 transition-transform duration-300 group-hover:scale-x-100" />

                    <div className="flex items-start justify-between gap-4">
                      <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-green-50 text-green-600 transition-[background-color,color,transform] duration-300 group-hover:scale-105 group-hover:bg-green-500 group-hover:text-white motion-reduce:transform-none">
                        {item.icon}
                      </span>
                      <span className="flex h-9 w-9 items-center justify-center rounded-full border border-space-800/10 text-space-800/35 transition-[border-color,color,transform] duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:border-green-500/30 group-hover:text-green-600 motion-reduce:transform-none rtl:group-hover:-translate-x-0.5">
                        <ArrowUpRight size={17} className="rtl:-rotate-90" />
                      </span>
                    </div>

                    <div className="mt-auto pt-8">
                      <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-on-surface-variant/65">
                        {item.label}
                      </p>
                      <p className="mt-2 break-words text-base font-bold leading-6 text-on-surface" dir={item.key === "phone" ? "ltr" : undefined}>
                        {item.value}
                      </p>
                    </div>
                  </a>
                </StaggerChild>
              ))}
            </StaggerGroup>
          </Section>
        </>
      )}
    </div>
  );
};
