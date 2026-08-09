import { assetUrl } from "@/api/axios";
import type { Service } from "@/types/models";

const officialServiceImages: Readonly<Record<number, string>> = {
  1001: "/assets/images/service-accounting-bookkeeping.webp",
  1002: "/assets/images/service-tax-consulting.webp",
  1003: "/assets/images/service-business-consulting.webp",
  1004: "/assets/images/service-auditing-assurance.webp",
  1005: "/assets/images/service-software-digital.webp",
  1006: "/assets/images/service-business-advisory.webp",
  1007: "/assets/images/service-dashboards-reporting.webp",
  1008: "/assets/images/service-ai-powered-finance.webp",
  1009: "/assets/images/service-accounting-bookkeeping.webp",
};

/** Prefer an administrator-uploaded image, then use the bundled official art. */
export const resolveServiceImage = (
  service: Pick<Service, "id" | "image">,
): string | null => assetUrl(service.image?.url) ?? officialServiceImages[service.id] ?? null;
