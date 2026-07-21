import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { EmphasisHeading } from "@/components/ui/EmphasisHeading";
import { placeholders } from "@/utils/placeholders";

export const Hero = () => {
  const { t } = useTranslation();

  return (
    <div className="relative flex min-h-[92vh] items-end overflow-hidden bg-space-950">
      {/* No hero video asset yet -- swap to <video poster={placeholders.hero} src={placeholderVideos.hero} autoPlay muted loop playsInline /> once one is dropped into public/assets/videos/. */}
      {/* <img src={placeholders.hero} alt="" className="absolute inset-0 h-full w-full object-cover" /> */}
      <video
        src={placeholders.hero}
        autoPlay
        muted
        loop
        playsInline
        className="absolute inset-0 h-full w-full object-cover"
      />
      <div className="absolute inset-0 bg-linear-to-t from-space-950 via-space-950/55 to-space-950/20" />
      <div className="bg-grid-fawn absolute inset-0 opacity-20" />

      <div className="relative mx-auto w-full max-w-7xl px-5 pb-20 pt-40 sm:px-8 sm:pb-28 sm:pt-48">
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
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
