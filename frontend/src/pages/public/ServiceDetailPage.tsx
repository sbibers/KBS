import { useParams } from "react-router-dom";
import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { useQuery } from "@tanstack/react-query";
import { Send } from "lucide-react";
import { servicesApi } from "@/api/services.api";
import { Section } from "@/components/ui/Section";
import { FadeIn } from "@/components/animation/FadeIn";
import { LoadingState, ErrorState } from "@/components/ui/States";
import { Button } from "@/components/ui/Button";
import { EditorialDetailHero } from "@/components/shared/EditorialDetailHero";
import { LocalizedLink, useLocalizedPath } from "@/components/routing/LocalizedLink";
import { PermanentRedirect } from "@/ssr/SsrContext";
import { NotFoundContent } from "@/pages/NotFoundPage";
import { pick } from "@/utils/localized";
import { resolveServiceImage } from "@/utils/serviceImage";
import { findServiceBySegment, servicePath, serviceSlug } from "@/utils/serviceSlug";
import { useSeo } from "@/hooks/useSeo";
import { officialServices } from "@/content/officialContent";
import { trackEvent } from "@/analytics/umami";
import { getServiceDetails } from "@/utils/serviceDetails";

export const ServiceDetailPage = () => {
  const { slug } = useParams();
  const { t, i18n } = useTranslation();
  const { to } = useLocalizedPath();

  const { data, isPending, isError, refetch } = useQuery({
    queryKey: ["services"],
    queryFn: servicesApi.list,
  });

  const services = data && data.length > 0 ? data : data ? officialServices : [];
  const { service, legacy } = findServiceBySegment(services, slug);
  const title = service ? pick(service.titleEn, service.titleAr, i18n.language) : "";
  const description = service ? pick(service.descriptionEn, service.descriptionAr, i18n.language) : "";
  const trackedServiceId = useRef<number | null>(null);
  useSeo(title || t("services.title"), description || t("seo.serviceFallback"));

  useEffect(() => {
    if (!service || trackedServiceId.current === service.id) return;
    trackedServiceId.current = service.id;
    trackEvent("service_view", {
      service_id: service.id,
      service_name: service.titleEn,
      language: i18n.language,
      page_path: window.location.pathname,
    });
  }, [i18n.language, service]);

  if (isPending && !isError) return <div className="bg-space-950 pt-32 sm:pt-40"><LoadingState /></div>;
  if (isError) return <div className="bg-space-950 pt-32 sm:pt-40"><ErrorState onRetry={() => refetch()} /></div>;
  if (!service) return <NotFoundContent />;
  // Old numeric links (/services/1002) permanently move to the readable URL.
  if (legacy) return <PermanentRedirect to={to(servicePath(service))} />;

  const image = resolveServiceImage(service);
  const serviceDetails = getServiceDetails(service, i18n.language);
  const requestHref = `/contact?service=${encodeURIComponent(serviceSlug(service))}#contact-form`;

  return (
    <div>
      <EditorialDetailHero
        image={image}
        imageAlt={title}
        title={title}
        eyebrow={t("nav.services")}
        backTo="/services"
        backLabel={t("common.back")}
      >
        <LocalizedLink to={requestHref}>
          <Button size="lg" tabIndex={-1}>
            {t("services.requestService")}
            <Send size={17} className="rtl:-scale-x-100" aria-hidden="true" />
          </Button>
        </LocalizedLink>
      </EditorialDetailHero>

      <Section fullBleed className="bg-surface" contentClassName="grid gap-12 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-20">
        <FadeIn>
          <p className="whitespace-pre-line text-xl leading-9 text-on-surface sm:text-2xl sm:leading-10">{description}</p>
          <LocalizedLink to={requestHref} className="mt-8 inline-block">
            <Button size="lg" tabIndex={-1}>
              {t("services.requestService")}
              <Send size={17} className="rtl:-scale-x-100" aria-hidden="true" />
            </Button>
          </LocalizedLink>
        </FadeIn>

        {serviceDetails.length > 0 && (
          <FadeIn delay={0.08}>
            <div className="mb-5 flex items-center gap-3">
              <span className="h-px w-10 bg-green-600" />
              <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-green-700">{t("services.benefitsLabel")}</h2>
            </div>
            <ol className="editorial-card overflow-hidden rounded-2xl">
              {serviceDetails.map((detail, index) => (
                <li
                  key={detail}
                  className="grid grid-cols-[3rem_minmax(0,1fr)] items-start gap-4 border-b border-space-800/10 px-6 py-5 last:border-b-0 sm:grid-cols-[4rem_minmax(0,1fr)] sm:px-8 sm:py-6"
                >
                  <span className="pt-0.5 text-sm font-bold tracking-[0.16em] text-green-600">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="font-semibold leading-7 text-on-surface">{detail}</span>
                </li>
              ))}
            </ol>
          </FadeIn>
        )}
      </Section>
    </div>
  );
};
