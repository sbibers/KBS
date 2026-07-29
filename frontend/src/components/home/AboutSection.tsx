import { useTranslation } from "react-i18next";
import { ShieldCheck, Lightbulb, Target, TrendingUp } from "lucide-react";
import { Section, EyebrowPill } from "@/components/ui/Section";
import { FadeIn, StaggerGroup, StaggerChild } from "@/components/animation/FadeIn";

const values = [
  { key: "trustworthiness", icon: ShieldCheck },
  { key: "innovation", icon: Lightbulb },
  { key: "precision", icon: Target },
  { key: "growth", icon: TrendingUp },
];

export const AboutSection = () => {
  const { t } = useTranslation();

  return (
    <Section className="bg-surface-container-low">
      <FadeIn className="mx-auto max-w-2xl text-center">
        <span className="inline-block">
          <EyebrowPill>{t("brand.name")}</EyebrowPill>
        </span>
        <h2 className="mt-4 text-balance text-3xl font-extrabold text-on-surface sm:text-4xl">
          {t("home.trust.title")}
        </h2>
        <p className="mt-4 text-balance leading-relaxed text-on-surface-variant">{t("home.trust.subtitle")}</p>
      </FadeIn>

      <StaggerGroup className="mt-14 grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
        {values.map((value) => (
          <StaggerChild key={value.key} className="group text-center lg:text-start">
            <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-fawn-100 text-fawn-600 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-1 group-hover:scale-105 motion-reduce:transform-none motion-reduce:transition-none lg:mx-0">
              <value.icon size={20} />
            </div>
            <p className="mt-4 text-lg font-bold text-on-surface">{t(`home.trust.values.${value.key}.title`)}</p>
            <p className="mt-1.5 text-sm leading-relaxed text-on-surface-variant">
              {t(`home.trust.values.${value.key}.description`)}
            </p>
          </StaggerChild>
        ))}
      </StaggerGroup>
    </Section>
  );
};
