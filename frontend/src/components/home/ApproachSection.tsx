import { useTranslation } from "react-i18next";
import { Section } from "@/components/ui/Section";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { EmphasisHeading } from "@/components/ui/EmphasisHeading";
import { FadeIn, StaggerGroup, StaggerChild } from "@/components/animation/FadeIn";
import { MediaImage } from "@/components/ui/MediaImage";
import { placeholders } from "@/utils/placeholders";

const steps = [
  { key: "understand" },
  { key: "assess" },
  { key: "design" },
  { key: "implement" },
  { key: "monitor" },
  { key: "improve" },
] as const;

interface ApproachSectionProps {
  withBackground?: boolean;
}

export const ApproachSection = ({ withBackground = true }: ApproachSectionProps) => {
  const { t } = useTranslation();

  return (
    <Section fullBleed className="relative overflow-clip bg-space-950">
      {withBackground && (
        <>
          <MediaImage
            src={placeholders.approach}
            alt=""
            loading="lazy"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-20"
          />
          <div className="pointer-events-none absolute inset-0 bg-linear-to-r from-space-950/95 via-space-950/85 to-space-950/70" />
        </>
      )}

      <div className="relative mt-14 grid items-start gap-12 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-16">
        <FadeIn className="relative lg:sticky lg:top-28 lg:self-start">
          <SectionLabel light>{t("home.approach.badge")}</SectionLabel>
          <EmphasisHeading
            light
            className="mt-5 max-w-3xl text-3xl leading-tight sm:text-5xl"
            before={t("home.approach.titleBefore")}
            emphasis={t("home.approach.titleEmphasis")}
            after={t("home.approach.titleAfter")}
          />
        </FadeIn>

        <StaggerGroup className="flex flex-col gap-3">
          {steps.map((step, index) => (
            <StaggerChild key={step.key}>
              <article className="editorial-card editorial-card-dark group grid grid-cols-[3rem_minmax(0,1fr)] gap-4 rounded-2xl p-6 sm:grid-cols-[4rem_minmax(0,1fr)] sm:gap-6">
                <span className="pt-0.5 text-sm font-bold tracking-[0.16em] text-green-400">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <div>
                  <h3 className="text-lg font-bold text-white sm:text-xl">
                    {t(`home.approach.steps.${step.key}.title`)}
                  </h3>
                  <p className="mt-2 max-w-xl leading-7 text-white/60">
                    {t(`home.approach.steps.${step.key}.description`)}
                  </p>
                </div>
              </article>
            </StaggerChild>
          ))}
        </StaggerGroup>
      </div>
    </Section>
  );
};
