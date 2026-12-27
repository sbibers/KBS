import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { useQuery } from "@tanstack/react-query";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowUp } from "lucide-react";
import { settingsApi } from "@/api/settings.api";
import { officialContact } from "@/content/officialContent";

/** Digits for https://wa.me/<number>; local Jordanian numbers get the 962 prefix. */
export const whatsappNumber = (raw: string) => {
  let digits = raw.replace(/\D/g, "");
  if (digits.startsWith("00")) digits = digits.slice(2);
  else if (digits.startsWith("0")) digits = `962${digits.slice(1)}`;
  return digits;
};

const WhatsAppIcon = () => (
  <svg viewBox="0 0 24 24" width="28" height="28" fill="currentColor" aria-hidden="true" focusable="false">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z" />
  </svg>
);

const GAP = 14;

/**
 * Bottom corner stack: back-to-top above the WhatsApp button. The stack moves
 * up whenever it would cover an element marked data-floating-avoid (form
 * submit buttons), so it never sits on top of them at any screen size.
 */
export const FloatingActions = () => {
  const { t } = useTranslation();
  const reduceMotion = useReducedMotion();
  const stackRef = useRef<HTMLDivElement>(null);
  const shiftRef = useRef(0);
  const [shift, setShift] = useState(0);
  const [showBackToTop, setShowBackToTop] = useState(false);
  const { data: settings } = useQuery({ queryKey: ["settings"], queryFn: settingsApi.get });

  const number = whatsappNumber(settings?.whatsapp || settings?.phone || officialContact.phone);

  useEffect(() => {
    let frame = 0;

    const measure = () => {
      frame = 0;
      setShowBackToTop(window.scrollY > 500);

      const stack = stackRef.current;
      if (!stack) return;
      // Resting position from CSS (never from the animated box, which moves
      // while the stack slides): fixed to the viewport bottom.
      const rect = stack.getBoundingClientRect();
      const bottomOffset = parseFloat(window.getComputedStyle(stack).bottom) || 0;
      const baseBottom = window.innerHeight - bottomOffset;
      const baseTop = baseBottom - stack.offsetHeight;
      let needed = 0;

      document.querySelectorAll<HTMLElement>("[data-floating-avoid]").forEach((element) => {
        const target = element.getBoundingClientRect();
        if (target.width === 0 || target.height === 0) return;
        const overlapsHorizontally = target.left < rect.right + GAP && target.right > rect.left - GAP;
        const overlapsVertically = target.top < baseBottom + GAP && target.bottom > baseTop - GAP;
        if (overlapsHorizontally && overlapsVertically) {
          needed = Math.max(needed, baseBottom - target.top + GAP);
        }
      });

      const next = Math.min(Math.max(0, Math.round(needed)), Math.round(window.innerHeight * 0.6));
      if (next !== shiftRef.current) {
        shiftRef.current = next;
        setShift(next);
      }
    };

    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(measure);
    };

    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    // Layout changes (validation messages, success panels) move the buttons too.
    const observer = new ResizeObserver(schedule);
    observer.observe(document.body);
    // The stack grows when the back-to-top button appears.
    if (stackRef.current) observer.observe(stackRef.current);

    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      observer.disconnect();
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div
      ref={stackRef}
      className="fixed bottom-5 end-5 z-40 flex flex-col items-center gap-3 transition-transform duration-300 ease-out motion-reduce:transition-none sm:bottom-7 sm:end-7"
      style={{ transform: `translateY(-${shift}px)` }}
    >
      <AnimatePresence>
        {showBackToTop && (
          <motion.button
            type="button"
            initial={reduceMotion ? false : { opacity: 0, scale: 0.85, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.85, y: 12 }}
            transition={{ duration: reduceMotion ? 0 : 0.25 }}
            onClick={() => window.scrollTo(0, 0)}
            aria-label={t("home.backToTop")}
            title={t("home.backToTop")}
            className="flex h-12 w-12 items-center justify-center rounded-full bg-space-900 text-white shadow-premium-sm ring-1 ring-white/15 transition-colors hover:bg-space-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-600"
          >
            <ArrowUp size={21} aria-hidden="true" />
          </motion.button>
        )}
      </AnimatePresence>

      <a
        href={`https://wa.me/${number}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={t("a11y.whatsapp")}
        title="WhatsApp"
        className="flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-premium-sm transition-[transform,background-color] duration-300 hover:-translate-y-0.5 hover:bg-[#1ebe5b] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-600 motion-reduce:transform-none"
      >
        <WhatsAppIcon />
      </a>
    </div>
  );
};
