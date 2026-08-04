import { useTranslation } from "react-i18next";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  ArrowUpRight,
  CheckCircle2,
  Mail,
  MapPin,
  Phone,
} from "lucide-react";
import { useState } from "react";
import { messagesApi } from "@/api/messages.api";
import { settingsApi } from "@/api/settings.api";
import { Section } from "@/components/ui/Section";
import { HeroBanner } from "@/components/shared/HeroBanner";
import { SocialIcon, type SocialNetwork } from "@/components/shared/SocialIcon";
import { FadeIn } from "@/components/animation/FadeIn";
import { Input, Textarea } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";
import { pick } from "@/utils/localized";
import { useToast } from "@/context/ToastContext";
import { useSeo } from "@/hooks/useSeo";
import { placeholders } from "@/utils/placeholders";
import { officialContact } from "@/content/officialContent";
import { trackAnalyticsEvent } from "@/analytics/ga";

const buildSchema = (t: (key: string) => string) =>
  z.object({
    name: z.string().min(1, t("common.requiredField")),
    email: z.string().min(1, t("common.requiredField")).email(t("common.invalidEmail")),
    phone: z.string().optional(),
    subject: z.string().min(1, t("common.requiredField")),
    message: z.string().min(1, t("common.requiredField")),
  });

type FormValues = z.infer<ReturnType<typeof buildSchema>>;

const AMMAN_MAP_SRC =
  "https://www.openstreetmap.org/export/embed.html?bbox=35.86%2C31.90%2C35.96%2C32.00&layer=mapnik&marker=31.9539%2C35.9106";

export const ContactPage = () => {
  const { t, i18n } = useTranslation();
  useSeo(t("contact.title"), t("contact.subtitle"));
  const { show } = useToast();
  const [submitted, setSubmitted] = useState(false);

  const { data: settings } = useQuery({ queryKey: ["settings"], queryFn: settingsApi.get });

  const schema = buildSchema(t);
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  const mutation = useMutation({
    mutationFn: (values: FormValues) => messagesApi.submit(values),
    onSuccess: (_data, values) => {
      setSubmitted(true);
      show(t("contact.success"), "success");
      trackAnalyticsEvent("contact_form_submit", {
        form_name: "contact",
        has_phone: Boolean(values.phone),
        language: i18n.language,
        page_path: window.location.pathname,
      });
      reset();
    },
    onError: (error: { message: string }) => show(error.message, "error"),
  });

  const email = settings?.email || "Khalil@kbs.jo";
  const phones = [officialContact.phone];
  const address = settings ? pick(settings.addressEn || "", settings.addressAr || "", i18n.language) : "";
  const socials: Array<{ label: string; href: string; network: SocialNetwork }> = [
    {
      label: "Facebook",
      href: settings?.facebook || officialContact.socials.facebook,
      network: "facebook",
    },
    {
      label: "Instagram",
      href: settings?.instagram || officialContact.socials.instagram,
      network: "instagram",
    },
    {
      label: "LinkedIn",
      href: settings?.linkedin || officialContact.socials.linkedin,
      network: "linkedin",
    },
  ];

  return (
    <div>
      <HeroBanner
        image={placeholders.contactHero}
        title={t("contact.title")}
        subtitle={t("contact.subtitle")}
        align="center"
      />

      <Section className="bg-surface grid grid-cols-1 gap-12 lg:grid-cols-5">
        <FadeIn className="lg:col-span-2">
          <h2 className="text-xl font-bold text-on-surface">{t("contact.info")}</h2>
          <ul className="mt-6 flex flex-col gap-5">
            <li className="group flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-green-50 text-green-600 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:scale-105 motion-reduce:transform-none">
                <MapPin size={18} />
              </span>
              <div>
                <p className="text-sm font-semibold text-on-surface">{t("contact.address")}</p>
                <p className="text-sm text-on-surface-variant">{address || officialContact.address}</p>
              </div>
            </li>
            <li className="group flex items-start gap-3">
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
            <li className="group flex items-start gap-3">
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
          <p className="mt-8 text-sm text-on-surface-variant/70">{t("contact.workingHours")}</p>

          <div className="relative mt-8 overflow-hidden rounded-[1.75rem] bg-space-900 p-5 shadow-premium-sm sm:p-6">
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
                    key={label}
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
        </FadeIn>

        <FadeIn delay={0.1} className="lg:col-span-3">
          <h2 className="text-xl font-bold text-on-surface">{t("contact.formTitle")}</h2>
          {submitted ? (
            <div className="premium-panel mt-6 flex flex-col items-center gap-4 rounded-3xl border border-green-100 bg-green-50 py-16 text-center">
              <CheckCircle2 size={44} className="text-green-600" />
              <p className="max-w-sm text-on-surface-variant">{t("contact.success")}</p>
              <Button variant="outline" size="sm" onClick={() => setSubmitted(false)}>
                {t("common.back")}
              </Button>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit((values) => mutation.mutate(values))}
              className="premium-panel mt-6 flex flex-col gap-5 rounded-3xl bg-surface-container-lowest p-6 sm:p-8"
            >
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
                <Input label={t("contact.subject")} error={errors.subject?.message} {...register("subject")} />
              </div>
              <Textarea label={t("contact.message")} error={errors.message?.message} {...register("message")} />
              <Button type="submit" loading={mutation.isPending} className="self-start">
                {mutation.isPending ? t("common.submitting") : t("common.submit")}
              </Button>
            </form>
          )}
        </FadeIn>
      </Section>

      <Section className="bg-surface-container-low">
        <FadeIn>
          <h2 className="mb-6 text-xl font-bold text-on-surface">{t("contact.mapTitle")}</h2>
          <div className="premium-panel overflow-hidden rounded-3xl">
            <iframe
              title={t("contact.mapTitle")}
              src={AMMAN_MAP_SRC}
              className="h-96 w-full grayscale-15"
              loading="lazy"
            />
          </div>
        </FadeIn>
      </Section>
    </div>
  );
};
