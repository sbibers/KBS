import { useCallback, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useQuery } from "@tanstack/react-query";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { servicesApi } from "@/api/services.api";
import { premiumEase } from "@/components/animation/motionPresets";
import { Section } from "@/components/ui/Section";
import { MediaImage } from "@/components/ui/MediaImage";
import { ErrorState, EmptyState, LoadingState } from "@/components/ui/States";
import { pick } from "@/utils/localized";
import { resolveServiceImage } from "@/utils/serviceImage";
import { placeholders } from "@/utils/placeholders";
import { officialServices } from "@/content/officialContent";
import { LocalizedLink as Link } from "@/components/routing/LocalizedLink";
import { servicePath } from "@/utils/serviceSlug";

const ROTATION_INTERVAL = 5000;

export const ServicesPreview = () => {
  const { t, i18n } = useTranslation();
  const reduceMotion = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["services"],
    queryFn: servicesApi.list,
  });

  const services = data && data.length > 0 ? data : data ? officialServices : [];
  const serviceCount = services.length;
  const activeService = services[activeIndex];

  const showNext = useCallback(() => {
    setActiveIndex((current) => (services.length > 0 ? (current + 1) % services.length : 0));
  }, [services.length]);

  const showPrevious = useCallback(() => {
    setActiveIndex((current) => (services.length > 0 ? (current - 1 + services.length) % services.length : 0));
  }, [services.length]);

  useEffect(() => {
    setActiveIndex((current) => (services.length > 0 ? current % services.length : 0));
  }, [services.length]);

  useEffect(() => {
    if (services.length <= 1) return;

    const timer = window.setTimeout(showNext, ROTATION_INTERVAL);
    return () => window.clearTimeout(timer);
  }, [activeIndex, services.length, showNext]);

  useEffect(() => {
    if (services.length <= 1) return;
    const nextService = services[(activeIndex + 1) % services.length];
    const nextImage = resolveServiceImage(nextService);
    if (!nextImage) return;

    const preload = new Image();
    preload.src = nextImage;
  }, [activeIndex, services]);

  if (isLoading) {
    return (
      <Section fullBleed className="bg-space-950">
        <LoadingState />
      </Section>
    );
  }

  if (isError) {
    return (
      <Section fullBleed className="bg-space-950">
        <ErrorState onRetry={() => refetch()} />
      </Section>
    );
  }

  if (!activeService) {
    return (
      <Section fullBleed className="bg-surface">
        <EmptyState />
      </Section>
    );
  }

  const title = pick(activeService.titleEn, activeService.titleAr, i18n.language);
  const description = pick(activeService.descriptionEn, activeService.descriptionAr, i18n.language);
  const activeImage = resolveServiceImage(activeService) ?? placeholders.servicesCta;

  return (
    <section className="relative flex min-h-[clamp(32rem,78svh,47.5rem)] w-full overflow-hidden bg-space-950 sm:min-h-[clamp(36rem,78svh,47.5rem)] lg:min-h-[47.5rem]">
      <AnimatePresence initial={false} mode="sync">
        <motion.div
          key={activeService.id}
          initial={reduceMotion ? false : { opacity: 0, scale: 1.035 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 1.015 }}
          transition={reduceMotion ? { duration: 0 } : { duration: 0.85, ease: premiumEase }}
          className="absolute inset-0"
        >
          <MediaImage
            src={activeImage}
            alt={title}
            loading="lazy"
            className="h-full w-full object-cover"
          />
        </motion.div>
      </AnimatePresence>

      <div className="absolute inset-0 bg-linear-to-r from-space-950/58 via-space-950/34 to-space-950/8 rtl:bg-linear-to-l" />
      <div className="absolute inset-0 bg-linear-to-t from-space-950/48 via-transparent to-space-950/18" />
      <div className="bg-grid-fawn absolute inset-0 opacity-15" />

      <div className="relative z-10 mx-auto flex min-h-[clamp(32rem,78svh,47.5rem)] w-full max-w-7xl flex-col px-5 py-16 sm:min-h-[clamp(36rem,78svh,47.5rem)] sm:px-8 sm:py-20 lg:min-h-[47.5rem]">
        <div className="flex flex-wrap items-start justify-between gap-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-green-400">
              {t("home.services.badge")}
            </p>
            <h2 className="mt-4 max-w-2xl text-balance text-3xl font-extrabold leading-tight text-white sm:text-5xl">
              {t("home.services.title", { count: serviceCount })}
            </h2>
          </div>

          <Link
            to="/services"
            className="inline-flex shrink-0 items-center gap-2 rounded-full border border-white/20 bg-space-950/25 px-5 py-2.5 text-sm font-semibold text-white backdrop-blur-md transition-[border-color,background-color,transform] duration-300 hover:-translate-y-0.5 hover:border-green-400/50 hover:bg-space-950/45 motion-reduce:transform-none"
          >
            {t("home.services.viewAll")}
            <ArrowRight size={16} className="rtl:rotate-180" />
          </Link>
        </div>

        <div className="mt-auto flex flex-col gap-9 pt-20 lg:flex-row lg:items-end lg:justify-between">
          <AnimatePresence initial={false} mode="wait">
            <motion.div
              key={activeService.id}
              initial={reduceMotion ? false : { opacity: 0, x: i18n.dir() === "rtl" ? -28 : 28 }}
              animate={{ opacity: 1, x: 0 }}
              exit={reduceMotion ? { opacity: 0 } : { opacity: 0, x: i18n.dir() === "rtl" ? 18 : -18 }}
              transition={reduceMotion ? { duration: 0 } : { duration: 0.55, ease: premiumEase }}
              className="max-w-2xl"
            >
              <p className="text-sm font-bold tracking-[0.16em] text-green-400">
                {String(activeIndex + 1).padStart(2, "0")} / {String(serviceCount).padStart(2, "0")}
              </p>
              <h3 className="mt-4 text-balance text-4xl font-extrabold leading-tight text-white sm:text-6xl">
                {title}
              </h3>
              <p className="mt-5 max-w-xl text-base leading-8 text-white/72 sm:text-lg">
                {description}
              </p>
              <Link
                to={servicePath(activeService)}
                className="mt-8 inline-flex items-center gap-2 rounded-full bg-green-500 px-6 py-3 text-sm font-bold text-white transition-[background-color,transform,box-shadow] duration-300 hover:-translate-y-0.5 hover:bg-green-600 hover:shadow-premium-sm motion-reduce:transform-none"
              >
                {t("home.services.learnMore")}
                <ArrowRight size={16} className="rtl:rotate-180" />
              </Link>
            </motion.div>
          </AnimatePresence>

          {services.length > 1 && (
            <div className="shrink-0 lg:w-80">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={showPrevious}
                    aria-label={t("a11y.previousService")}
                    className="flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-space-950/30 text-white backdrop-blur-md transition-colors hover:border-green-400/50 hover:bg-white/10"
                  >
                    <ArrowLeft size={18} className="rtl:rotate-180" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={showNext}
                    aria-label={t("a11y.nextService")}
                    className="flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-space-950/30 text-white backdrop-blur-md transition-colors hover:border-green-400/50 hover:bg-white/10"
                  >
                    <ArrowRight size={18} className="rtl:rotate-180" aria-hidden="true" />
                  </button>
                </div>

                <div className="flex items-center gap-1.5">
                  {services.map((service, index) => (
                    <button
                      key={service.id}
                      type="button"
                      onClick={() => setActiveIndex(index)}
                      aria-label={t("a11y.showService", { name: pick(service.titleEn, service.titleAr, i18n.language) })}
                      aria-current={index === activeIndex ? "true" : undefined}
                      className={`h-2 rounded-full transition-[width,background-color] duration-300 ${
                        index === activeIndex ? "w-7 bg-green-400" : "w-2 bg-white/45 hover:bg-white/75"
                      }`}
                    />
                  ))}
                </div>
              </div>

              <div className="mt-5 h-px overflow-hidden bg-white/20">
                <motion.span
                  key={activeService.id}
                  initial={reduceMotion ? { scaleX: 1 } : { scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={reduceMotion ? { duration: 0 } : { duration: ROTATION_INTERVAL / 1000, ease: "linear" }}
                  className="block h-full origin-left bg-green-400 rtl:origin-right"
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
