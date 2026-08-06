import { useParams, Link } from "react-router-dom";
import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { useQuery } from "@tanstack/react-query";
import { pickServiceIcon } from "@/utils/serviceIcon";
import { servicesApi } from "@/api/services.api";
import { Section } from "@/components/ui/Section";
import { FadeIn } from "@/components/animation/FadeIn";
import { LoadingState, ErrorState } from "@/components/ui/States";
import { EditorialDetailHero } from "@/components/shared/EditorialDetailHero";
import { pick } from "@/utils/localized";
import { resolveServiceImage } from "@/utils/serviceImage";
import { useSeo } from "@/hooks/useSeo";
import { officialServices } from "@/content/officialContent";
import { trackEvent } from "@/analytics/umami";
import { getServiceDetails } from "@/utils/serviceDetails";

export const ServiceDetailPage = () => {
  const { id } = useParams();
  const { t, i18n } = useTranslation();

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["services"],
    queryFn: servicesApi.list,
  });

  const services = data && data.length > 0 ? data : data ? officialServices : [];
  const service = services.find((s) => s.id === Number(id));
  const title = service ? pick(service.titleEn, service.titleAr, i18n.language) : "";
  const trackedServiceId = useRef<number | null>(null);
  useSeo(title || t("services.title"));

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

  if (isLoading) return <div className="pt-32 sm:pt-40"><LoadingState /></div>;
  if (isError) return <div className="pt-32 sm:pt-40"><ErrorState onRetry={() => refetch()} /></div>;
  if (!service) {
    return (
      <Section fullBleed className="bg-surface pt-32 text-center sm:pt-40" contentClassName="max-w-4xl">
        <p className="text-on-surface-variant">{t("services.detailNotFound")}</p>
        <Link to="/services" className="mt-4 inline-block text-green-600 transition-colors hover:text-green-700 hover:underline">
          {t("common.back")}
        </Link>
      </Section>
    );
  }

  const description = pick(service.descriptionEn, service.descriptionAr, i18n.language);
  const image = resolveServiceImage(service);
  const Icon = pickServiceIcon(service.titleEn);
  const serviceDetails = getServiceDetails(service, i18n.language);

  return (
    <div>
      <EditorialDetailHero
        image={image}
        imageAlt={title}
        title={title}
        eyebrow={t("nav.services")}
        backTo="/services"
        backLabel={t("common.back")}
        fallback={<Icon size={72} className="text-green-400" />}
        meta={
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/10 text-fawn-400 backdrop-blur-sm">
            <Icon size={17} />
          </span>
        }
      />

      <Section fullBleed className="bg-surface" contentClassName="grid gap-12 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-20">
        <FadeIn>
          <div className="flex items-center gap-3">
            <span className="h-px w-10 bg-green-600" />
            <span className="text-xs font-bold uppercase tracking-[0.18em] text-green-700">{t("services.benefitsLabel")}</span>
          </div>
          <p className="mt-6 whitespace-pre-line text-xl leading-9 text-on-surface sm:text-2xl sm:leading-10">{description}</p>
        </FadeIn>

        {serviceDetails.length > 0 && (
          <FadeIn delay={0.08}>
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
