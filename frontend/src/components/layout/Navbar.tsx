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
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, []);

  return (
    <div className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-5 sm:pt-4">
      <header
        className={cn(
          "mx-auto max-w-7xl rounded-2xl transition-all duration-300",
          scrolled ? "bg-space-900/95 shadow-premium-sm backdrop-blur-lg" : "bg-space-900/75 backdrop-blur-lg"
        )}
      >
        <nav className="flex items-center justify-between px-4 py-3 sm:px-6">
          <Link to="/" aria-label="KBS home">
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
                    "rounded-full px-4 py-2 text-sm font-semibold transition-colors",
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
            className="rounded-lg p-2 text-white lg:hidden"
            onClick={() => setOpen((v) => !v)}
            aria-label="Toggle menu"
          >
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </nav>

        <AnimatePresence>
          {open && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.25 }}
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
                        "rounded-xl px-4 py-2.5 text-sm font-medium",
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
