import { useTranslation } from "react-i18next";
import { useLocation, useNavigate } from "react-router-dom";
import { cn } from "@/utils/cn";
import { trackEvent } from "@/analytics/umami";
import { LANG_STORAGE_KEY, isAdminPath, switchLangPath, type Lang } from "@/routing/lang";

interface LanguageSwitcherProps {
  variant?: "light" | "dark";
  className?: string;
}

const rememberLanguage = (lang: Lang) => {
  try {
    window.localStorage.setItem(LANG_STORAGE_KEY, lang);
  } catch {
    // Storage can be unavailable (private mode); the URL still carries the language.
  }
};

/**
 * Public pages: opens the same page in the other language (/about <-> /ar/about).
 * Admin pages: switches the interface language in place.
 */
export const LanguageSwitcher = ({ variant = "light", className }: LanguageSwitcherProps) => {
  const { t, i18n } = useTranslation();
  const { pathname, search, hash } = useLocation();
  const navigate = useNavigate();
  const isLight = variant === "light";
  const fromLanguage: Lang = i18n.language.startsWith("ar") ? "ar" : "en";
  const toLanguage: Lang = fromLanguage === "ar" ? "en" : "ar";

  const toggle = () => {
    rememberLanguage(toLanguage);
    void i18n.changeLanguage(toLanguage);
    if (!isAdminPath(pathname)) {
      navigate(`${switchLangPath(pathname, toLanguage)}${search}${hash}`);
    }
    trackEvent("language_change", {
      from_language: fromLanguage,
      to_language: toLanguage,
      page_path: pathname,
    });
  };

  return (
    <button
      type="button"
      onClick={toggle}
      lang={toLanguage}
      className={cn(
        "rounded-full border px-3.5 py-1.5 text-sm font-semibold transition-[color,background-color,border-color,transform] duration-300 hover:-translate-y-0.5 active:translate-y-0 motion-reduce:transform-none",
        isLight
          ? "border-white/20 text-white hover:bg-white/10"
          : "border-space-800/15 text-space-800 hover:bg-space-800/5",
        className
      )}
      aria-label={t("a11y.switchLanguage")}
    >
      {fromLanguage === "ar" ? "EN" : "عربي"}
    </button>
  );
};
