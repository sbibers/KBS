import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, X } from "lucide-react";
import { Logo } from "./Logo";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { LocalizedLink, LocalizedNavLink } from "@/components/routing/LocalizedLink";
import { cn } from "@/utils/cn";

export const publicNavLinks = [
  { to: "/", key: "home" },
  { to: "/about", key: "about" },
  { to: "/services", key: "services" },
  { to: "/training", key: "training" },
  { to: "/packages", key: "packages" },
  { to: "/price-assessment", key: "assessment" },
  { to: "/careers", key: "careers" },
  { to: "/contact", key: "contact" },
] as const;

export const Navbar = () => {
  const { t } = useTranslation();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const nextScrolled = window.scrollY > 12;
      setScrolled((current) => (current === nextScrolled ? current : nextScrolled));
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  const backgroundVisible = scrolled || open;

  return (
    <div className="fixed inset-x-0 top-0 z-50">
      <header
        className={cn(
          "w-full border-b transition-[background-color,border-color,box-shadow,backdrop-filter] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none",
          backgroundVisible
            ? "border-white/10 bg-space-900/95 shadow-premium-sm backdrop-blur-lg"
            : // A dark top fade keeps the white menu readable on light photos and light pages.
              "border-transparent bg-linear-to-b from-space-950/80 via-space-950/45 to-transparent shadow-none hover:border-white/10 hover:bg-space-900/95 hover:shadow-premium-sm hover:backdrop-blur-lg"
        )}
      >
        <nav
          aria-label={t("a11y.mainNavigation")}
          className="flex min-h-20 w-full items-center justify-between px-6 py-5 sm:px-10 lg:min-h-24 lg:px-12 lg:py-6"
        >
          <LocalizedLink to="/" aria-label={t("a11y.home")} className="rounded-xl focus-visible:outline-offset-4">
            <Logo className="[&>span:first-child]:h-11 [&>span:first-child]:w-11 [&>span:last-child]:text-xl" />
          </LocalizedLink>

          <div className="hidden items-center gap-1 lg:flex">
            {publicNavLinks.map((link) => (
              <LocalizedNavLink
                key={link.to}
                to={link.to}
                end={link.to === "/"}
                className={({ isActive }) =>
                  cn(
                    "rounded-full px-3 py-2.5 text-base font-semibold drop-shadow-sm transition-[color,background-color] duration-300 motion-reduce:transition-none xl:px-4 xl:text-lg",
                    isActive ? "bg-white/10 text-fawn-400" : "text-white/85 hover:text-white"
                  )
                }
              >
                {t(`publicNavbar.${link.key}`)}
              </LocalizedNavLink>
            ))}
          </div>

          <div className="hidden scale-105 items-center lg:flex">
            <LanguageSwitcher className="text-base xl:text-lg" />
          </div>

          <button
            type="button"
            className="rounded-lg p-3 text-white transition-colors duration-300 hover:bg-white/10 lg:hidden"
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? t("a11y.closeMenu") : t("a11y.openMenu")}
            aria-expanded={open}
            aria-controls="mobile-navigation"
          >
            {open ? <X size={26} aria-hidden="true" /> : <Menu size={26} aria-hidden="true" />}
          </button>
        </nav>

        <AnimatePresence>
          {open && (
            <motion.div
              id="mobile-navigation"
              initial={{ height: 0, opacity: 0, y: -6 }}
              animate={{ height: "auto", opacity: 1, y: 0 }}
              exit={{ height: 0, opacity: 0, y: -4 }}
              transition={{ duration: 0.34, ease: [0.16, 1, 0.3, 1] }}
              className="overflow-hidden border-t border-white/10 lg:hidden"
            >
              <div className="flex flex-col gap-1 px-4 py-4">
                {publicNavLinks.map((link) => (
                  <LocalizedNavLink
                    key={link.to}
                    to={link.to}
                    end={link.to === "/"}
                    onClick={() => setOpen(false)}
                    className={({ isActive }) =>
                      cn(
                        "rounded-xl px-4 py-3 text-base font-medium transition-[color,background-color] duration-300",
                        isActive ? "bg-white/10 text-fawn-400" : "text-white/80"
                      )
                    }
                  >
                    {t(`publicNavbar.${link.key}`)}
                  </LocalizedNavLink>
                ))}
                <div className="mt-3 flex items-center justify-end border-t border-white/10 px-4 pt-3">
                  <LanguageSwitcher className="text-base" />
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>
    </div>
  );
};
