import i18n, { createInstance, type i18n as I18nInstance } from "i18next";
import { initReactI18next } from "react-i18next";
import en from "./en.json";
import ar from "./ar.json";
import type { Lang } from "@/routing/lang";

export const RTL_LANGUAGES = ["ar"];

export const resources = {
  en: { translation: en },
  ar: { translation: ar },
} as const;

const baseOptions = {
  resources,
  fallbackLng: "en",
  supportedLngs: ["en", "ar"],
  interpolation: { escapeValue: false },
  // Resources are bundled, so initialization completes synchronously.
  initAsync: false,
};

/** Initializes the shared browser instance in the given language. */
export const initClientI18n = (lng: Lang) => {
  if (!i18n.isInitialized) {
    void i18n.use(initReactI18next).init({ ...baseOptions, lng });
  } else if (i18n.language !== lng) {
    void i18n.changeLanguage(lng);
  }
  return i18n;
};

/** A fresh, isolated instance per server render (concurrent requests can differ in language). */
export const createServerI18n = (lng: Lang): I18nInstance => {
  const instance = createInstance();
  void instance.init({ ...baseOptions, lng });
  return instance;
};

export default i18n;
