import { useParams, Link } from "react-router-dom";
import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { servicesApi } from "@/api/services.api";
import { Section } from "@/components/ui/Section";
import { FadeIn } from "@/components/animation/FadeIn";
import { LoadingState, ErrorState } from "@/components/ui/States";
import { MediaImage } from "@/components/ui/MediaImage";
import { pick } from "@/utils/localized";
import { pickServiceIcon } from "@/utils/serviceIcon";
import { resolveServiceImage } from "@/utils/serviceImage";
import { useSeo } from "@/hooks/useSeo";
import { officialServices } from "@/content/officialContent";
import { trackEvent } from "@/analytics/umami";
import { getServiceDetails } from "@/utils/serviceDetails";

export const ServiceDetailPage = () => {
  const { id } = useParams();
  const { t, i18n } = useTranslation();
  const isRtl = i18n.language.startsWith("ar");
  const BackIcon = isRtl ? ArrowRight : ArrowLeft;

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
    <Section fullBleed className="bg-surface pt-32 sm:pt-40" contentClassName="max-w-4xl">
      <FadeIn>
        <Link
          to="/services"
          className="inline-flex items-center gap-2 text-sm font-medium text-on-surface-variant transition-colors hover:text-green-600"
        >
          <BackIcon size={16} />
          {t("common.back")}
        </Link>

        {image ? (
          <MediaImage
            src={image}
            alt={title}
            loading="eager"
            className="editorial-card mt-6 h-72 w-full rounded-2xl object-cover"
          />
        ) : (
          <div className="mt-6 flex h-72 w-full items-center justify-center rounded-2xl bg-space-900">
            <Icon size={56} className="text-green-400" />
          </div>
        )}

        <div className="mt-8 flex h-12 w-12 items-center justify-center rounded-2xl bg-fawn-100 text-fawn-600">
          <Icon size={22} />
        </div>
        <h1 className="mt-4 text-3xl font-extrabold text-on-surface sm:text-4xl">{title}</h1>
        <p className="mt-5 whitespace-pre-line text-lg leading-relaxed text-on-surface-variant">{description}</p>
        {serviceDetails.length > 0 && (
          <div className="mt-8">
            <h2 className="text-xl font-bold text-on-surface">{t("services.benefitsLabel")}</h2>
            <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {serviceDetails.map((detail) => (
                <li key={detail} className="flex items-start gap-2 text-on-surface-variant">
                  <Check size={17} className="mt-1 shrink-0 text-green-600" />
                  {detail}
                </li>
              ))}
            </ul>
          </div>
        )}
      </FadeIn>
    </Section>
  );
};
