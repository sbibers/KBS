import type { Service } from "@/types/models";
import { officialServiceDetails } from "@/content/officialContent";

export const splitServiceDetails = (value: string | null | undefined): string[] =>
  value
    ?.split(/\r?\n/)
    .map((detail) => detail.trim())
    .filter(Boolean) ?? [];

/**
 * Prefer details entered by an administrator and retain the official content
 * fallback for seeded records created before detail fields were introduced.
 */
export const getServiceDetails = (service: Pick<Service, "id" | "detailsEn" | "detailsAr">, language: string) => {
  const isArabic = language.startsWith("ar");
  const enteredDetails = splitServiceDetails(isArabic ? service.detailsAr : service.detailsEn);
  if (enteredDetails.length > 0) return enteredDetails;

  const fallback = officialServiceDetails[service.id];
  return fallback ? (isArabic ? fallback.ar : fallback.en) : [];
};
