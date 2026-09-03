import { Link } from "react-router-dom";
import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { EmphasisHeading } from "@/components/ui/EmphasisHeading";
import { MediaImage } from "@/components/ui/MediaImage";
import { premiumEase } from "@/components/animation/motionPresets";
import { assetUrl } from "@/api/axios";
import { usePageHero } from "@/hooks/usePageHero";

const HERO_VIDEOS = [
  "/assets/videos/hero_1.mp4",
  "/assets/videos/hero_3.mp4",
  "/assets/videos/hero_2.mp4",
  "/assets/videos/hero_4.mp4",
] as const;

export const Hero = () => {
  const { t } = useTranslation();
  const reduceMotion = useReducedMotion();
  const { hero } = usePageHero("HOME");
  const [activeIndex, setActiveIndex] = useState(0);
  const [readyVideos, setReadyVideos] = useState<boolean[]>(() => HERO_VIDEOS.map(() => false));
  const videoRefs = useRef<Array<HTMLVideoElement | null>>([]);
  const pendingSelectionCleanupRef = useRef<(() => void) | null>(null);

  const markVideoReady = useCallback((index: number) => {
    setReadyVideos((current) => {
      if (current[index]) return current;
      const next = [...current];
      next[index] = true;
      return next;
    });
  }, []);

  const selectVideo = useCallback((index: number) => {
    const video = videoRefs.current[index];

    if (!video) return;

    pendingSelectionCleanupRef.current?.();

    const activate = () => {
      video.currentTime = 0;
      setActiveIndex(index);
    };

    if (video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) {
      activate();
      return;
    }

    video.preload = "auto";
    const clearPendingSelection = () => {
      video.removeEventListener("loadeddata", handleLoadedData);
      video.removeEventListener("error", clearPendingSelection);
      if (pendingSelectionCleanupRef.current === clearPendingSelection) {
        pendingSelectionCleanupRef.current = null;
      }
    };
    const handleLoadedData = () => {
      clearPendingSelection();
      activate();
    };

    video.addEventListener("loadeddata", handleLoadedData, { once: true });
    video.addEventListener("error", clearPendingSelection, { once: true });
    pendingSelectionCleanupRef.current = clearPendingSelection;
    video.load();
  }, []);

  const nextIndex = (activeIndex + 1) % HERO_VIDEOS.length;
  const selectedMedia = hero?.media;
  const selectedMediaUrl = assetUrl(selectedMedia?.url);
  const selectedIsVideo = selectedMedia?.fileType?.startsWith("video/") ?? false;
  const selectedIsImage = selectedMedia?.fileType?.startsWith("image/") ?? false;
  const hasSelectedMedia = !!selectedMediaUrl && (selectedIsVideo || selectedIsImage);

  useEffect(
    () => () => {
      pendingSelectionCleanupRef.current?.();
    },
    []
  );

  useEffect(() => {
    const activeVideo = videoRefs.current[activeIndex];
    const nextVideo = videoRefs.current[nextIndex];

    if (reduceMotion) {
      videoRefs.current.forEach((video) => video?.pause());
      return;
    }

    if (activeVideo) {
      void activeVideo.play().catch(() => undefined);
    }
    if (nextVideo && nextVideo.readyState < HTMLMediaElement.HAVE_FUTURE_DATA) {
      nextVideo.load();
    }

    const pauseTimer = window.setTimeout(() => {
      videoRefs.current.forEach((video, index) => {
        if (video && index !== activeIndex) {
          video.pause();
        }
      });
    }, 1250);

    return () => window.clearTimeout(pauseTimer);
  }, [activeIndex, nextIndex, reduceMotion]);

  useEffect(() => {
    if (reduceMotion) return;

    const timeout = window.setTimeout(() => {
      selectVideo((activeIndex + 1) % HERO_VIDEOS.length);
    }, 5000);

    return () => window.clearTimeout(timeout);
  }, [activeIndex, reduceMotion, selectVideo]);

  return (
    <div className="relative flex min-h-[clamp(32rem,82svh,57.5rem)] items-end overflow-hidden bg-space-950 lg:min-h-[92vh]">
      {hasSelectedMedia && selectedIsVideo && (
        <video
          src={selectedMediaUrl!}
          autoPlay={!reduceMotion}
          muted
          loop
          playsInline
          preload="auto"
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover"
        />
      )}
      {hasSelectedMedia && selectedIsImage && (
        <MediaImage
          src={selectedMediaUrl!}
          alt=""
          loading="eager"
          fetchPriority="high"
          className="absolute inset-0 h-full w-full object-cover"
        />
      )}
        {!hasSelectedMedia && HERO_VIDEOS.map((video, index) => (
          <video
            key={video}
            ref={(element) => {
              videoRefs.current[index] = element;
            }}
            src={video}
            autoPlay={!reduceMotion && index === activeIndex}
            muted
            loop
            playsInline
            preload={index === activeIndex || index === nextIndex ? "auto" : "metadata"}
            aria-hidden="true"
            onLoadedData={() => markVideoReady(index)}
            className={`hero-video absolute inset-0 h-full w-full object-cover ${
              index === activeIndex ? "is-active" : ""
            } ${readyVideos[index] ? "is-ready" : ""}`}
          />
        ))}
      <div className="absolute inset-0 bg-linear-to-t from-space-950/30 via-space-950/8 to-transparent" />
      <div className="absolute inset-y-0 left-0 w-full bg-linear-to-r from-space-950/75 via-space-950/30 to-transparent sm:w-4/5 lg:w-2/3 rtl:left-auto rtl:right-0 rtl:bg-linear-to-l" />
      <div className="bg-grid-fawn absolute inset-0 opacity-20" />
      <div className="ambient-orb pointer-events-none absolute -right-24 top-24 h-72 w-72 rounded-full bg-green-500/10 blur-3xl" />
      <div className="ambient-orb ambient-orb-delayed pointer-events-none absolute -bottom-24 left-1/4 h-64 w-64 rounded-full bg-fawn-400/10 blur-3xl" />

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

      {!hasSelectedMedia && <div className="absolute inset-x-0 bottom-6 z-10 flex justify-center sm:bottom-8">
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
                  initial={reduceMotion ? false : { scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={reduceMotion ? { duration: 0 } : { duration: 5, ease: "linear" }}
                  className="absolute inset-0 origin-left rounded-full bg-fawn-400"
                />
              )}
            </button>
          ))}
        </div>
      </div>}
    </div>
  );
};
