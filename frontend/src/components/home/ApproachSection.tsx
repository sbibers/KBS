import { useTranslation } from "react-i18next";
import { Section } from "@/components/ui/Section";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { EmphasisHeading } from "@/components/ui/EmphasisHeading";
import { FadeIn, StaggerGroup, StaggerChild } from "@/components/animation/FadeIn";

const steps = [
  { key: "understand" },
  { key: "assess" },
  { key: "design" },
  { key: "implement" },
  { key: "monitor" },
  { key: "improve" },
] as const;

export const ApproachSection = () => {
  const { t } = useTranslation();

  return (
    <Section fullBleed className="relative overflow-clip bg-space-950">
      <div className="relative grid items-start gap-12 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-20">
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

        <StaggerGroup className="border-t border-white/15">
          {steps.map((step, index) => (
            <StaggerChild key={step.key}>
              <article className="group grid grid-cols-[3rem_minmax(0,1fr)] gap-4 border-b border-white/15 py-7 sm:grid-cols-[4rem_minmax(0,1fr)] sm:gap-6">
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
