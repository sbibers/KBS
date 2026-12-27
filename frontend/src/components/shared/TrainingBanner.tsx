import { useTranslation } from "react-i18next";
import { ArrowRight, GraduationCap } from "lucide-react";
import { Section } from "@/components/ui/Section";
import { FadeIn } from "@/components/animation/FadeIn";
import { Button } from "@/components/ui/Button";
import { LocalizedLink } from "@/components/routing/LocalizedLink";

/** "Studying accounting or recently graduated? Train with KBS." call-to-action. */
export const TrainingBanner = ({ className = "bg-surface" }: { className?: string }) => {
  const { t } = useTranslation();

  return (
    <Section fullBleed className={`${className} py-12 sm:py-16`}>
      <FadeIn>
        <div className="relative overflow-hidden rounded-[2rem] bg-space-950 px-6 py-9 text-white shadow-premium sm:px-10 sm:py-10">
          <div aria-hidden="true" className="bg-grid-fawn absolute inset-0 opacity-25" />
          <div aria-hidden="true" className="absolute -end-20 -top-24 h-64 w-64 rounded-full bg-green-500/20 blur-3xl" />
          <div className="relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div className="flex items-start gap-4">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-green-400/15 text-green-400">
                <GraduationCap size={24} aria-hidden="true" />
              </span>
              <p className="max-w-2xl text-balance text-xl font-extrabold leading-snug sm:text-2xl">{t("training.banner.text")}</p>
            </div>
            <LocalizedLink to="/training" className="shrink-0">
              <Button size="lg" tabIndex={-1} className="w-full md:w-auto">
                {t("training.banner.button")}
                <ArrowRight size={18} className="rtl:rotate-180" aria-hidden="true" />
              </Button>
            </LocalizedLink>
          </div>
        </div>
      </FadeIn>
    </Section>
  );
};
