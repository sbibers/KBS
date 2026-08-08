import { useTranslation } from "react-i18next";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  ArrowUpRight,
  CheckCircle2,
  Globe2,
  Mail,
  Phone,
  Send,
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
import { Input, Select, Textarea } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/context/ToastContext";
import { useSeo } from "@/hooks/useSeo";
import { placeholders } from "@/utils/placeholders";
import { officialContact, officialServices } from "@/content/officialContent";
import { trackEvent } from "@/analytics/umami";
import { pick } from "@/utils/localized";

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
      />

      <Section
        fullBleed
        className="bg-surface"
        contentClassName="grid grid-cols-1 gap-12 lg:grid-cols-5"
      >
        <FadeIn className="h-full lg:col-span-2">
          <div className="editorial-card h-full rounded-2xl p-6 sm:p-8">
            <div className="flex items-center gap-3">
              <span className="h-px w-8 bg-green-600" />
              <h2 className="text-xl font-bold text-on-surface">{t("contact.info")}</h2>
            </div>
            <ul className="mt-7 flex flex-col divide-y divide-space-800/10">
              <li className="group flex items-start gap-3 pb-5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-green-50 text-green-600 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:scale-105 motion-reduce:transform-none">
                  <Globe2 size={18} />
                </span>
                <div>
                  <p className="text-sm font-semibold text-on-surface">{t("contact.website")}</p>
                  <a href={`https://${officialContact.website}`} target="_blank" rel="noreferrer" className="text-sm text-on-surface-variant transition-colors hover:text-green-600">
                    {officialContact.website}
                  </a>
                </div>
              </li>
              <li className="group flex items-start gap-3 py-5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-green-50 text-green-600 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:scale-105 motion-reduce:transform-none">
                  <Mail size={18} />
                </span>
                <div>
                  <p className="text-sm font-semibold text-on-surface">{t("contact.email")}</p>
                  <a
                    href={`mailto:${email}`}
                    className="rounded-sm text-sm text-on-surface-variant transition-colors duration-300 hover:text-green-600"
                  >
                    {email}
                  </a>
                </div>
              </li>
              <li className="group flex items-start gap-3 pt-5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-green-50 text-green-600 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:scale-105 motion-reduce:transform-none">
                  <Phone size={18} />
                </span>
                <div>
                  <p className="text-sm font-semibold text-on-surface">{t("contact.phone")}</p>
                  {phones.map((phone) => (
                    <a
                      key={phone}
                      href={`tel:${phone.replace(/\s/g, "")}`}
                      dir="ltr"
                      className="block rounded-sm text-sm text-on-surface-variant transition-colors duration-300 hover:text-green-600"
                    >
                      {phone}
                    </a>
                  ))}
                </div>
              </li>
            </ul>
            <p className="mt-7 border-s-2 border-green-500 ps-3 text-sm text-on-surface-variant/70">{t("contact.workingHours")}</p>

            <div className="relative mt-8 overflow-hidden rounded-2xl bg-space-900 p-5 shadow-premium-sm sm:p-6">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -end-16 -top-16 h-40 w-40 rounded-full bg-green-500/15 blur-3xl"
              />
              <div className="relative">
                <h3 className="text-lg font-extrabold text-white">{t("contact.followUs")}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-white/60">
                  {t("contact.followDescription")}
                </p>
                <div className="mt-5 grid grid-cols-1 gap-2.5">
                  {socials.map(({ label, href, network }) => (
                    <a
                      key={network}
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${label} — ${t("contact.opensNewTab")}`}
                      className="group flex min-w-0 items-center gap-2.5 rounded-2xl border border-white/10 bg-white/5 p-2.5 text-white transition-[border-color,background-color,transform] duration-300 hover:-translate-y-0.5 hover:border-green-400/40 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-400 motion-reduce:transform-none"
                    >
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-green-400/15 text-green-400 transition-[background-color,color] duration-300 group-hover:bg-green-400 group-hover:text-space-950">
                        <SocialIcon network={network} size={19} strokeWidth={2} />
                      </span>
                      <span className="min-w-0 flex-1 truncate text-sm font-bold">{label}</span>
                      <ArrowUpRight
                        size={15}
                        aria-hidden="true"
                        className="shrink-0 text-white/35 transition-[color,transform] duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-green-400 motion-reduce:transform-none rtl:group-hover:-translate-x-0.5"
                      />
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </FadeIn>

        <FadeIn delay={0.1} className="h-full lg:col-span-3">
          <div className="editorial-card h-full overflow-hidden rounded-2xl">
            <div className="bg-space-900 px-6 py-5 sm:px-8">
              <div className="flex items-center gap-3">
                <span className="h-px w-8 bg-green-400" />
                <h2 className="text-xl font-bold text-white">{t("contact.formTitle")}</h2>
              </div>
            </div>
            {submitted ? (
              <div className="flex min-h-96 flex-col items-center justify-center gap-4 bg-green-50 px-6 py-16 text-center">
                <CheckCircle2 size={44} className="text-green-600" />
                <p className="max-w-sm text-on-surface-variant">
                  {submittedType === "request" ? t("home.request.success") : t("contact.success")}
                </p>
                <Button variant="outline" size="sm" onClick={() => setSubmitted(false)}>
                  {t("common.back")}
                </Button>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit((values) => mutation.mutate(values))}
                className="flex flex-col gap-5 p-6 sm:p-8"
              >
                <div>
                  <EmphasisHeading
                    className="text-3xl sm:text-4xl"
                    before={t("home.request.titleBefore")}
                    emphasis={t("home.request.titleEmphasis")}
                    after={t("home.request.titleAfter")}
                  />
                  <p className="mt-4 leading-relaxed text-on-surface-variant">{t("home.request.subtitle")}</p>
                </div>
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <Input label={t("contact.name")} error={errors.name?.message} {...register("name")} />
                  <Input
                    label={t("contact.email")}
                    type="email"
                    error={errors.email?.message}
                    {...register("email")}
                  />
                </div>
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <Input label={t("contact.phone")} dir="ltr" {...register("phone")} />
                  <Select label={t("contact.service")} error={errors.serviceId?.message} {...register("serviceId")}>
                    <option value="">{t("contact.noService")}</option>
                    {services.map((service) => (
                      <option key={service.id} value={service.id}>
                        {pick(service.titleEn, service.titleAr, i18n.language)}
                      </option>
                    ))}
                  </Select>
                </div>
                {!selectedServiceId && (
                  <Input label={t("contact.subject")} error={errors.subject?.message} {...register("subject")} />
                )}
                <Textarea label={t("contact.message")} error={errors.message?.message} {...register("message")} />
                <Button type="submit" loading={mutation.isPending} className="self-start">
                  {selectedServiceId ? t("home.request.submit") : mutation.isPending ? t("common.submitting") : t("common.submit")}
                  {selectedServiceId && <Send size={17} className="rtl:-scale-x-100" />}
                </Button>
              </form>
            )}
          </div>
        </FadeIn>
      </Section>
    </div>
  );
};
