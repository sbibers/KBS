import { useTranslation } from "react-i18next";
import { CTASection } from "@/components/shared/CTASection";
import { placeholders } from "@/utils/placeholders";

export const FinalCtaSection = () => {
  const { t } = useTranslation();

  return (
    <CTASection
      image={placeholders.homeCta}
      titleBefore={t("home.finalCta.titleBefore")}
      titleEmphasis={t("home.finalCta.titleEmphasis")}
      titleAfter={t("home.finalCta.titleAfter")}
      subtitle={t("home.finalCta.subtitle")}
      ctaLabel={t("home.finalCta.cta")}
      ctaTo="/contact"
      sectionClassName="bg-surface-container-low"
      editorial
    />
  );
};
