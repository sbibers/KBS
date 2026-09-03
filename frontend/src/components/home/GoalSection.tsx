import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ArrowRight } from "lucide-react";
import { Section } from "@/components/ui/Section";
import { EmphasisHeading } from "@/components/ui/EmphasisHeading";
import { FadeIn } from "@/components/animation/FadeIn";
import { MediaImage } from "@/components/ui/MediaImage";
import { placeholders } from "@/utils/placeholders";

export const GoalSection = () => {
  const { t } = useTranslation();

  return (
    <Section fullBleed className="bg-surface-container-low py-0 sm:py-0" contentClassName="max-w-none px-0 sm:px-0">
      <FadeIn>
        <div className="group relative flex min-h-[clamp(26rem,62svh,34rem)] w-full items-center overflow-hidden sm:min-h-[clamp(28rem,62svh,34rem)] lg:min-h-[34rem]">
          <MediaImage
            src={placeholders.goal}
            alt=""
            loading="lazy"
            className="absolute inset-0 h-full w-full object-cover object-[52%_center] sm:object-center"
          />
          <div className="absolute inset-0 bg-space-950/20" />
          <div className="relative mx-auto flex w-full max-w-7xl px-5 sm:px-8">
            <div className="editorial-card max-w-xl rounded-2xl bg-white/95 p-8 backdrop-blur-sm sm:p-12">
              <EmphasisHeading
                className="mt-4 text-3xl sm:text-4xl"
                before={t("home.goal.titleBefore")}
                emphasis={t("home.goal.titleEmphasis")}
                after={t("home.goal.titleAfter")}
              />
              <p className="mt-5 leading-relaxed text-on-surface-variant">{t("home.goal.body")}</p>
              <Link to="/contact" className="mt-7 inline-block">
                <span className="inline-flex items-center gap-2 rounded-full bg-space-900 px-6 py-3.5 text-sm font-semibold text-white transition-[background-color,box-shadow,transform] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-0.5 hover:bg-space-800 hover:shadow-premium-sm active:translate-y-0 motion-reduce:transform-none motion-reduce:transition-none">
                  {t("home.goal.cta")}
                  <ArrowRight size={16} className="rtl:rotate-180" />
                </span>
              </Link>
            </div>
          </div>
        </div>
      </FadeIn>
    </Section>
  );
};
