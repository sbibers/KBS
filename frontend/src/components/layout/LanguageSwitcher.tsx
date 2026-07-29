import { useTranslation } from "react-i18next";
import { cn } from "@/utils/cn";

interface LanguageSwitcherProps {
  variant?: "light" | "dark";
}

export const LanguageSwitcher = ({ variant = "light" }: LanguageSwitcherProps) => {
  const { i18n } = useTranslation();
  const isLight = variant === "light";

  const toggle = () => {
    i18n.changeLanguage(i18n.language.startsWith("ar") ? "en" : "ar");
  };

  return (
    <button
      onClick={toggle}
      className={cn(
        "rounded-full border px-3.5 py-1.5 text-sm font-semibold transition-[color,background-color,border-color,transform] duration-300 hover:-translate-y-0.5 active:translate-y-0 motion-reduce:transform-none",
        isLight
          ? "border-white/20 text-white hover:bg-white/10"
          : "border-space-800/15 text-space-800 hover:bg-space-800/5"
      )}
      aria-label="Switch language"
    >
      {i18n.language.startsWith("ar") ? "EN" : "عربي"}
    </button>
  );
};
