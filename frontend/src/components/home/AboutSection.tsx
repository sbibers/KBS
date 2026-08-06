import { useTranslation } from "react-i18next";
import { ShieldCheck, Lightbulb, Target, TrendingUp } from "lucide-react";
import { Section } from "@/components/ui/Section";
import { SectionLabel } from "@/components/ui/SectionLabel";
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
    <Section fullBleed className="bg-surface">
      <div className="grid gap-12 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.35fr)] lg:gap-20">
        <FadeIn className="lg:sticky lg:top-28 lg:self-start">
          <SectionLabel>{t("brand.name")}</SectionLabel>
          <h2 className="mt-5 max-w-lg text-balance text-3xl font-extrabold leading-tight text-on-surface sm:text-4xl">
            {t("home.trust.title")}
          </h2>
          <p className="mt-5 max-w-xl leading-7 text-on-surface-variant">{t("home.trust.subtitle")}</p>
        </FadeIn>

        <StaggerGroup className="grid gap-4 sm:grid-cols-2">
          {values.map((value, index) => (
            <StaggerChild key={value.key} className="group">
              <article className="editorial-card relative h-full overflow-hidden rounded-2xl p-7">
                <span className="absolute start-0 top-0 h-1 w-16 bg-green-500" />
                <div className="flex items-center justify-between gap-5">
                  <span className="text-xs font-bold tracking-[0.18em] text-green-700">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <value.icon
                    size={20}
                    strokeWidth={1.7}
                    className="text-fawn-600 transition-colors duration-300 group-hover:text-green-700"
                  />
                </div>
                <h3 className="mt-9 text-lg font-bold text-on-surface">{t(`home.trust.values.${value.key}.title`)}</h3>
                <p className="mt-2 text-sm leading-6 text-on-surface-variant">
                  {t(`home.trust.values.${value.key}.description`)}
                </p>
              </article>
            </StaggerChild>
          ))}
        </StaggerGroup>
      </div>
    </Section>
  );
};
