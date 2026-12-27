import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslation } from "react-i18next";
import { z } from "zod";
import { CheckCircle2, ListChecks, MessageSquareText, PhoneCall, Send, Sparkles } from "lucide-react";
import { messagesApi, SERVICE_REQUEST_SUBJECT_PREFIX } from "@/api/messages.api";
import { servicesApi } from "@/api/services.api";
import { trackEvent } from "@/analytics/umami";
import { FadeIn } from "@/components/animation/FadeIn";
import { Button } from "@/components/ui/Button";
import { Input, Select, Textarea } from "@/components/ui/Field";
import { ServicePicker } from "@/components/ui/ServicePicker";
import { EmphasisHeading } from "@/components/ui/EmphasisHeading";
import { Section } from "@/components/ui/Section";
import { officialServices } from "@/content/officialContent";
import { useToast } from "@/context/ToastContext";
import { pick } from "@/utils/localized";
import { FormAlert, PrivacyConsent, RequiredLegend, privacyConsentSchema } from "@/components/forms/FormParts";

const buildSchema = (t: (key: string) => string) =>
  z.object({
    name: z.string().trim().min(1, t("common.requiredField")),
    email: z.string().min(1, t("common.requiredField")).email(t("common.invalidEmail")),
    phone: z.string().optional(),
    serviceId: z.string().min(1, t("common.requiredField")),
    message: z.string().trim().min(1, t("common.requiredField")),
    privacyConsent: privacyConsentSchema(t),
  });

type FormValues = z.infer<ReturnType<typeof buildSchema>>;

interface ServiceRequestFormProps {
  embedded?: boolean;
}

export const ServiceRequestForm = ({ embedded = false }: ServiceRequestFormProps) => {
  const { t, i18n } = useTranslation();
  const { show } = useToast();
  const [submitted, setSubmitted] = useState(false);
  const { data: servicesData } = useQuery({ queryKey: ["services"], queryFn: servicesApi.list });
  const services = servicesData && servicesData.length > 0 ? servicesData : officialServices;
  const schema = buildSchema(t);
  const embeddedFieldClass = embedded
    ? "border-space-800/10 bg-surface/70 hover:border-space-800/20 focus:bg-white"
    : undefined;
  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors, submitCount },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { name: "", email: "", phone: "", serviceId: "", message: "", privacyConsent: false },
  });
  const hasErrors = Object.keys(errors).length > 0;

  const mutation = useMutation({
    mutationFn: (values: FormValues) => {
      const service = services.find((item) => item.id === Number(values.serviceId));
      if (!service) throw new Error(t("home.request.invalidService"));

      return messagesApi.submit({
        name: values.name,
        email: values.email,
        phone: values.phone,
        subject: `${SERVICE_REQUEST_SUBJECT_PREFIX}${service.id}`,
        message: values.message,
      });
    },
    onSuccess: () => {
      mutation.reset();
      setSubmitted(true);
      show(t("home.request.success"), "success");
      trackEvent("service_request_submit", {
        language: i18n.language,
        page_path: window.location.pathname,
      });
      reset();
    },
    onError: (error: { message: string }) => show(error.message || t("forms.submitFailed"), "error"),
  });

  return (
    <>
      {submitted ? (
        <div role="status" className={embedded
          ? "flex min-h-96 flex-col items-center justify-center gap-4 rounded-3xl border border-green-100 bg-green-50/80 p-8 text-center"
          : "editorial-card flex min-h-80 flex-col items-center justify-center gap-4 rounded-2xl border-green-100 bg-green-50 p-8 text-center"}
        >
          <span className="flex h-20 w-20 items-center justify-center rounded-full bg-white text-green-600 shadow-premium-sm">
            <CheckCircle2 size={42} />
          </span>
          <h3 className="text-xl font-bold text-on-surface">{t("home.request.successTitle")}</h3>
          <p className="max-w-md text-on-surface-variant">{t("home.request.success")}</p>
          <Button variant="outline" size="sm" onClick={() => setSubmitted(false)}>
            {t("home.request.sendAnother")}
          </Button>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit((values) => mutation.mutate(values))}
          className={embedded ? "" : "editorial-card overflow-hidden rounded-2xl"}
        >
          {!embedded && <div className="h-1 bg-linear-to-r from-green-600 via-green-500 to-fawn-500" />}
          <div className={`grid grid-cols-1 gap-5 sm:grid-cols-2 ${embedded ? "" : "p-6 sm:p-8"}`}>
            <RequiredLegend className="sm:col-span-2" />
            <Input
              id="request-name"
              required
              autoComplete="name"
              label={t("home.request.name")}
              error={errors.name?.message}
              className={embeddedFieldClass}
              {...register("name")}
            />
            <Input
              id="request-email"
              required
              autoComplete="email"
              label={t("home.request.email")}
              type="email"
              error={errors.email?.message}
              className={embeddedFieldClass}
              {...register("email")}
            />
            <Input
              id="request-phone"
              type="tel"
              autoComplete="tel"
              label={t("home.request.phone")}
              dir="ltr"
              className={embeddedFieldClass}
              {...register("phone")}
            />
            {embedded ? (
              <Controller
                name="serviceId"
                control={control}
                render={({ field }) => (
                  <ServicePicker
                    services={services}
                    value={field.value}
                    onChange={field.onChange}
                    label={t("home.request.service")}
                    placeholder={t("home.request.chooseService")}
                    error={errors.serviceId?.message}
                    language={i18n.language}
                    required
                  />
                )}
              />
            ) : (
              <Select
                id="request-service"
                required
                label={t("home.request.service")}
                error={errors.serviceId?.message}
                className={embeddedFieldClass}
                {...register("serviceId")}
              >
                <option value="">{t("home.request.chooseService")}</option>
                {services.map((service) => (
                  <option key={service.id} value={service.id}>
                    {pick(service.titleEn, service.titleAr, i18n.language)}
                  </option>
                ))}
              </Select>
            )}
            <div className="sm:col-span-2">
              <Textarea
                id="request-message"
                required
                label={t("home.request.problem")}
                placeholder={t("home.request.problemPlaceholder")}
                error={errors.message?.message}
                className={`min-h-40 ${embeddedFieldClass ?? ""}`}
                {...register("message")}
              />
            </div>
            <div className="sm:col-span-2">
              <PrivacyConsent id="request-privacy" error={errors.privacyConsent?.message} {...register("privacyConsent")} />
            </div>
            {submitCount > 0 && hasErrors && (
              <div className="sm:col-span-2">
                <FormAlert tone="error">{t("forms.fixErrors")}</FormAlert>
              </div>
            )}
            {mutation.isError && (
              <div className="sm:col-span-2">
                <FormAlert tone="error">{mutation.error.message || t("forms.submitFailed")}</FormAlert>
              </div>
            )}
            <div className="flex sm:col-span-2 sm:justify-end">
              <Button
                data-floating-avoid
                type="submit"
                size={embedded ? "lg" : "md"}
                loading={mutation.isPending}
                className="w-full shadow-premium-sm sm:w-auto"
              >
                {t("home.request.submit")}
                <Send size={17} className="rtl:-scale-x-100" />
              </Button>
            </div>
          </div>
        </form>
      )}
    </>
  );
};

interface ServiceRequestSectionProps {
  sectionClassName?: string;
}

export const ServiceRequestSection = ({ sectionClassName = "bg-surface" }: ServiceRequestSectionProps) => {
  const { t } = useTranslation();
  const steps = [
    { key: "choose", icon: ListChecks },
    { key: "describe", icon: MessageSquareText },
    { key: "connect", icon: PhoneCall },
  ] as const;

  return (
    <Section fullBleed className={`relative overflow-hidden ${sectionClassName}`}>
      <div aria-hidden="true" className="pointer-events-none absolute -start-24 top-10 h-72 w-72 rounded-full bg-green-500/10 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute -end-24 bottom-0 h-80 w-80 rounded-full bg-fawn-400/15 blur-3xl" />

      <FadeIn>
        <div className="premium-panel relative grid overflow-hidden rounded-[2rem] bg-white shadow-premium lg:grid-cols-5">
          <div className="relative overflow-hidden bg-space-950 p-7 sm:p-10 lg:col-span-2 lg:p-12">
            <div aria-hidden="true" className="bg-grid-fawn absolute inset-0 opacity-35" />
            <div aria-hidden="true" className="absolute -end-24 -top-20 h-64 w-64 rounded-full bg-green-500/20 blur-3xl" />
            <div aria-hidden="true" className="absolute bottom-0 start-0 h-1 w-2/3 bg-linear-to-r from-green-500 via-green-400 to-transparent rtl:bg-linear-to-l" />

            <div className="relative flex h-full flex-col">
              <span className="inline-flex w-fit items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-bold uppercase tracking-[0.16em] text-green-400 backdrop-blur-sm">
                <Sparkles size={14} />
                {t("home.request.badge")}
              </span>

              <EmphasisHeading
                light
                className="mt-7 text-3xl sm:text-5xl lg:text-[2.75rem]"
                before={t("home.request.titleBefore")}
                emphasis={t("home.request.titleEmphasis")}
                after={t("home.request.titleAfter")}
              />
              <p className="mt-6 max-w-md text-sm leading-7 text-white/65 sm:text-base">
                {t("home.request.subtitle")}
              </p>

              <div className="mt-10 space-y-1 border-t border-white/10 pt-5 lg:mt-auto">
                {steps.map(({ key, icon: Icon }, index) => (
                  <div key={key} className="group flex items-center gap-4 rounded-2xl px-2 py-3">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-white/10 bg-white/5 text-green-400 transition-colors group-hover:border-green-400/30 group-hover:bg-green-400/10">
                      <Icon size={19} />
                    </span>
                    <div>
                      <p className="text-[10px] font-bold tracking-[0.18em] text-white/35">
                        {String(index + 1).padStart(2, "0")}
                      </p>
                      <p className="mt-0.5 text-sm font-semibold text-white">
                        {t(`home.request.steps.${key}`)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="relative p-6 sm:p-10 lg:col-span-3 lg:p-12">
            <div className="mb-8 flex items-start gap-4 border-b border-space-800/8 pb-6">
              <span className="mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-green-50 text-green-600">
                <MessageSquareText size={20} />
              </span>
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-green-700">
                  {t("home.request.formEyebrow")}
                </p>
                <h3 className="mt-1 text-xl font-extrabold text-on-surface sm:text-2xl">
                  {t("home.request.formTitle")}
                </h3>
              </div>
            </div>
            <ServiceRequestForm embedded />
          </div>
        </div>
      </FadeIn>
    </Section>
  );
};
