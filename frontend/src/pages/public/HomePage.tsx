import { useTranslation } from "react-i18next";
import { Hero } from "@/components/home/Hero";
import { AboutSection } from "@/components/home/AboutSection";
import { StatisticsSection } from "@/components/shared/StatisticsSection";
import { ServicesPreview } from "@/components/home/ServicesPreview";
import { ApproachSection } from "@/components/home/ApproachSection";
import { ServiceRequestSection } from "@/components/home/ServiceRequestSection";
import { FinalCtaSection } from "@/components/home/FinalCtaSection";
import { TrainingBanner } from "@/components/shared/TrainingBanner";
import { FaqSection } from "@/components/home/FaqSection";
import { useSeo } from "@/hooks/useSeo";

export const HomePage = () => {
  const { t } = useTranslation();
  useSeo(t("seo.home.title"), t("seo.home.description"));

  return (
    <div>
      <Hero />
      <AboutSection />
      <StatisticsSection tone="dark" />
      <ServicesPreview />
      <ServiceRequestSection />
      <ApproachSection />
      <TrainingBanner className="bg-surface-container-low" />
      <FaqSection />
      <FinalCtaSection />
    </div>
  );
};
