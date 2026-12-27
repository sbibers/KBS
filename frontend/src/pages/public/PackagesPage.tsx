import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { Check, Globe2, Users, ArrowLeftRight, ArrowRight } from "lucide-react";
import { packagesApi } from "@/api/packages.api";
import type { PricingPackageFeature } from "@/types/models";
import { HeroBanner } from "@/components/shared/HeroBanner";
import { Section } from "@/components/ui/Section";
import { Card, Badge } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { LoadingState, ErrorState, EmptyState } from "@/components/ui/States";
import { FadeIn } from "@/components/animation/FadeIn";
import { useSeo } from "@/hooks/useSeo";
import { intlLocale, pick } from "@/utils/localized";
import { LocalizedLink as Link } from "@/components/routing/LocalizedLink";
import { placeholders } from "@/utils/placeholders";

export const PackagesPage = () => {
  const { t, i18n } = useTranslation();
  useSeo(t("seo.packages.title"), t("seo.packages.description"));
  const locationQuery = useQuery({ queryKey: ["pricing-location"], queryFn: packagesApi.location });

  const pricingQuery = useQuery({
    queryKey: ["public-pricing", locationQuery.data?.countryCode],
    queryFn: packagesApi.publicPricing,
    enabled: Boolean(locationQuery.data?.countryCode),
  });

  const language = i18n.language;
  const formatMoney = (amount: string, currency: string) => new Intl.NumberFormat(intlLocale(language), {
    style: "currency", currency, currencyDisplay: "code", minimumFractionDigits: 0, maximumFractionDigits: 2,
  }).format(Number(amount));

  return (
    <div>
      <HeroBanner
        page="PACKAGES"
        image={placeholders.servicesHero}
        title={t("packages.title")}
        subtitle={t("packages.subtitle")}
        imageClassName="object-[76%_center] rtl:object-[24%_center] sm:object-[72%_center] sm:rtl:object-[28%_center] lg:object-center"
      />
      <Section fullBleed className="bg-surface">
        <div className="mx-auto max-w-7xl">
          {(locationQuery.isPending && !locationQuery.isError) || pricingQuery.isLoading ? <LoadingState /> : null}
          {locationQuery.isError && <ErrorState onRetry={() => locationQuery.refetch()} />}
          {pricingQuery.isError && <ErrorState onRetry={() => pricingQuery.refetch()} />}

          {locationQuery.data && !locationQuery.data.countryCode && (
            <div className="mx-auto max-w-3xl rounded-3xl border border-space-800/8 bg-white px-6 py-12 text-center shadow-card sm:px-12 sm:py-16">
              <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-50 text-green-700"><Globe2 size={30} /></span>
              <p className="mt-6 text-xs font-bold uppercase tracking-[0.16em] text-green-700">{t("packages.unsupportedEyebrow")}</p>
              <h2 className="mt-3 text-2xl font-extrabold text-space-950 sm:text-3xl">{t("packages.unsupportedTitle")}</h2>
              <p className="mx-auto mt-4 max-w-xl leading-7 text-space-800/60">{t("packages.unsupportedBody")}</p>
              <Link to="/contact" className="mt-7 inline-block">
                <Button size="lg">{t("packages.requestQuote")}<ArrowRight size={18} className="rtl:rotate-180" /></Button>
              </Link>
            </div>
          )}

          {pricingQuery.data && (
            <div className="space-y-16">
              {pricingQuery.data.groups?.map((group) => (
                <section key={group.id}>
                  <div className="mx-auto max-w-3xl text-center">
                    <Badge tone="gold">{t(`packages.groupCodes.${group.code}`, { defaultValue: group.code })}</Badge>
                    <h2 className="mt-4 text-3xl font-extrabold text-space-950 sm:text-4xl">{pick(group.titleEn ?? "", group.titleAr ?? "", language) || t(`packages.groupCodes.${group.code}`)}</h2>
                    {(group.descriptionEn || group.descriptionAr) && <p className="mt-4 leading-7 text-space-800/60">{pick(group.descriptionEn ?? "", group.descriptionAr ?? "", language)}</p>}
                  </div>
                  {!group.packages.length && <EmptyState label={t("packages.noPackages")} />}
                  <div className="mt-8 grid items-start gap-5 lg:grid-cols-3">
                    {group.packages.map((pricingPackage, index) => {
                      const groupedFeatures = pricingPackage.features.reduce<Record<string, PricingPackageFeature[]>>((result, feature) => {
                        (result[feature.type] ??= []).push(feature);
                        return result;
                      }, {});
                      return (
                        <FadeIn key={pricingPackage.id} delay={index * 0.04}>
                          <Card className="h-full overflow-hidden border-space-800/10">
                            <div className="border-b border-space-800/8 bg-space-950 p-6 text-white">
                              <h3 className="text-2xl font-extrabold">{pick(pricingPackage.nameEn, pricingPackage.nameAr, language)}</h3>
                              <div className="mt-5 flex items-baseline gap-2">
                                {pricingPackage.monthlyPriceFrom && <span className="text-sm text-white/60">{t("packages.from")}</span>}
                                <span className="text-3xl font-extrabold text-fawn-400">{formatMoney(pricingPackage.monthlyPrice, pricingPackage.currencyCode)}</span>
                              </div>
                              <p className="mt-1 text-sm text-white/55">{pick(group.monthlyLabelEn ?? "", group.monthlyLabelAr ?? "", language) || t("packages.perMonth")}</p>
                              {pricingPackage.annualPrice && <p className="mt-3 text-sm font-semibold text-white/80">{pricingPackage.annualPriceFrom && `${t("packages.from")} `}{formatMoney(pricingPackage.annualPrice, pricingPackage.currencyCode)} · {pick(group.annualLabelEn ?? "", group.annualLabelAr ?? "", language) || t("packages.perYear")}</p>}
                            </div>
                            <div className="p-6">
                              {(pricingPackage.descriptionEn || pricingPackage.descriptionAr) && <p className="leading-7 text-space-800/65">{pick(pricingPackage.descriptionEn ?? "", pricingPackage.descriptionAr ?? "", language)}</p>}
                              {(pricingPackage.transactionLimitEn || pricingPackage.employeeLimitEn) && <div className="mt-5 grid grid-cols-2 gap-3">
                                {pricingPackage.transactionLimitEn && <div className="rounded-xl bg-space-800/4 p-3"><ArrowLeftRight size={16} className="text-green-700" /><p className="mt-2 text-xs text-space-800/45">{t("packages.transactions")}</p><p className="font-bold text-space-950">{pick(pricingPackage.transactionLimitEn, pricingPackage.transactionLimitAr ?? pricingPackage.transactionLimitEn, language)}</p></div>}
                                {pricingPackage.employeeLimitEn && <div className="rounded-xl bg-space-800/4 p-3"><Users size={16} className="text-green-700" /><p className="mt-2 text-xs text-space-800/45">{t("packages.employees")}</p><p className="font-bold text-space-950">{pick(pricingPackage.employeeLimitEn, pricingPackage.employeeLimitAr ?? pricingPackage.employeeLimitEn, language)}</p></div>}
                              </div>}
                              {(pricingPackage.summaryEn || pricingPackage.summaryAr) && <p className="mt-5 text-sm leading-6 text-space-800/60">{pick(pricingPackage.summaryEn ?? "", pricingPackage.summaryAr ?? "", language)}</p>}
                              {(pricingPackage.featuresIntroEn || pricingPackage.featuresIntroAr) && <p className="mt-5 font-semibold text-space-950">{pick(pricingPackage.featuresIntroEn ?? "", pricingPackage.featuresIntroAr ?? "", language)}</p>}
                              <div className="mt-5 space-y-5">
                                {Object.entries(groupedFeatures).map(([type, features]) => <div key={type}>
                                  <p className="mb-2 text-xs font-bold uppercase tracking-[0.12em] text-green-700">{t(`packages.featureTypes.${type}`, { defaultValue: type })}</p>
                                  <ul className="space-y-2">{features.map((feature) => <li key={feature.id} className="flex items-start gap-2 text-sm leading-6 text-space-800/70"><Check size={16} className="mt-1 shrink-0 text-green-600" />{pick(feature.textEn, feature.textAr, language)}</li>)}</ul>
                                </div>)}
                              </div>
                              {(pricingPackage.priceNoteEn || pricingPackage.priceNoteAr) && <p className="mt-5 rounded-xl bg-fawn-50 p-3 text-sm text-space-800/70">{pick(pricingPackage.priceNoteEn ?? "", pricingPackage.priceNoteAr ?? "", language)}</p>}
                            </div>
                          </Card>
                        </FadeIn>
                      );
                    })}
                  </div>
                  {(group.pricingNoteEn || group.pricingNoteAr) && <p className="mx-auto mt-5 max-w-3xl text-center text-sm text-space-800/55">{pick(group.pricingNoteEn ?? "", group.pricingNoteAr ?? "", language)}{group.annualDiscountPercent ? ` · ${Number(group.annualDiscountPercent)}%` : ""}</p>}
                </section>
              ))}

              {pricingQuery.data.contentSections?.map((content) => <section key={content.id} className="rounded-3xl bg-space-950 p-7 text-white sm:p-10">
                {(content.titleEn || content.titleAr) && <h2 className="text-2xl font-extrabold sm:text-3xl">{pick(content.titleEn ?? "", content.titleAr ?? "", language)}</h2>}
                {(content.bodyEn || content.bodyAr) && <p className="mt-3 max-w-4xl leading-7 text-white/65">{pick(content.bodyEn ?? "", content.bodyAr ?? "", language)}</p>}
                {content.items.length > 0 && <ul className="mt-6 grid gap-3 md:grid-cols-2">{content.items.map((item) => <li key={item.id} className="flex items-start gap-3 rounded-xl bg-white/5 p-3 text-sm leading-6 text-white/80"><Check size={16} className="mt-1 shrink-0 text-fawn-400" />{pick(item.textEn, item.textAr, language)}</li>)}</ul>}
              </section>)}
            </div>
          )}
        </div>
      </Section>
    </div>
  );
};
