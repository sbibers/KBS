import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ArrowRight } from "lucide-react";
import { Section, EyebrowPill } from "@/components/ui/Section";
import { EmphasisHeading } from "@/components/ui/EmphasisHeading";
import { FadeIn } from "@/components/animation/FadeIn";
import { MediaImage } from "@/components/ui/MediaImage";
import { placeholders } from "@/utils/placeholders";

export const GoalSection = () => {
  const { t } = useTranslation();

  return (
    <Section className="bg-surface">
      <FadeIn>
        <div className="premium-panel group grid grid-cols-1 overflow-hidden rounded-3xl bg-surface-container-lowest lg:grid-cols-2">
          <div className="flex flex-col justify-center p-8 sm:p-12">
            <EyebrowPill>{t("home.goal.badge")}</EyebrowPill>
            <EmphasisHeading
              className="mt-4 text-3xl sm:text-4xl"
              before={t("home.goal.titleBefore")}
              emphasis={t("home.goal.titleEmphasis")}
              after={t("home.goal.titleAfter")}
            />
            <p className="mt-5 leading-relaxed text-on-surface-variant">{t("home.goal.body")}</p>
            <Link to="/contact" className="mt-7 self-start">
              <span className="inline-flex items-center gap-2 rounded-full bg-space-900 px-6 py-3.5 text-sm font-semibold text-white transition-[background-color,box-shadow,transform] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-0.5 hover:bg-space-800 hover:shadow-premium-sm active:translate-y-0 motion-reduce:transform-none motion-reduce:transition-none">
                {t("home.goal.cta")}
                <ArrowRight size={16} className="rtl:rotate-180" />
              </span>
            </Link>
          </div>
          <div className="min-h-72">
            <MediaImage
              src={placeholders.goal}
              alt=""
              loading="lazy"
              className="h-full w-full object-cover group-hover:scale-[1.025]"
            />
          </div>
        </div>
      </FadeIn>
    </Section>
  );
};
