import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslation } from "react-i18next";
import { z } from "zod";
import { CheckCircle2, Send } from "lucide-react";
import { messagesApi, SERVICE_REQUEST_SUBJECT_PREFIX } from "@/api/messages.api";
import { servicesApi } from "@/api/services.api";
import { trackEvent } from "@/analytics/umami";
import { FadeIn } from "@/components/animation/FadeIn";
import { Button } from "@/components/ui/Button";
import { Input, Select, Textarea } from "@/components/ui/Field";
import { EmphasisHeading } from "@/components/ui/EmphasisHeading";
import { Section } from "@/components/ui/Section";
import { officialServices } from "@/content/officialContent";
import { useToast } from "@/context/ToastContext";
import { pick } from "@/utils/localized";

const buildSchema = (t: (key: string) => string) =>
  z.object({
    name: z.string().min(1, t("common.requiredField")),
    email: z.string().min(1, t("common.requiredField")).email(t("common.invalidEmail")),
    phone: z.string().optional(),
    serviceId: z.string().min(1, t("common.requiredField")),
    message: z.string().min(1, t("common.requiredField")),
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
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { name: "", email: "", phone: "", serviceId: "", message: "" },
  });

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
      setSubmitted(true);
      show(t("home.request.success"), "success");
      trackEvent("service_request_submit", {
        language: i18n.language,
        page_path: window.location.pathname,
      });
      reset();
    },
    onError: (error: { message: string }) => show(error.message, "error"),
  });

  return (
    <>
      {submitted ? (
        <div className={embedded
          ? "flex min-h-80 flex-col items-center justify-center gap-4 bg-green-50 p-8 text-center"
          : "editorial-card flex min-h-80 flex-col items-center justify-center gap-4 rounded-2xl border-green-100 bg-green-50 p-8 text-center"}
        >
          <CheckCircle2 size={46} className="text-green-600" />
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
          <div className="grid grid-cols-1 gap-5 p-6 sm:grid-cols-2 sm:p-8">
            <Input label={t("home.request.name")} error={errors.name?.message} {...register("name")} />
            <Input
              label={t("home.request.email")}
              type="email"
              error={errors.email?.message}
              {...register("email")}
            />
            <Input label={t("home.request.phone")} dir="ltr" {...register("phone")} />
            <Select label={t("home.request.service")} error={errors.serviceId?.message} {...register("serviceId")}>
              <option value="">{t("home.request.chooseService")}</option>
              {services.map((service) => (
                <option key={service.id} value={service.id}>
                  {pick(service.titleEn, service.titleAr, i18n.language)}
                </option>
              ))}
            </Select>
            <div className="sm:col-span-2">
              <Textarea
                label={t("home.request.problem")}
                placeholder={t("home.request.problemPlaceholder")}
                error={errors.message?.message}
                className="min-h-36"
                {...register("message")}
              />
            </div>
            <div className="sm:col-span-2">
              <Button type="submit" loading={mutation.isPending}>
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

  return (
    <Section fullBleed className={sectionClassName}>
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-5 lg:items-start">
        <FadeIn className="lg:col-span-2">
          <EmphasisHeading
            className="mt-4 text-3xl sm:text-5xl"
            before={t("home.request.titleBefore")}
            emphasis={t("home.request.titleEmphasis")}
            after={t("home.request.titleAfter")}
          />
          <p className="mt-5 leading-relaxed text-on-surface-variant">{t("home.request.subtitle")}</p>
        </FadeIn>

        <FadeIn delay={0.1} className="lg:col-span-3">
          <ServiceRequestForm />
        </FadeIn>
      </div>
    </Section>
  );
};
