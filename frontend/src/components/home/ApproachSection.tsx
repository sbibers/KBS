import { useTranslation } from "react-i18next";
import { Lightbulb, LineChart, Rocket, Search, Settings, ClipboardCheck } from "lucide-react";
import { Section, EyebrowPill } from "@/components/ui/Section";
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
    <Section className="bg-surface-container-low">
      <FadeIn>
        <EyebrowPill>{t("home.approach.badge")}</EyebrowPill>
        <EmphasisHeading
          className="mt-4 max-w-3xl text-3xl sm:text-5xl"
          before={t("home.approach.titleBefore")}
          emphasis={t("home.approach.titleEmphasis")}
          after={t("home.approach.titleAfter")}
        />
      </FadeIn>

      <div className="mt-14 grid grid-cols-1 gap-8 lg:grid-cols-2">
        <div className="hidden lg:block">
          <div className="premium-panel sticky top-28 overflow-hidden rounded-3xl">
            <MediaImage
              src={placeholders.approach}
              alt=""
              loading="lazy"
              className="h-[34rem] w-full object-cover"
            />
          </div>
        </div>

        <StaggerGroup className="flex flex-col gap-5">
          <div className="premium-panel overflow-hidden rounded-3xl lg:hidden">
            <MediaImage src={placeholders.approach} alt="" loading="lazy" className="h-56 w-full object-cover" />
          </div>

          {steps.map((step, index) => (
            <StaggerChild key={step.key}>
              <div className="premium-card rounded-3xl bg-surface-container-lowest p-7">
                <div className="flex items-center justify-between">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-green-50 text-green-600">
                    <step.icon size={22} />
                  </div>
                  <span className="text-3xl font-extrabold text-outline-variant">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                </div>
                <h3 className="mt-5 text-xl font-bold text-on-surface">{t(`home.approach.steps.${step.key}.title`)}</h3>
                <p className="mt-2 leading-relaxed text-on-surface-variant">
                  {t(`home.approach.steps.${step.key}.description`)}
                </p>
              </div>
            </StaggerChild>
          ))}
        </StaggerGroup>
      </div>
    </Section>
  );
};
