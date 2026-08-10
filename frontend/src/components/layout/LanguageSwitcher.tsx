import { useTranslation } from "react-i18next";
import { cn } from "@/utils/cn";
import { trackEvent } from "@/analytics/umami";

interface LanguageSwitcherProps {
  variant?: "light" | "dark";
  className?: string;
}

export const LanguageSwitcher = ({ variant = "light", className }: LanguageSwitcherProps) => {
  const { i18n } = useTranslation();
  const isLight = variant === "light";

  const toggle = () => {
    const fromLanguage = i18n.language.startsWith("ar") ? "ar" : "en";
    const toLanguage = fromLanguage === "ar" ? "en" : "ar";
    void i18n.changeLanguage(toLanguage).then(() => {
      trackEvent("language_change", {
        from_language: fromLanguage,
        to_language: toLanguage,
        page_path: window.location.pathname,
      });
    });
  };

  return (
    <button
      onClick={toggle}
      className={cn(
        "rounded-full border px-3.5 py-1.5 text-sm font-semibold transition-[color,background-color,border-color,transform] duration-300 hover:-translate-y-0.5 active:translate-y-0 motion-reduce:transform-none",
        isLight
          ? "border-white/20 text-white hover:bg-white/10"
          : "border-space-800/15 text-space-800 hover:bg-space-800/5",
        className
      )}
      aria-label="Switch language"
    >
      {i18n.language.startsWith("ar") ? "EN" : "عربي"}
    </button>
  );
};
