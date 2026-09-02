import { useEffect, useState } from "react";
import { NavLink, Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, X } from "lucide-react";
import { Logo } from "./Logo";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { cn } from "@/utils/cn";

const links = [
  { to: "/", key: "home" },
  { to: "/about", key: "about" },
  { to: "/services", key: "services" },
  { to: "/packages", key: "packages" },
  { to: "/price-assessment", key: "assessment" },
  { to: "/projects", key: "projects" },
  { to: "/news", key: "news" },
  { to: "/careers", key: "careers" },
  { to: "/contact", key: "contact" },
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

  const backgroundVisible = scrolled || open;

  return (
    <div className="fixed inset-x-0 top-0 z-50">
      <header
        className={cn(
          "w-full border-b transition-[background-color,border-color,box-shadow,backdrop-filter] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none",
          backgroundVisible
            ? "border-white/10 bg-space-900/95 shadow-premium-sm backdrop-blur-lg"
            : "border-transparent bg-transparent shadow-none hover:border-white/10 hover:bg-space-900/95 hover:shadow-premium-sm hover:backdrop-blur-lg"
        )}
      >
        <nav className="flex min-h-20 w-full items-center justify-between px-6 py-5 sm:px-10 lg:min-h-24 lg:px-12 lg:py-6">
          <Link to="/" aria-label="KBS home" className="rounded-xl focus-visible:outline-offset-4">
            <Logo className="[&>span:first-child]:h-11 [&>span:first-child]:w-11 [&>span:last-child]:text-xl" />
          </Link>

          <div className="hidden items-center gap-1 lg:flex">
            {links.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === "/"}
                className={({ isActive }) =>
                  cn(
                    "rounded-full px-4 py-2.5 text-base font-semibold transition-[color,background-color] duration-300 motion-reduce:transition-none xl:px-5 xl:text-lg",
                    isActive ? "bg-white/10 text-fawn-400" : "text-white/80 hover:text-white"
                  )
                }
              >
                {t(`publicNavbar.${link.key}`)}
              </NavLink>
            ))}
          </div>

          <div className="hidden scale-105 items-center lg:flex">
            <LanguageSwitcher className="text-base xl:text-lg" />
          </div>

          <button
            className="rounded-lg p-3 text-white transition-colors duration-300 hover:bg-white/10 lg:hidden"
            onClick={() => setOpen((v) => !v)}
            aria-label="Toggle menu"
            aria-expanded={open}
            aria-controls="mobile-navigation"
          >
            {open ? <X size={26} /> : <Menu size={26} />}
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
                        "rounded-xl px-4 py-3 text-base font-medium transition-[color,background-color] duration-300",
                        isActive ? "bg-white/10 text-fawn-400" : "text-white/80"
                      )
                    }
                  >
                    {t(`publicNavbar.${link.key}`)}
                  </NavLink>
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
