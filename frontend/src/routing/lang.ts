/**
 * URL-based language handling for the public website.
 *
 * English pages live at the root (/about), Arabic pages under /ar (/ar/about).
 * Admin pages (/admin/...) are not localized by URL.
 */
export type Lang = "en" | "ar";

export const SUPPORTED_LANGS: readonly Lang[] = ["en", "ar"] as const;
export const DEFAULT_LANG: Lang = "en";
export const ARABIC_PREFIX = "/ar";
export const LANG_STORAGE_KEY = "kbs_lang";

export const isAdminPath = (pathname: string) => pathname === "/admin" || pathname.startsWith("/admin/");

export const langFromPath = (pathname: string): Lang =>
  pathname === ARABIC_PREFIX || pathname.startsWith(`${ARABIC_PREFIX}/`) ? "ar" : "en";

/** Removes the language prefix: "/ar/about" -> "/about", "/ar" -> "/". */
export const stripLang = (pathname: string): string => {
  if (langFromPath(pathname) !== "ar") return pathname || "/";
  const rest = pathname.slice(ARABIC_PREFIX.length);
  return rest === "" ? "/" : rest;
};

/** Builds the URL of an unprefixed path ("/about", "/contact?x=1#y") for a language. */
export const localizePath = (path: string, lang: Lang): string => {
  if (!path.startsWith("/")) return path;
  if (lang === "en") return path;
  if (path === "/") return ARABIC_PREFIX;
  if (path.startsWith("/?") || path.startsWith("/#")) return `${ARABIC_PREFIX}${path.slice(1)}`;
  return `${ARABIC_PREFIX}${path}`;
};

/** The same page in another language. */
export const switchLangPath = (pathname: string, lang: Lang) => localizePath(stripLang(pathname), lang);

export const normalizeLang = (value: string | null | undefined): Lang | null => {
  if (!value) return null;
  return value.toLowerCase().startsWith("ar") ? "ar" : value.toLowerCase().startsWith("en") ? "en" : null;
};

export const dirFor = (lang: Lang) => (lang === "ar" ? "rtl" : "ltr");
