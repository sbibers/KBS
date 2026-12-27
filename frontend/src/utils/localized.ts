export const pick = (en: string, ar: string, lang: string) => (lang.startsWith("ar") ? ar : en);

/**
 * Intl locale for formatting. Arabic keeps Arabic month names but always uses
 * Western digits (20, not ٢٠), as required for the KBS website.
 */
export const intlLocale = (lang: string) => (lang.startsWith("ar") ? "ar-JO-u-nu-latn" : "en-US");

export const formatDate = (iso: string | null | undefined, lang: string) => {
  if (!iso) return "";
  const date = new Date(iso);
  return new Intl.DateTimeFormat(intlLocale(lang), {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(date);
};

export const formatNumber = (value: number, lang: string) => new Intl.NumberFormat(intlLocale(lang)).format(value);
