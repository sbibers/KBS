import { useTranslation } from "react-i18next";
import { Lightbulb, LineChart, Rocket, Search, Settings, ClipboardCheck } from "lucide-react";
import { Section } from "@/components/ui/Section";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { EmphasisHeading } from "@/components/ui/EmphasisHeading";
import { FadeIn, StaggerGroup, StaggerChild } from "@/components/animation/FadeIn";
import { MediaImage } from "@/components/ui/MediaImage";
import { placeholders } from "@/utils/placeholders";

const steps = [
  { key: "understand", icon: Lightbulb },
  { key: "assess", icon: Search },
  { key: "design", icon: ClipboardCheck },
  { key: "implement", icon: Settings },
  { key: "monitor", icon: LineChart },
  { key: "improve", icon: Rocket },
] as const;

export const ApproachSection = () => {
  const { t } = useTranslation();

  return (
    <Section fullBleed className="bg-space-950">
      <FadeIn>
        <SectionLabel light>{t("home.approach.badge")}</SectionLabel>
        <EmphasisHeading
          light
          className="mt-5 max-w-3xl text-3xl leading-tight sm:text-5xl"
          before={t("home.approach.titleBefore")}
          emphasis={t("home.approach.titleEmphasis")}
          after={t("home.approach.titleAfter")}
        />
      </FadeIn>

      <div className="mt-14 grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-16">
        <div className="hidden lg:block">
          <div className="relative sticky top-28 overflow-hidden rounded-[2rem]">
            <MediaImage
              src={placeholders.approach}
              alt=""
              loading="lazy"
              className="h-[38rem] w-full object-cover"
            />
            <div className="pointer-events-none absolute inset-0 bg-space-950/10 ring-1 ring-inset ring-white/15" />
          </div>
        </div>

        <StaggerGroup className="flex flex-col gap-3">
          <div className="mb-5 overflow-hidden rounded-2xl border border-white/15 lg:hidden">
            <MediaImage src={placeholders.approach} alt="" loading="lazy" className="h-56 w-full object-cover" />
          </div>

          {steps.map((step, index) => (
            <StaggerChild key={step.key}>
              <article className="editorial-card editorial-card-dark group grid grid-cols-[3rem_minmax(0,1fr)] gap-4 rounded-2xl p-6 sm:grid-cols-[4rem_minmax(0,1fr)_auto] sm:gap-6">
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
                <step.icon
                  size={22}
                  strokeWidth={1.6}
                  className="hidden text-white/35 transition-colors duration-300 group-hover:text-green-400 sm:block"
                />
              </article>
            </StaggerChild>
          ))}
        </StaggerGroup>
      </div>
    </Section>
  );
};
