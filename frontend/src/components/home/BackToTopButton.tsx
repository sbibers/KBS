import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowUp } from "lucide-react";

export const BackToTopButton = () => {
  const { t } = useTranslation();
  const reduceMotion = useReducedMotion();
  const [visible, setVisible] = useState(false);
  const scrollAnimation = useRef<number | null>(null);

  useEffect(() => {
    let frame = 0;

    const updateVisibility = () => {
      frame = 0;
      setVisible(window.scrollY > 500);
    };

    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(updateVisibility);
    };

    updateVisibility();
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
      if (scrollAnimation.current !== null) window.cancelAnimationFrame(scrollAnimation.current);
    };
  }, []);

  const scrollToTop = () => {
    if (reduceMotion) {
      window.scrollTo({ top: 0, behavior: "auto" });
      return;
    }

    if (scrollAnimation.current !== null) window.cancelAnimationFrame(scrollAnimation.current);

    const startY = window.scrollY;
    const startedAt = performance.now();
    const duration = 1600;

    const animate = (now: number) => {
      const progress = Math.min((now - startedAt) / duration, 1);
      const easedProgress = 1 - Math.pow(1 - progress, 3);
      window.scrollTo({ top: startY * (1 - easedProgress), behavior: "auto" });

      if (progress < 1) {
        scrollAnimation.current = window.requestAnimationFrame(animate);
      } else {
        scrollAnimation.current = null;
      }
    };

    scrollAnimation.current = window.requestAnimationFrame(animate);
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.button
          type="button"
          initial={reduceMotion ? false : { opacity: 0, scale: 0.85, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.85, y: 12 }}
          transition={{ duration: reduceMotion ? 0 : 0.25 }}
          onClick={scrollToTop}
          aria-label={t("home.backToTop")}
          title={t("home.backToTop")}
          className="fixed bottom-5 end-5 z-40 flex h-12 w-12 items-center justify-center rounded-full bg-green-500 text-white shadow-premium-sm transition-colors hover:bg-green-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-600 sm:bottom-7 sm:end-7"
        >
          <ArrowUp size={21} aria-hidden="true" />
        </motion.button>
      )}
    </AnimatePresence>
  );
};
