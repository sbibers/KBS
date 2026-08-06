import { useParams, Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ArrowLeft, ArrowRight, CheckCircle2 } from "lucide-react";
import { jobsApi } from "@/api/jobs.api";
import { applicationsApi } from "@/api/applications.api";
import { Section } from "@/components/ui/Section";
import { FadeIn } from "@/components/animation/FadeIn";
import { LoadingState } from "@/components/ui/States";
import { Input, Textarea } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";
import { pick } from "@/utils/localized";
import { useToast } from "@/context/ToastContext";
import { useSeo } from "@/hooks/useSeo";
import { useState } from "react";
import { trackEvent } from "@/analytics/umami";

const buildSchema = (t: (key: string) => string) =>
  z.object({
    fullName: z.string().min(1, t("common.requiredField")),
    email: z.string().min(1, t("common.requiredField")).email(t("common.invalidEmail")),
    phone: z.string().min(1, t("common.requiredField")),
    cvUrl: z
      .string()
      .min(1, t("common.requiredField"))
      .url(t("common.invalidUrl")),
    message: z.string().optional(),
  });

type FormValues = z.infer<ReturnType<typeof buildSchema>>;

export const ApplicationFormPage = () => {
  const { id } = useParams();
  const jobId = Number(id);
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const { show } = useToast();
  const isRtl = i18n.language.startsWith("ar");
  const BackIcon = isRtl ? ArrowRight : ArrowLeft;
  const [submitted, setSubmitted] = useState(false);

  const { data: job, isLoading } = useQuery({
    queryKey: ["job", jobId],
    queryFn: () => jobsApi.get(jobId),
    retry: false,
  });

  const schema = buildSchema(t);
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  const mutation = useMutation({
    mutationFn: (values: FormValues) => applicationsApi.submit({ ...values, jobId }),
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
      show(error.message, "error");
    },
  });

  const title = job ? pick(job.titleEn, job.titleAr, i18n.language) : "";
  useSeo(title ? t("application.title", { job: title }) : t("careers.title"));

  if (isLoading) return <div className="pt-32 sm:pt-40"><LoadingState /></div>;

  if (!job) {
    return (
      <Section fullBleed className="bg-surface pt-32 text-center sm:pt-40" contentClassName="max-w-2xl">
        <p className="text-on-surface-variant">{t("careers.title")}</p>
        <Link to="/careers" className="mt-4 inline-block text-green-600 transition-colors hover:text-green-700 hover:underline">
          {t("common.back")}
        </Link>
      </Section>
    );
  }

  return (
    <Section fullBleed className="bg-surface pt-32 sm:pt-40" contentClassName="max-w-2xl">
      <FadeIn>
        <Link
          to="/careers"
          className="inline-flex items-center gap-2 text-sm font-medium text-on-surface-variant transition-colors hover:text-green-600"
        >
          <BackIcon size={16} />
          {t("common.back")}
        </Link>

        <h1 className="mt-6 text-3xl font-extrabold text-on-surface">{t("application.title", { job: title })}</h1>

        {submitted ? (
          <div className="editorial-card mt-10 flex flex-col items-center gap-4 rounded-2xl border-green-100 bg-green-50 py-16 text-center">
            <CheckCircle2 size={44} className="text-green-600" />
            <p className="max-w-sm text-on-surface-variant">{t("application.success")}</p>
            <Button variant="outline" size="sm" onClick={() => navigate("/careers")}>
              {t("common.back")}
            </Button>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit((values) => mutation.mutate(values))}
            className="editorial-card mt-8 flex flex-col gap-5 rounded-2xl p-6 sm:p-8"
          >
            <Input label={t("application.fullName")} error={errors.fullName?.message} {...register("fullName")} />
            <Input
              label={t("application.email")}
              type="email"
              error={errors.email?.message}
              {...register("email")}
            />
            <Input label={t("application.phone")} error={errors.phone?.message} {...register("phone")} dir="ltr" />
            <Input
              label={t("application.cvUrl")}
              hint={t("application.cvUrlHelp")}
              error={errors.cvUrl?.message}
              placeholder="https://…"
              dir="ltr"
              {...register("cvUrl")}
            />
            <Textarea label={t("application.message")} {...register("message")} />

            <Button type="submit" loading={mutation.isPending} className="mt-2 self-start">
              {mutation.isPending ? t("common.submitting") : t("common.submit")}
            </Button>
          </form>
        )}
      </FadeIn>
    </Section>
  );
};
