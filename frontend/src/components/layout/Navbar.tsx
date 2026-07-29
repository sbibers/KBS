import { useEffect, useState } from "react";
import { NavLink, Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, X } from "lucide-react";
import { Logo } from "./Logo";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { Button } from "@/components/ui/Button";
import { cn } from "@/utils/cn";

const links = [
  { to: "/", key: "home" },
  { to: "/services", key: "services" },
  { to: "/projects", key: "projects" },
  { to: "/news", key: "news" },
  { to: "/careers", key: "careers" },
];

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

  return (
    <div className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-5 sm:pt-4">
      <header
        className={cn(
          "mx-auto max-w-7xl rounded-2xl transition-[background-color,box-shadow,backdrop-filter] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none",
          scrolled ? "bg-space-900/95 shadow-premium-sm backdrop-blur-lg" : "bg-space-900/75 backdrop-blur-lg"
        )}
      >
        <nav className="flex items-center justify-between px-4 py-3 sm:px-6">
          <Link to="/" aria-label="KBS home" className="rounded-xl focus-visible:outline-offset-4">
            <Logo />
          </Link>

          <div className="hidden items-center gap-1 lg:flex">
            {links.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === "/"}
                className={({ isActive }) =>
                  cn(
                    "rounded-full px-4 py-2 text-sm font-semibold transition-[color,background-color] duration-300 motion-reduce:transition-none",
                    isActive ? "bg-white/10 text-fawn-400" : "text-white/80 hover:text-white"
                  )
                }
              >
                {t(`nav.${link.key}`)}
              </NavLink>
            ))}
          </div>

          <div className="hidden items-center gap-3 lg:flex">
            <LanguageSwitcher />
            <Link to="/contact">
              <Button size="sm">{t("nav.contact")}</Button>
            </Link>
          </div>

          <button
            className="rounded-lg p-2 text-white transition-colors duration-300 hover:bg-white/10 lg:hidden"
            onClick={() => setOpen((v) => !v)}
            aria-label="Toggle menu"
            aria-expanded={open}
            aria-controls="mobile-navigation"
          >
            {open ? <X size={22} /> : <Menu size={22} />}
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
                {links.map((link) => (
                  <NavLink
                    key={link.to}
                    to={link.to}
                    end={link.to === "/"}
                    onClick={() => setOpen(false)}
                    className={({ isActive }) =>
                      cn(
                        "rounded-xl px-4 py-2.5 text-sm font-medium transition-[color,background-color] duration-300",
                        isActive ? "bg-white/10 text-fawn-400" : "text-white/80"
                      )
                    }
                  >
                    {t(`nav.${link.key}`)}
                  </NavLink>
                ))}
                <div className="mt-2 flex items-center justify-between gap-3 px-4">
                  <LanguageSwitcher />
                  <Link to="/contact" onClick={() => setOpen(false)}>
                    <Button size="sm">{t("nav.contact")}</Button>
                  </Link>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>
    </div>
  );
};
