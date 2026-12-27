import type { Service } from "@/types/models";

/** URL segment of a service: its slug, or the numeric id for legacy records without one. */
export const serviceSlug = (service: Pick<Service, "id" | "slug">) => service.slug || String(service.id);

export const servicePath = (service: Pick<Service, "id" | "slug">) => `/services/${serviceSlug(service)}`;

/** Finds a service from a URL segment (slug, or a legacy numeric id). */
export const findServiceBySegment = <T extends Pick<Service, "id" | "slug">>(services: T[], segment: string | undefined) => {
  if (!segment) return { service: undefined, legacy: false };
  const bySlug = services.find((service) => serviceSlug(service) === segment.toLowerCase());
  if (bySlug) return { service: bySlug, legacy: false };
  if (/^\d+$/.test(segment)) {
    const byId = services.find((service) => service.id === Number(segment));
    // A numeric URL for a service that has a slug is an old link: redirect it.
    if (byId) return { service: byId, legacy: Boolean(byId.slug) };
  }
  return { service: undefined, legacy: false };
};
