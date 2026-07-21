export const pick = (en: string, ar: string, lang: string) => (lang.startsWith("ar") ? ar : en);

export const formatDate = (iso: string | null | undefined, lang: string) => {
  if (!iso) return "";
  const date = new Date(iso);
  return new Intl.DateTimeFormat(lang.startsWith("ar") ? "ar-JO" : "en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(date);
};

export const formatNumber = (value: number, lang: string) =>
  new Intl.NumberFormat(lang.startsWith("ar") ? "ar-JO" : "en-US").format(value);
