import { useTranslation } from "react-i18next";
import { LocalizedLink as Link } from "@/components/routing/LocalizedLink";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { EmphasisHeading } from "@/components/ui/EmphasisHeading";
import { premiumEase } from "@/components/animation/motionPresets";

const HERO_VIDEO = "/assets/videos/kbs_hero_web.mp4";

export const Hero = () => {
  const { t } = useTranslation();
  const reduceMotion = useReducedMotion();

  return (
    <div className="relative flex min-h-[clamp(32rem,82svh,57.5rem)] items-end overflow-hidden bg-space-950 lg:min-h-[92vh]">
      <video
        src={HERO_VIDEO}
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        aria-hidden="true"
        className="absolute inset-0 h-full w-full object-cover"
      />
      <div className="relative mx-auto w-full max-w-7xl px-5 pb-20 pt-40 sm:px-8 sm:pb-28 sm:pt-48">
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={reduceMotion ? { duration: 0 } : { duration: 0.78, ease: premiumEase }}
          className="max-w-2xl"
        >
          <EmphasisHeading
            as="h1"
            light
            className="text-4xl leading-[1.1] sm:text-6xl lg:text-7xl"
            before={t("brand.taglineLine1") + " "}
            emphasis={t("brand.taglineLine2")}
          />

          <p className="mt-6 max-w-xl text-balance text-lg leading-relaxed text-white/75">{t("brand.message")}</p>

          <div className="mt-9 flex flex-wrap items-center gap-4">
            <Link to="/contact">
              <Button size="lg">
                {t("home.hero.ctaContact")}
                <ArrowRight size={18} className="rtl:rotate-180" />
              </Button>
            </Link>
            <Link to="/services">
              <Button size="lg" variant="outline" className="border-white/25 text-white hover:bg-white/10">
                {t("home.hero.ctaServices")}
              </Button>
            </Link>
          </div>
        </motion.div>
      </div>
    </div>
  );
};
