import { useTranslation } from "react-i18next";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { servicesApi } from "@/api/services.api";
import { Section, EyebrowPill } from "@/components/ui/Section";
import { FadeIn, StaggerGroup, StaggerChild } from "@/components/animation/FadeIn";
import { SkeletonGrid, ErrorState, EmptyState } from "@/components/ui/States";
import { MediaImage } from "@/components/ui/MediaImage";
import { pick } from "@/utils/localized";
import { pickServiceIcon } from "@/utils/serviceIcon";
import { resolveServiceImage } from "@/utils/serviceImage";
import { placeholders } from "@/utils/placeholders";
import { officialServices } from "@/content/officialContent";

export const ServicesPreview = () => {
  const { t, i18n } = useTranslation();
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["services"],
    queryFn: servicesApi.list,
  });

  const services = (data && data.length > 0 ? data : data ? officialServices : []).slice(0, 4);

  return (
    <Section fullBleed className="bg-surface">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <FadeIn>
          <EyebrowPill>{t("home.services.badge")}</EyebrowPill>
          <h2 className="mt-4 text-balance text-3xl font-extrabold text-on-surface sm:text-4xl">
            {t("home.services.title")}
          </h2>
        </FadeIn>
        {services.length > 0 && (
          <Link
            to="/services"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-md text-sm font-semibold text-green-700 transition-[color,transform] duration-300 hover:translate-x-0.5 hover:text-green-600 motion-reduce:transform-none rtl:hover:-translate-x-0.5"
          >
            {t("home.services.viewAll")}
            <ArrowRight size={16} className="rtl:rotate-180" />
          </Link>
        )}
      </div>

      <div className="mt-12">
        {isLoading && <SkeletonGrid count={3} />}
        {isError && <ErrorState onRetry={() => refetch()} />}
        {!isLoading && !isError && services.length === 0 && <EmptyState />}
        {!isLoading && !isError && services.length > 0 && (
          <StaggerGroup className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:grid-rows-2">
            {services.map((service) => {
              const title = pick(service.titleEn, service.titleAr, i18n.language);
              const description = pick(service.descriptionEn, service.descriptionAr, i18n.language);
              const Icon = pickServiceIcon(service.titleEn);
              const image = resolveServiceImage(service);

              return (
                <StaggerChild key={service.id}>
                  <Link
                    to={`/services/${service.id}`}
                    className="editorial-card group flex h-full flex-col overflow-hidden rounded-2xl"
                  >
                    <div className="relative aspect-video w-full overflow-hidden">
                      {image ? (
                        <MediaImage
                          src={image}
                          alt={title}
                          loading="lazy"
                          className="h-full w-full object-cover group-hover:scale-[1.045]"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center bg-space-900 transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.035] motion-reduce:transform-none motion-reduce:transition-none">
                          <Icon size={36} className="text-green-400" />
                        </div>
                      )}
                      <div className="absolute inset-0 bg-linear-to-t from-space-950/25 via-transparent to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100 motion-reduce:transition-none" />
                    </div>

                    <div className="flex flex-1 flex-col p-7">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full border border-fawn-600/25 bg-fawn-50 text-fawn-700 transition-colors duration-300 group-hover:border-green-600/30 group-hover:bg-green-50 group-hover:text-green-700">
                        <Icon size={20} />
                      </div>
                      <h3 className="mt-5 text-xl font-bold text-on-surface transition-colors group-hover:text-green-700">
                        {title}
                      </h3>
                      <p className="mt-2.5 line-clamp-2 text-sm leading-relaxed text-on-surface-variant">
                        {description}
                      </p>
                      <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-green-700">
                        {t("home.services.learnMore")}
                        <ArrowRight
                          size={16}
                          className="transition-transform duration-300 rtl:rotate-180 group-hover:translate-x-1 rtl:group-hover:-translate-x-1"
                        />
                      </span>
                    </div>
                  </Link>
                </StaggerChild>
              );
            })}

            <StaggerChild className="lg:col-start-3 lg:row-span-2">
              <Link
                to="/contact"
                className="editorial-card group relative flex h-full min-h-72 flex-col justify-end overflow-hidden rounded-2xl"
              >
                <MediaImage
                  src={placeholders.servicesCta}
                  alt=""
                  loading="lazy"
                  className="absolute inset-0 h-full w-full object-cover group-hover:scale-[1.04]"
                />
                <div className="absolute inset-0 bg-linear-to-t from-space-950 via-space-950/40 to-transparent" />
                <div className="relative p-7">
                  <h3 className="text-2xl font-extrabold text-white">
                    {t("home.services.ctaCard.titleBefore")}
                    <span className="font-light italic text-green-400">{t("home.services.ctaCard.titleEmphasis")}</span>
                    {t("home.services.ctaCard.titleAfter")}
                  </h3>
                  <span className="mt-5 inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-space-900 transition-colors group-hover:bg-white/90">
                    {t("home.services.ctaCard.button")}
                    <ArrowRight
                      size={15}
                      className="transition-transform duration-300 rtl:rotate-180 group-hover:translate-x-1 rtl:group-hover:-translate-x-1"
                    />
                  </span>
                </div>
              </Link>
            </StaggerChild>
          </StaggerGroup>
        )}
      </div>
    </Section>
  );
};
