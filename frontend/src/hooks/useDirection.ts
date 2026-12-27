import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { RTL_LANGUAGES } from "@/locales/i18n";

/** Keeps <html lang dir> in sync with the active language. */
export const useDirection = () => {
  const { i18n } = useTranslation();
  const isRtl = RTL_LANGUAGES.includes(i18n.language);

  useEffect(() => {
    document.documentElement.lang = i18n.language;
    document.documentElement.dir = isRtl ? "rtl" : "ltr";
  }, [i18n.language, isRtl]);

  return { isRtl, language: i18n.language };
};
