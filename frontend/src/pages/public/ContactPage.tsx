import { useTranslation } from "react-i18next";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  ArrowUpRight,
  CheckCircle2,
  Globe2,
  Mail,
  MessageSquareText,
  Phone,
  Send,
  Sparkles,
} from "lucide-react";
import { useState } from "react";
import { messagesApi, SERVICE_REQUEST_SUBJECT_PREFIX } from "@/api/messages.api";
import { servicesApi } from "@/api/services.api";
import { settingsApi } from "@/api/settings.api";
import { Section } from "@/components/ui/Section";
import { HeroBanner } from "@/components/shared/HeroBanner";
import { SocialIcon, type SocialNetwork } from "@/components/shared/SocialIcon";
import { FadeIn } from "@/components/animation/FadeIn";
import { EmphasisHeading } from "@/components/ui/EmphasisHeading";
import { Input, Textarea } from "@/components/ui/Field";
import { ServicePicker } from "@/components/ui/ServicePicker";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/context/ToastContext";
import { useSeo } from "@/hooks/useSeo";
import { placeholders } from "@/utils/placeholders";
import { officialContact, officialServices } from "@/content/officialContent";
import { trackEvent } from "@/analytics/umami";

const buildSchema = (t: (key: string) => string) =>
  z.object({
    name: z.string().min(1, t("common.requiredField")),
    email: z.string().min(1, t("common.requiredField")).email(t("common.invalidEmail")),
    phone: z.string().optional(),
    subject: z.string().optional(),
    serviceId: z.string().optional(),
    message: z.string().min(1, t("common.requiredField")),
  }).superRefine((values, context) => {
    if (!values.serviceId && !values.subject?.trim()) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["subject"],
        message: t("common.requiredField"),
      });
    }
  });

type FormValues = z.infer<ReturnType<typeof buildSchema>>;

export const ContactPage = () => {
  const { t, i18n } = useTranslation();
  useSeo(t("contact.title"), t("contact.subtitle"));
  const { show } = useToast();
  const [submitted, setSubmitted] = useState(false);
  const [submittedType, setSubmittedType] = useState<"message" | "request">("message");

  const { data: settings } = useQuery({ queryKey: ["settings"], queryFn: settingsApi.get });
  const { data: servicesData } = useQuery({ queryKey: ["services"], queryFn: servicesApi.list });
  const services = servicesData && servicesData.length > 0 ? servicesData : officialServices;

  const schema = buildSchema(t);
  const {
    register,
    control,
    handleSubmit,
    watch,
    formState: { errors },
    reset,
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { name: "", email: "", phone: "", subject: "", serviceId: "", message: "" },
  });
  const selectedServiceId = watch("serviceId");

  const mutation = useMutation({
    mutationFn: (values: FormValues) => {
      const service = values.serviceId
        ? services.find((item) => item.id === Number(values.serviceId))
        : undefined;

      if (values.serviceId && !service) {
        throw new Error(t("home.request.invalidService"));
      }

      return messagesApi.submit({
        name: values.name,
        email: values.email,
        phone: values.phone,
        subject: service ? `${SERVICE_REQUEST_SUBJECT_PREFIX}${service.id}` : values.subject?.trim() || "",
        message: values.message,
      });
    },
    onSuccess: (_data, values) => {
      const isServiceRequest = Boolean(values.serviceId);
      setSubmitted(true);
      setSubmittedType(isServiceRequest ? "request" : "message");
      show(isServiceRequest ? t("home.request.success") : t("contact.success"), "success");
      trackEvent("contact_form_submit", {
        form_name: isServiceRequest ? "service_request" : "contact",
        service_selected: isServiceRequest,
        has_phone: Boolean(values.phone),
        language: i18n.language,
        page_path: window.location.pathname,
      });
      reset();
    },
    onError: (error: { message: string }) => show(error.message, "error"),
  });

  const email = settings?.email || officialContact.email;
  const phones = [settings?.phone || officialContact.phone];
  const socials: Array<{ label: string; href: string; network: SocialNetwork }> = [
    {
      label: officialContact.socials.facebook.label,
      href: settings?.facebook || officialContact.socials.facebook.href,
      network: "facebook",
    },
    {
      label: officialContact.socials.instagram.label,
      href: settings?.instagram || officialContact.socials.instagram.href,
      network: "instagram",
    },
    {
      label: officialContact.socials.linkedin.label,
      href: settings?.linkedin || officialContact.socials.linkedin.href,
      network: "linkedin",
    },
  ];

  return (
    <div>
      <HeroBanner
        page="CONTACT"
        image={placeholders.contactHero}
        title={t("contact.title")}
        subtitle={t("contact.subtitle")}
        imageClassName="object-[72%_center] rtl:object-[28%_center] sm:object-[68%_center] sm:rtl:object-[32%_center] lg:object-center"
      />

      <Section fullBleed className="relative overflow-hidden bg-surface">
        <div aria-hidden="true" className="pointer-events-none absolute -start-28 top-16 h-80 w-80 rounded-full bg-green-500/10 blur-3xl" />
        <div aria-hidden="true" className="pointer-events-none absolute -end-20 bottom-0 h-80 w-80 rounded-full bg-fawn-400/15 blur-3xl" />

        <FadeIn>
          <div className="premium-panel relative grid rounded-[2rem] bg-white shadow-premium lg:grid-cols-5">
            <aside className="relative overflow-hidden rounded-t-[2rem] bg-space-950 p-6 sm:p-9 lg:col-span-2 lg:rounded-s-[2rem] lg:rounded-e-none lg:p-10">
              <div aria-hidden="true" className="bg-grid-fawn absolute inset-0 opacity-30" />
              <div aria-hidden="true" className="absolute -end-24 -top-24 h-64 w-64 rounded-full bg-green-500/20 blur-3xl" />
              <div className="relative flex h-full flex-col">
                <span className="inline-flex w-fit items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-bold uppercase tracking-[0.16em] text-green-400">
                  <Sparkles size={14} />
                  {t("contact.info")}
                </span>
                <h2 className="mt-6 max-w-sm text-3xl font-extrabold leading-tight text-white sm:text-4xl">
                  {t("contact.subtitle")}
                </h2>
                <p className="mt-4 max-w-sm text-sm leading-7 text-white/60">{t("contact.workingHours")}</p>

                <div className="mt-8 space-y-3">
                  <a href={`https://${officialContact.website}`} target="_blank" rel="noreferrer" className="group flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 p-3.5 text-white transition-all hover:-translate-y-0.5 hover:border-green-400/35 hover:bg-white/10 motion-reduce:transform-none">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-green-400/15 text-green-400"><Globe2 size={19} /></span>
                    <span className="min-w-0 flex-1"><span className="block text-[11px] font-bold uppercase tracking-wider text-white/40">{t("contact.website")}</span><span className="mt-0.5 block truncate text-sm font-semibold">{officialContact.website}</span></span>
                    <ArrowUpRight size={16} className="text-white/30 transition-colors group-hover:text-green-400 rtl:-scale-x-100" />
                  </a>
                  <a href={`mailto:${email}`} className="group flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 p-3.5 text-white transition-all hover:-translate-y-0.5 hover:border-green-400/35 hover:bg-white/10 motion-reduce:transform-none">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-green-400/15 text-green-400"><Mail size={19} /></span>
                    <span className="min-w-0 flex-1"><span className="block text-[11px] font-bold uppercase tracking-wider text-white/40">{t("contact.email")}</span><span className="mt-0.5 block truncate text-sm font-semibold">{email}</span></span>
                    <ArrowUpRight size={16} className="text-white/30 transition-colors group-hover:text-green-400 rtl:-scale-x-100" />
                  </a>
                  {phones.map((phone) => (
                    <a key={phone} href={`tel:${phone.replace(/\s/g, "")}`} className="group flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 p-3.5 text-white transition-all hover:-translate-y-0.5 hover:border-green-400/35 hover:bg-white/10 motion-reduce:transform-none">
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-green-400/15 text-green-400"><Phone size={19} /></span>
                      <span className="min-w-0 flex-1"><span className="block text-[11px] font-bold uppercase tracking-wider text-white/40">{t("contact.phone")}</span><span dir="ltr" className="mt-0.5 block w-fit text-sm font-semibold">{phone}</span></span>
                      <ArrowUpRight size={16} className="text-white/30 transition-colors group-hover:text-green-400 rtl:-scale-x-100" />
                    </a>
                  ))}
                </div>

                <div className="mt-8 border-t border-white/10 pt-6 lg:mt-auto">
                  <p className="mb-3 text-xs font-bold uppercase tracking-[0.16em] text-white/40">{t("contact.followUs")}</p>
                  <div className="flex flex-wrap gap-2.5">
                    {socials.map(({ label, href, network }) => (
                      <a key={network} href={href} target="_blank" rel="noopener noreferrer" aria-label={`${label} — ${t("contact.opensNewTab")}`} className="group flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-green-400 transition-all hover:-translate-y-0.5 hover:border-green-400 hover:bg-green-400 hover:text-space-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-400 motion-reduce:transform-none">
                        <SocialIcon network={network} size={19} strokeWidth={2} />
                      </a>
                    ))}
                  </div>
                </div>
              </div>
            </aside>

            <div className="rounded-b-[2rem] p-6 sm:p-9 lg:col-span-3 lg:rounded-e-[2rem] lg:rounded-s-none lg:p-11">
              {submitted ? (
                <div className="flex min-h-[36rem] flex-col items-center justify-center gap-4 rounded-3xl border border-green-100 bg-green-50/80 px-6 py-16 text-center">
                  <span className="flex h-20 w-20 items-center justify-center rounded-full bg-white text-green-600 shadow-premium-sm"><CheckCircle2 size={42} /></span>
                  <h2 className="text-2xl font-extrabold text-on-surface">{t("contact.formTitle")}</h2>
                  <p className="max-w-sm text-on-surface-variant">{submittedType === "request" ? t("home.request.success") : t("contact.success")}</p>
                  <Button variant="outline" size="sm" onClick={() => setSubmitted(false)}>{t("common.back")}</Button>
                </div>
              ) : (
                <form onSubmit={handleSubmit((values) => mutation.mutate(values))} className="flex flex-col gap-6">
                  <div className="border-b border-space-800/8 pb-7">
                    <div className="flex items-start gap-4">
                      <span className="mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-green-50 text-green-600"><MessageSquareText size={20} /></span>
                      <div>
                        <p className="text-xs font-bold uppercase tracking-[0.16em] text-green-700">{t("contact.formTitle")}</p>
                        <EmphasisHeading className="mt-1 text-3xl sm:text-4xl" before={t("home.request.titleBefore")} emphasis={t("home.request.titleEmphasis")} after={t("home.request.titleAfter")} />
                      </div>
                    </div>
                    <p className="mt-4 max-w-2xl leading-7 text-on-surface-variant">{t("home.request.subtitle")}</p>
                  </div>

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <Input label={t("contact.name")} error={errors.name?.message} className="border-space-800/10 bg-surface/70 hover:border-space-800/20 focus:bg-white" {...register("name")} />
                    <Input label={t("contact.email")} type="email" error={errors.email?.message} className="border-space-800/10 bg-surface/70 hover:border-space-800/20 focus:bg-white" {...register("email")} />
                    <Input label={t("contact.phone")} dir="ltr" className="border-space-800/10 bg-surface/70 hover:border-space-800/20 focus:bg-white" {...register("phone")} />
                    <Controller name="serviceId" control={control} render={({ field }) => (
                      <ServicePicker services={services} value={field.value ?? ""} onChange={field.onChange} label={t("contact.service")} placeholder={t("contact.noService")} emptyOption={t("contact.noService")} error={errors.serviceId?.message} language={i18n.language} />
                    )} />
                  </div>
                  {!selectedServiceId && <Input label={t("contact.subject")} error={errors.subject?.message} className="border-space-800/10 bg-surface/70 hover:border-space-800/20 focus:bg-white" {...register("subject")} />}
                  <Textarea label={t("contact.message")} error={errors.message?.message} className="min-h-36 border-space-800/10 bg-surface/70 hover:border-space-800/20 focus:bg-white" {...register("message")} />
                  <div className="flex sm:justify-end">
                    <Button type="submit" size="lg" loading={mutation.isPending} className="w-full shadow-premium-sm sm:w-auto">
                      {selectedServiceId ? t("home.request.submit") : mutation.isPending ? t("common.submitting") : t("common.submit")}
                      <Send size={17} className="rtl:-scale-x-100" />
                    </Button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </FadeIn>
      </Section>
    </div>
  );
};
