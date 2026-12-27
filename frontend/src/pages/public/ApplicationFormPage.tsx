import { useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ArrowLeft, ArrowRight, CheckCircle2, Send } from "lucide-react";
import { jobsApi } from "@/api/jobs.api";
import { applicationsApi } from "@/api/applications.api";
import { Section } from "@/components/ui/Section";
import { FadeIn } from "@/components/animation/FadeIn";
import { LoadingState } from "@/components/ui/States";
import { Input, Textarea } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";
import { FormAlert, PrivacyConsent, RequiredLegend, privacyConsentSchema } from "@/components/forms/FormParts";
import { LocalizedLink } from "@/components/routing/LocalizedLink";
import { NotFoundContent } from "@/pages/NotFoundPage";
import { pick } from "@/utils/localized";
import { useToast } from "@/context/ToastContext";
import { useSeo } from "@/hooks/useSeo";
import { useState } from "react";
import { trackEvent } from "@/analytics/umami";

const buildSchema = (t: (key: string) => string) =>
  z.object({
    fullName: z.string().trim().min(1, t("common.requiredField")),
    email: z.string().min(1, t("common.requiredField")).email(t("common.invalidEmail")),
    phone: z.string().trim().min(1, t("common.requiredField")),
    cvUrl: z
      .string()
      .min(1, t("common.requiredField"))
      .url(t("common.invalidUrl")),
    message: z.string().optional(),
    privacyConsent: privacyConsentSchema(t),
  });

type FormValues = z.infer<ReturnType<typeof buildSchema>>;

export const ApplicationFormPage = () => {
  const { id } = useParams();
  const jobId = Number(id);
  const validJobId = Number.isInteger(jobId) && jobId > 0;
  const { t, i18n } = useTranslation();
  const { show } = useToast();
  const isRtl = i18n.language.startsWith("ar");
  const BackIcon = isRtl ? ArrowRight : ArrowLeft;
  const [submitted, setSubmitted] = useState(false);

  const { data: job, isPending, isError } = useQuery({
    queryKey: ["job", jobId],
    queryFn: () => jobsApi.get(jobId),
    retry: false,
    enabled: validJobId,
  });

  const schema = buildSchema(t);
  const {
    register,
    handleSubmit,
    formState: { errors, submitCount },
    reset,
  } = useForm<FormValues>({ resolver: zodResolver(schema), defaultValues: { privacyConsent: false } });
  const hasErrors = Object.keys(errors).length > 0;

  const mutation = useMutation({
    mutationFn: ({ privacyConsent: _consent, ...values }: FormValues) => applicationsApi.submit({ ...values, jobId }),
    onSuccess: (_data, values) => {
      setSubmitted(true);
      show(t("application.success"), "success");
      trackEvent("job_application_submit", {
        job_id: jobId,
        job_title: job?.titleEn,
        has_message: Boolean(values.message),
        language: i18n.language,
        page_path: window.location.pathname,
      });
      reset();
    },
    onError: (error: { message: string }) => {
      show(error.message || t("forms.submitFailed"), "error");
    },
  });

  const title = job ? pick(job.titleEn, job.titleAr, i18n.language) : "";
  useSeo(title ? t("application.title", { job: title }) : t("careers.title"), t("seo.careers.description"), { noindex: true });

  if (!validJobId || isError || (!isPending && !job)) return <NotFoundContent />;
  if (isPending) return <div className="bg-space-950 pt-32 sm:pt-40"><LoadingState /></div>;

  return (
    <div>
      <div className="bg-space-950 pb-12 pt-32 sm:pt-40">
        <div className="mx-auto w-full max-w-2xl px-5 sm:px-8">
          <LocalizedLink
            to="/careers"
            className="inline-flex items-center gap-2 text-sm font-medium text-white/75 transition-colors hover:text-green-300"
          >
            <BackIcon size={16} aria-hidden="true" />
            {t("common.back")}
          </LocalizedLink>
          <h1 className="mt-6 text-3xl font-extrabold text-white sm:text-4xl">{t("application.title", { job: title })}</h1>
        </div>
      </div>

      <Section fullBleed className="bg-surface pt-10 sm:pt-12" contentClassName="max-w-2xl">
        <FadeIn>
          {submitted ? (
            <div role="status" className="editorial-card flex flex-col items-center gap-4 rounded-2xl border-green-100 bg-green-50 py-16 text-center">
              <CheckCircle2 size={44} className="text-green-600" aria-hidden="true" />
              <p className="max-w-sm text-on-surface-variant">{t("application.success")}</p>
              <LocalizedLink to="/careers">
                <Button variant="outline" size="sm" tabIndex={-1}>
                  {t("common.back")}
                </Button>
              </LocalizedLink>
            </div>
          ) : (
            <form
              noValidate
              onSubmit={handleSubmit((values) => mutation.mutate(values))}
              className="editorial-card flex flex-col gap-5 rounded-2xl p-6 sm:p-8"
            >
              <RequiredLegend />
              <Input id="application-name" required autoComplete="name" label={t("application.fullName")} error={errors.fullName?.message} {...register("fullName")} />
              <Input
                id="application-email"
                required
                autoComplete="email"
                label={t("application.email")}
                type="email"
                error={errors.email?.message}
                {...register("email")}
              />
              <Input id="application-phone" required type="tel" autoComplete="tel" label={t("application.phone")} error={errors.phone?.message} {...register("phone")} dir="ltr" />
              <Input
                id="application-cv"
                required
                label={t("application.cvUrl")}
                hint={t("application.cvUrlHelp")}
                error={errors.cvUrl?.message}
                placeholder="https://…"
                dir="ltr"
                {...register("cvUrl")}
              />
              <Textarea id="application-message" label={t("application.message")} {...register("message")} />
              <PrivacyConsent id="application-privacy" error={errors.privacyConsent?.message} {...register("privacyConsent")} />
              {submitCount > 0 && hasErrors && <FormAlert tone="error">{t("forms.fixErrors")}</FormAlert>}
              {mutation.isError && <FormAlert tone="error">{mutation.error.message || t("forms.submitFailed")}</FormAlert>}

              <Button data-floating-avoid type="submit" loading={mutation.isPending} className="mt-2 self-start">
                {mutation.isPending ? t("common.submitting") : t("common.submit")}
                <Send size={16} className="rtl:-scale-x-100" aria-hidden="true" />
              </Button>
            </form>
          )}
        </FadeIn>
      </Section>
    </div>
  );
};
