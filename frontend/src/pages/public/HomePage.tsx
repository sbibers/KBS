import { useTranslation } from "react-i18next";
import { Hero } from "@/components/home/Hero";
import { AboutSection } from "@/components/home/AboutSection";
import { StatisticsSection } from "@/components/shared/StatisticsSection";
import { ServicesPreview } from "@/components/home/ServicesPreview";
import { CaseStudiesSection } from "@/components/home/CaseStudiesSection";
import { ApproachSection } from "@/components/home/ApproachSection";
import { GoalSection } from "@/components/home/GoalSection";
import { ServiceRequestSection } from "@/components/home/ServiceRequestSection";
import { FinalCtaSection } from "@/components/home/FinalCtaSection";
import { BackToTopButton } from "@/components/home/BackToTopButton";
import { useSeo } from "@/hooks/useSeo";

export const HomePage = () => {
  const { t } = useTranslation();
  useSeo(t("brand.fullName"), t("brand.message"));

  return (
    <div>
      <Hero />
      <AboutSection />
      <StatisticsSection />
      <ServicesPreview />
      <CaseStudiesSection />
      <ApproachSection />
      <GoalSection />
      <ServiceRequestSection />
      <FinalCtaSection />
      <BackToTopButton />
    </div>
  );
};
