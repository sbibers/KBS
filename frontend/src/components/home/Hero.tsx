import { Link } from "react-router-dom";
import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { EmphasisHeading } from "@/components/ui/EmphasisHeading";

const HERO_VIDEOS = [
  "/assets/videos/hero_1.mp4",
  "/assets/videos/hero_3.mp4",
  "/assets/videos/hero_2.mp4",
  "/assets/videos/hero_4.mp4",
] as const;

export const Hero = () => {
  const { t } = useTranslation();
  const [activeIndex, setActiveIndex] = useState(0);
  const videoRefs = useRef<Array<HTMLVideoElement | null>>([]);

  const selectVideo = useCallback((index: number) => {
    const video = videoRefs.current[index];
    if (video) {
      video.currentTime = 0;
    }
    setActiveIndex(index);
  }, []);

  const nextIndex = (activeIndex + 1) % HERO_VIDEOS.length;

  useEffect(() => {
    const activeVideo = videoRefs.current[activeIndex];
    const nextVideo = videoRefs.current[nextIndex];
    if (activeVideo) {
      void activeVideo.play().catch(() => undefined);
    }
    nextVideo?.load();

    const pauseTimer = window.setTimeout(() => {
      videoRefs.current.forEach((video, index) => {
        if (video && index !== activeIndex) {
          video.pause();
          if (index !== nextIndex) video.load();
        }
      });
    }, 1000);

    return () => window.clearTimeout(pauseTimer);
  }, [activeIndex, nextIndex]);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      selectVideo((activeIndex + 1) % HERO_VIDEOS.length);
    }, 5000);

    return () => window.clearTimeout(timeout);
  }, [activeIndex, selectVideo]);

  return (
    <div className="relative flex min-h-[92vh] items-end overflow-hidden bg-space-950">
      {HERO_VIDEOS.map((video, index) => (
        <video
          key={video}
          ref={(element) => {
            videoRefs.current[index] = element;
          }}
          src={video}
          autoPlay={index === activeIndex}
          muted
          loop
          playsInline
          preload={index === activeIndex || index === nextIndex ? "auto" : "metadata"}
          aria-hidden="true"
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ease-in-out ${
            index === activeIndex ? "opacity-100" : "opacity-0"
          }`}
        />
      ))}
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

      <div className="absolute inset-x-0 bottom-6 z-10 flex justify-center sm:bottom-8">
        <div className="flex items-center gap-2 rounded-full border border-white/15 bg-space-950/35 px-3 py-2 backdrop-blur-md">
          {HERO_VIDEOS.map((video, index) => (
            <button
              key={video}
              type="button"
              aria-label={`Show hero video ${index + 1}`}
              aria-current={index === activeIndex ? "true" : undefined}
              onClick={() => selectVideo(index)}
              className={`relative h-2 overflow-hidden rounded-full border border-white/40 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-white/80 focus:ring-offset-2 focus:ring-offset-space-950 ${
                index === activeIndex
                  ? "w-10 border-fawn-300/80 bg-white/25"
                  : "w-2 border-white/60 bg-white/50 hover:w-3 hover:bg-white/80"
              }`}
            >
              {index === activeIndex && (
                <motion.span
                  key={activeIndex}
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: 5, ease: "linear" }}
                  className="absolute inset-0 origin-left rounded-full bg-fawn-400"
                />
              )}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
