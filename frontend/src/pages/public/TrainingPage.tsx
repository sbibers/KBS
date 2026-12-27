import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ArrowRight, BookOpen, CheckCircle2, FileText, GraduationCap, Lock, Send, Sparkles, UserRound } from "lucide-react";
import { settingsApi } from "@/api/settings.api";
import { trainingApi, MAX_CV_SIZE_BYTES } from "@/api/training.api";
import { HeroBanner } from "@/components/shared/HeroBanner";
import { Section } from "@/components/ui/Section";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { FadeIn, StaggerChild, StaggerGroup } from "@/components/animation/FadeIn";
import { Button } from "@/components/ui/Button";
import { FieldWrapper, Input, Textarea } from "@/components/ui/Field";
import { FormAlert, PrivacyConsent, RequiredLegend, privacyConsentSchema } from "@/components/forms/FormParts";
import { SocialIcon, type SocialNetwork } from "@/components/shared/SocialIcon";
import { LoadingState } from "@/components/ui/States";
import { useToast } from "@/context/ToastContext";
import { useSeo } from "@/hooks/useSeo";
import { officialContact } from "@/content/officialContent";
import { trackEvent } from "@/analytics/umami";
import { cn } from "@/utils/cn";

type Item = { title: string; description: string };

const isPdf = (file: File) => file.type === "application/pdf" || /\.pdf$/i.test(file.name);

const buildSchema = (t: (key: string) => string) =>
  z.object({
    fullName: z.string().trim().min(1, t("common.requiredField")).max(150),
    phone: z
      .string()
      .trim()
      .min(1, t("common.requiredField"))
      .regex(/^\+?[0-9][0-9\s()-]{5,}$/, t("common.invalidPhone")),
    email: z.string().trim().min(1, t("common.requiredField")).email(t("common.invalidEmail")),
    universityMajor: z.string().trim().min(1, t("common.requiredField")).max(255),
    studyYear: z.string().trim().min(1, t("common.requiredField")).max(50),
    cv: z
      .custom<FileList | undefined>()
      .refine((files) => Boolean(files && files.length > 0), t("training.form.cvRequired"))
      .refine((files) => !files?.[0] || isPdf(files[0]), t("training.form.cvInvalidType"))
      .refine((files) => !files?.[0] || files[0].size <= MAX_CV_SIZE_BYTES, t("training.form.cvTooLarge")),
    motivation: z.string().max(2000).optional(),
    privacyConsent: privacyConsentSchema(t),
  });

type FormValues = z.infer<ReturnType<typeof buildSchema>>;

const scrollToForm = () => document.getElementById("training-form")?.scrollIntoView({ behavior: "smooth", block: "start" });

const TrainingForm = () => {
  const { t, i18n } = useTranslation();
  const { show } = useToast();
  const [submitted, setSubmitted] = useState(false);
  const schema = buildSchema(t);
  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors, submitCount },
  } = useForm<FormValues>({ resolver: zodResolver(schema), defaultValues: { privacyConsent: false } });
  const hasErrors = Object.keys(errors).length > 0;
  const selectedFile = watch("cv")?.[0];

  const mutation = useMutation({
    mutationFn: (values: FormValues) =>
      trainingApi.submit({
        fullName: values.fullName,
        phone: values.phone,
        email: values.email,
        universityMajor: values.universityMajor,
        studyYear: values.studyYear,
        motivation: values.motivation?.trim() || undefined,
        cv: values.cv![0],
      }),
    onSuccess: () => {
      setSubmitted(true);
      show(t("training.form.success"), "success");
      trackEvent("training_application_submit", { language: i18n.language, page_path: window.location.pathname });
      reset();
    },
    onError: (error: { message: string }) => show(error.message || t("forms.submitFailed"), "error"),
  });

  if (submitted) {
    return (
      <div role="status" className="flex min-h-96 flex-col items-center justify-center gap-4 rounded-3xl border border-green-100 bg-green-50/80 p-8 text-center">
        <span className="flex h-20 w-20 items-center justify-center rounded-full bg-white text-green-600 shadow-premium-sm">
          <CheckCircle2 size={42} aria-hidden="true" />
        </span>
        <h3 className="text-xl font-bold text-on-surface">{t("training.form.successTitle")}</h3>
        <p className="max-w-md text-on-surface-variant">{t("training.form.success")}</p>
      </div>
    );
  }

  return (
    <form noValidate onSubmit={handleSubmit((values) => mutation.mutate(values))} className="grid grid-cols-1 gap-5 sm:grid-cols-2">
      <RequiredLegend className="sm:col-span-2" />
      <Input id="training-name" required autoComplete="name" label={t("training.form.fullName")} error={errors.fullName?.message} {...register("fullName")} />
      <Input id="training-phone" required type="tel" autoComplete="tel" dir="ltr" label={t("training.form.phone")} error={errors.phone?.message} {...register("phone")} />
      <Input id="training-email" required type="email" autoComplete="email" label={t("training.form.email")} error={errors.email?.message} {...register("email")} />
      <Input id="training-university" required label={t("training.form.universityMajor")} error={errors.universityMajor?.message} {...register("universityMajor")} />
      <Input id="training-year" required label={t("training.form.studyYear")} error={errors.studyYear?.message} {...register("studyYear")} />

      <FieldWrapper label={t("training.form.cv")} htmlFor="training-cv" required error={errors.cv?.message} hint={t("training.form.cvHint")}>
        <label
          htmlFor="training-cv"
          className={cn(
            "flex cursor-pointer items-center gap-3 rounded-xl border border-dashed bg-white px-4 py-2.5 text-sm transition-colors hover:border-green-500/60 focus-within:ring-2 focus-within:ring-green-500/30",
            errors.cv ? "border-red-400" : "border-space-800/20"
          )}
        >
          <FileText size={18} className="shrink-0 text-green-600" aria-hidden="true" />
          <span className="font-semibold text-green-700">{t("training.form.cvChoose")}</span>
          <span className="min-w-0 truncate text-space-800/60">{selectedFile?.name ?? t("training.form.cvNone")}</span>
          <input
            id="training-cv"
            type="file"
            accept="application/pdf,.pdf"
            className="sr-only"
            aria-invalid={!!errors.cv}
            aria-required="true"
            aria-describedby={errors.cv ? "training-cv-error" : "training-cv-hint"}
            {...register("cv")}
          />
        </label>
      </FieldWrapper>

      <div className="sm:col-span-2">
        <Textarea id="training-motivation" label={t("training.form.motivation")} rows={4} error={errors.motivation?.message} {...register("motivation")} />
      </div>
      <div className="sm:col-span-2">
        <PrivacyConsent id="training-privacy" error={errors.privacyConsent?.message} {...register("privacyConsent")} />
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
        <Button data-floating-avoid type="submit" size="lg" loading={mutation.isPending} className="w-full shadow-premium-sm sm:w-auto">
          {t("training.form.submit")}
          <Send size={17} className="rtl:-scale-x-100" aria-hidden="true" />
        </Button>
      </div>
    </form>
  );
};

const ClosedNotice = () => {
  const { t } = useTranslation();
  const { data: settings } = useQuery({ queryKey: ["settings"], queryFn: settingsApi.get });
  const socials: Array<{ network: SocialNetwork; href: string; label: string }> = [
    { network: "linkedin", href: settings?.linkedin || officialContact.socials.linkedin.href, label: officialContact.socials.linkedin.label },
    { network: "facebook", href: settings?.facebook || officialContact.socials.facebook.href, label: officialContact.socials.facebook.label },
    { network: "instagram", href: settings?.instagram || officialContact.socials.instagram.href, label: officialContact.socials.instagram.label },
  ];

  return (
    <div role="status" className="flex flex-col items-center gap-4 rounded-3xl border border-space-800/10 bg-surface/70 px-6 py-14 text-center">
      <span className="flex h-16 w-16 items-center justify-center rounded-full bg-fawn-50 text-fawn-700">
        <Lock size={28} aria-hidden="true" />
      </span>
      <h3 className="text-xl font-extrabold text-on-surface">{t("training.form.closedTitle")}</h3>
      <p className="max-w-md text-on-surface-variant">{t("training.form.closed")}</p>
      <div className="mt-2 flex gap-2.5">
        {socials.map(({ network, href, label }) => (
          <a
            key={network}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${label} — ${t("contact.opensNewTab")}`}
            className="flex h-11 w-11 items-center justify-center rounded-xl border border-space-800/10 bg-white text-green-700 transition-colors hover:border-green-500 hover:bg-green-500 hover:text-white"
          >
            <SocialIcon network={network} size={19} />
          </a>
        ))}
      </div>
    </div>
  );
};

const NumberedList = ({ items, light = false }: { items: Item[]; light?: boolean }) => (
  <StaggerGroup className={cn("border-t", light ? "border-white/15" : "border-space-800/10")}>
    {items.map((item, index) => (
      <StaggerChild key={item.title}>
        <article
          className={cn(
            "grid grid-cols-[3rem_minmax(0,1fr)] gap-4 border-b py-6 sm:grid-cols-[4rem_minmax(0,1fr)] sm:gap-6",
            light ? "border-white/15" : "border-space-800/10"
          )}
        >
          <span className={cn("pt-0.5 text-sm font-bold tracking-[0.16em]", light ? "text-green-400" : "text-green-700")}>
            {String(index + 1).padStart(2, "0")}
          </span>
          <div>
            <h3 className={cn("text-lg font-bold sm:text-xl", light ? "text-white" : "text-on-surface")}>{item.title}</h3>
            <p className={cn("mt-2 max-w-xl leading-7", light ? "text-white/65" : "text-on-surface-variant")}>{item.description}</p>
          </div>
        </article>
      </StaggerChild>
    ))}
  </StaggerGroup>
);

export const TrainingPage = () => {
  const { t } = useTranslation();
  useSeo(t("seo.training.title"), t("seo.training.description"));
  const { data: settings, isPending } = useQuery({ queryKey: ["settings"], queryFn: settingsApi.get });
  // Missing settings mean the default state (open).
  const isOpen = settings?.trainingApplicationsOpen ?? true;

  const audience = t("training.audience.items", { returnObjects: true }) as Item[];
  const learn = t("training.learn.items", { returnObjects: true }) as Item[];
  const join = t("training.join.items", { returnObjects: true }) as Item[];
  const audienceIcons = [GraduationCap, Sparkles, UserRound];

  return (
    <div>
      <HeroBanner
        page="TRAINING"
        image="/assets/images/training-hero.webp"
        title={t("training.title")}
        subtitle={t("training.subtitle")}
        imageClassName="object-center"
      >
        <Button size="lg" onClick={scrollToForm}>
          {t("training.apply")}
          <ArrowRight size={18} className="rtl:rotate-180" aria-hidden="true" />
        </Button>
      </HeroBanner>

      <Section fullBleed className="bg-surface">
        <FadeIn className="mx-auto max-w-2xl text-center">
          <h2 className="text-balance text-3xl font-extrabold text-on-surface sm:text-4xl">{t("training.audience.title")}</h2>
        </FadeIn>
        <StaggerGroup className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3">
          {audience.map((item, index) => {
            const Icon = audienceIcons[index] ?? GraduationCap;
            return (
              <StaggerChild key={item.title} className="h-full">
                <article className="editorial-card relative h-full overflow-hidden rounded-2xl p-7">
                  <span aria-hidden="true" className="absolute start-0 top-0 h-1 w-16 bg-green-500" />
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-green-50 text-green-600">
                    <Icon size={22} aria-hidden="true" />
                  </span>
                  <h3 className="mt-5 text-lg font-bold text-on-surface">{item.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-on-surface-variant">{item.description}</p>
                </article>
              </StaggerChild>
            );
          })}
        </StaggerGroup>
      </Section>

      <Section fullBleed className="bg-space-950">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-20">
          <FadeIn className="relative lg:sticky lg:top-28 lg:self-start">
            <SectionLabel light>{t("nav.training")}</SectionLabel>
            <h2 className="mt-5 max-w-xl text-balance text-3xl font-extrabold leading-tight text-white sm:text-5xl">
              {t("training.learn.title")}
            </h2>
            <span className="mt-8 flex h-14 w-14 items-center justify-center rounded-2xl bg-green-400/10 text-green-400">
              <BookOpen size={26} aria-hidden="true" />
            </span>
          </FadeIn>
          <NumberedList items={learn} light />
        </div>
      </Section>

      <Section fullBleed className="bg-surface-container-low">
        <FadeIn className="mx-auto max-w-2xl text-center">
          <h2 className="text-balance text-3xl font-extrabold text-on-surface sm:text-4xl">{t("training.join.title")}</h2>
        </FadeIn>
        <StaggerGroup className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {join.map((item, index) => (
            <StaggerChild key={item.title} className="h-full">
              <article className="editorial-card h-full rounded-2xl p-6">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-space-950 text-sm font-extrabold text-green-400">
                  {index + 1}
                </span>
                <h3 className="mt-5 text-lg font-bold text-on-surface">{item.title}</h3>
                <p className="mt-2 text-sm leading-6 text-on-surface-variant">{item.description}</p>
              </article>
            </StaggerChild>
          ))}
        </StaggerGroup>
      </Section>

      <Section fullBleed id="training-form" className="scroll-mt-24 bg-surface">
        <FadeIn>
          <div className="premium-panel mx-auto max-w-4xl rounded-[2rem] bg-white p-6 shadow-premium sm:p-10">
            <div className="mb-8 flex items-start gap-4 border-b border-space-800/8 pb-6">
              <span className="mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-green-50 text-green-600">
                <GraduationCap size={20} aria-hidden="true" />
              </span>
              <h2 className="text-2xl font-extrabold text-on-surface sm:text-3xl">{t("training.form.title")}</h2>
            </div>
            {isPending ? <LoadingState /> : isOpen ? <TrainingForm /> : <ClosedNotice />}
          </div>
        </FadeIn>
      </Section>
    </div>
  );
};
