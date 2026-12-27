import { useMemo, useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { ArrowLeft, ArrowRight, CheckCircle2, ClipboardCheck, Send } from "lucide-react";
import { assessmentsApi, type AssessmentAnswerValue } from "@/api/assessments.api";
import type { AssessmentQuestion, AssessmentSectionSummary } from "@/types/models";
import { HeroBanner } from "@/components/shared/HeroBanner";
import { Section } from "@/components/ui/Section";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input, Textarea } from "@/components/ui/Field";
import { LoadingState, ErrorState, EmptyState } from "@/components/ui/States";
import { FadeIn } from "@/components/animation/FadeIn";
import { useSeo } from "@/hooks/useSeo";
import { pick } from "@/utils/localized";
import { placeholders } from "@/utils/placeholders";
import { trackEvent } from "@/analytics/umami";
import { PrivacyConsent, RequiredLegend } from "@/components/forms/FormParts";

type LeadDetails = { companyName: string; contactPersonName: string; email: string; phone: string };

const isAnswered = (question: AssessmentQuestion, value: AssessmentAnswerValue | undefined) => {
  if (value === undefined) return false;
  if (question.type === "MULTIPLE_CHOICE") return Array.isArray(value) && value.length > 0;
  if (question.type === "SHORT_TEXT" || question.type === "LONG_TEXT") return typeof value === "string" && value.trim().length > 0;
  return value !== "";
};

export const PriceAssessmentPage = () => {
  const { t, i18n } = useTranslation();
  useSeo(t("seo.assessment.title"), t("seo.assessment.description"));
  const rtl = i18n.language.startsWith("ar");
  const BackIcon = rtl ? ArrowRight : ArrowLeft;
  const NextIcon = rtl ? ArrowLeft : ArrowRight;
  const [selected, setSelected] = useState<AssessmentSectionSummary | null>(null);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, AssessmentAnswerValue>>({});
  const [lead, setLead] = useState<LeadDetails>({ companyName: "", contactPersonName: "", email: "", phone: "" });
  const [fieldError, setFieldError] = useState("");
  const [privacyConsent, setPrivacyConsent] = useState(false);
  const [privacyError, setPrivacyError] = useState("");
  const [submittedResult, setSubmittedResult] = useState<Awaited<ReturnType<typeof assessmentsApi.submit>> | null>(null);

  const sectionsQuery = useQuery({ queryKey: ["assessment-sections"], queryFn: assessmentsApi.listPublicSections });
  const sectionQuery = useQuery({
    queryKey: ["assessment-section", selected?.id],
    queryFn: () => assessmentsApi.getPublicSection(selected!.id),
    enabled: Boolean(selected),
  });

  const questions = useMemo(() => sectionQuery.data?.questions ?? [], [sectionQuery.data?.questions]);
  const onLeadStep = questionIndex >= questions.length;
  const totalSteps = questions.length + 1;
  const progress = totalSteps > 0 ? ((Math.min(questionIndex, questions.length) + 1) / totalSteps) * 100 : 0;
  const question = questions[questionIndex];

  const submissionAnswers = useMemo(() => questions
    .filter((item) => isAnswered(item, answers[item.id]))
    .map((item) => ({ questionId: item.id, value: answers[item.id] })), [answers, questions]);

  const mutation = useMutation({
    mutationFn: () => assessmentsApi.submit({
      sectionId: sectionQuery.data!.id,
      ...lead,
      phone: lead.phone || undefined,
      answers: submissionAnswers,
    }),
    onSuccess: (result) => {
      setSubmittedResult(result);
      trackEvent("business_assessment_submit", {
        section_id: sectionQuery.data?.id,
        classification_shown: Boolean(result.result),
        language: i18n.language,
      });
    },
    onError: (error: { message: string }) => setFieldError(error.message),
  });

  const chooseSection = (section: AssessmentSectionSummary) => {
    setSelected(section);
    setQuestionIndex(0);
    setAnswers({});
    setLead({ companyName: "", contactPersonName: "", email: "", phone: "" });
    setFieldError("");
    setPrivacyConsent(false);
    setPrivacyError("");
    setSubmittedResult(null);
    window.setTimeout(() => document.getElementById("assessment-workspace")?.scrollIntoView({ behavior: "smooth" }), 50);
  };

  const goNext = () => {
    if (question?.isRequired && !isAnswered(question, answers[question.id])) {
      setFieldError(t("assessment.requiredAnswer"));
      return;
    }
    setFieldError("");
    setQuestionIndex((current) => Math.min(current + 1, questions.length));
  };

  const submit = () => {
    if (!lead.companyName.trim() || !lead.contactPersonName.trim() || !lead.email.trim()) {
      setFieldError(t("assessment.leadRequired"));
      return;
    }
    if (!/^\S+@\S+\.\S+$/.test(lead.email)) {
      setFieldError(t("common.invalidEmail"));
      return;
    }
    if (!privacyConsent) {
      setPrivacyError(t("forms.privacyRequired"));
      setFieldError(t("forms.fixErrors"));
      return;
    }
    setPrivacyError("");
    setFieldError("");
    mutation.mutate();
  };

  const setAnswer = (value: AssessmentAnswerValue) => {
    if (!question) return;
    setAnswers((current) => ({ ...current, [question.id]: value }));
    setFieldError("");
  };

  const toggleMultiple = (optionId: number) => {
    if (!question) return;
    const current = Array.isArray(answers[question.id]) ? answers[question.id] as number[] : [];
    setAnswer(current.includes(optionId) ? current.filter((id) => id !== optionId) : [...current, optionId]);
  };

  return (
    <div>
      <HeroBanner
        page="ASSESSMENT"
        image={placeholders.servicesHero}
        title={t("assessment.title")}
        subtitle={t("assessment.subtitle")}
        imageClassName="object-[76%_center] rtl:object-[24%_center] sm:object-[72%_center] sm:rtl:object-[28%_center] lg:object-center"
      >
        <Button size="lg" onClick={() => document.getElementById("assessment-workspace")?.scrollIntoView({ behavior: "smooth" })}>
          {t("assessment.start")} <ClipboardCheck size={18} />
        </Button>
      </HeroBanner>

      <Section id="assessment-workspace" fullBleed className="bg-surface">
        {!selected && (
          <FadeIn>
            <div className="mx-auto max-w-3xl text-center">
              <span className="text-xs font-bold uppercase tracking-[0.18em] text-green-700">{t("assessment.eyebrow")}</span>
              <h2 className="mt-3 text-3xl font-extrabold text-space-950 sm:text-4xl">{t("assessment.chooseSection")}</h2>
              <p className="mt-4 leading-7 text-on-surface-variant">{t("assessment.chooseSectionHelp")}</p>
            </div>
          </FadeIn>
        )}

        {!selected && sectionsQuery.isPending && !sectionsQuery.isError && <LoadingState />}
        {!selected && sectionsQuery.isError && <ErrorState onRetry={() => sectionsQuery.refetch()} />}
        {!selected && sectionsQuery.data?.length === 0 && <EmptyState label={t("assessment.noSections")} />}
        {!selected && sectionsQuery.data && sectionsQuery.data.length > 0 && (
          <div className="mt-10 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {sectionsQuery.data.map((section, index) => (
              <FadeIn key={section.id} delay={index * 0.04}>
                <button onClick={() => chooseSection(section)} className="group h-full w-full text-start">
                  <Card className="h-full p-6 transition-all duration-300 group-hover:-translate-y-1 group-hover:border-green-500/25 group-hover:shadow-premium">
                    <div className="flex items-start justify-end">
                      <span className="rounded-full bg-space-800/6 px-3 py-1 text-xs font-semibold text-space-800/60">
                        {t("assessment.questionCount", { count: section._count?.questions ?? 0 })}
                      </span>
                    </div>
                    <h3 className="mt-6 text-xl font-extrabold text-space-950">{pick(section.titleEn, section.titleAr, i18n.language)}</h3>
                    <p className="mt-3 line-clamp-3 leading-7 text-on-surface-variant">{pick(section.descriptionEn ?? "", section.descriptionAr ?? "", i18n.language)}</p>
                    <span className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-green-700">{t("assessment.beginSection")} <NextIcon size={16} /></span>
                  </Card>
                </button>
              </FadeIn>
            ))}
          </div>
        )}

        {selected && sectionQuery.isLoading && <LoadingState />}
        {selected && sectionQuery.isError && <ErrorState onRetry={() => sectionQuery.refetch()} />}
        {selected && sectionQuery.data && !submittedResult && (
          <div className="mx-auto max-w-3xl">
            <button onClick={() => setSelected(null)} className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-space-800/60 hover:text-green-700">
              <BackIcon size={16} /> {t("assessment.allSections")}
            </button>
            <Card className="overflow-hidden">
              <div className="bg-space-950 px-6 py-6 text-white sm:px-9">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.16em] text-green-400">{t("assessment.progress", { current: Math.min(questionIndex + 1, totalSteps), total: totalSteps })}</p>
                  <h2 className="mt-2 text-2xl font-extrabold">{pick(sectionQuery.data.titleEn, sectionQuery.data.titleAr, i18n.language)}</h2>
                </div>
                <div className="mt-5 h-2 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-green-500 transition-all" style={{ width: `${progress}%` }} /></div>
              </div>

              <div className="p-6 sm:p-9">
                {!onLeadStep && question && (
                  <div>
                    <div className="flex items-start gap-3">
                      <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-green-50 text-xs font-extrabold text-green-700">{questionIndex + 1}</span>
                      <div>
                        <h3 className="text-xl font-extrabold leading-8 text-space-950">
                          {pick(question.textEn, question.textAr, i18n.language)} {question.isRequired && <span className="text-red-500">*</span>}
                        </h3>
                        {(question.helpTextEn || question.helpTextAr) && <p className="mt-2 text-sm text-on-surface-variant">{pick(question.helpTextEn ?? "", question.helpTextAr ?? "", i18n.language)}</p>}
                      </div>
                    </div>

                    <div className="mt-7">
                      {question.type === "SHORT_TEXT" && <Input value={(answers[question.id] as string) ?? ""} onChange={(e) => setAnswer(e.target.value)} />}
                      {question.type === "LONG_TEXT" && <Textarea value={(answers[question.id] as string) ?? ""} onChange={(e) => setAnswer(e.target.value)} />}
                      {question.type === "NUMBER" && <Input type="number" value={(answers[question.id] as number | undefined) ?? ""} onChange={(e) => e.target.value === "" ? setAnswers((current) => { const next = { ...current }; delete next[question.id]; return next; }) : setAnswer(Number(e.target.value))} />}
                      {(question.type === "YES_NO" || question.type === "SINGLE_CHOICE") && (
                        <div className="grid gap-3 sm:grid-cols-2">
                          {question.options.map((option) => {
                            const active = answers[question.id] === option.id;
                            return <button type="button" key={option.id} onClick={() => setAnswer(option.id)} className={`rounded-2xl border p-4 text-start text-sm font-semibold transition-colors ${active ? "border-green-500 bg-green-50 text-green-800" : "border-space-800/10 bg-white text-space-800 hover:border-green-500/30"}`}>{pick(option.textEn, option.textAr, i18n.language)}</button>;
                          })}
                        </div>
                      )}
                      {question.type === "MULTIPLE_CHOICE" && (
                        <div className="grid gap-3 sm:grid-cols-2">
                          {question.options.map((option) => {
                            const active = Array.isArray(answers[question.id]) && (answers[question.id] as number[]).includes(option.id);
                            return <button type="button" key={option.id} onClick={() => toggleMultiple(option.id)} className={`flex items-center gap-3 rounded-2xl border p-4 text-start text-sm font-semibold transition-colors ${active ? "border-green-500 bg-green-50 text-green-800" : "border-space-800/10 bg-white text-space-800 hover:border-green-500/30"}`}><span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded border ${active ? "border-green-600 bg-green-600 text-white" : "border-space-800/25"}`}>{active && <CheckCircle2 size={14} />}</span>{pick(option.textEn, option.textAr, i18n.language)}</button>;
                          })}
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {onLeadStep && (
                  <div>
                    <span className="text-xs font-bold uppercase tracking-[0.16em] text-green-700">{t("assessment.leadEyebrow")}</span>
                    <h3 className="mt-2 text-2xl font-extrabold text-space-950">{t("assessment.leadTitle")}</h3>
                    <p className="mt-3 leading-7 text-on-surface-variant">{t("assessment.leadHelp")}</p>
                    <RequiredLegend className="mt-3" />
                    <div className="mt-7 grid gap-5 sm:grid-cols-2">
                      <Input id="lead-company" required autoComplete="organization" label={t("assessment.companyName")} value={lead.companyName} onChange={(e) => setLead({ ...lead, companyName: e.target.value })} />
                      <Input id="lead-contact" required autoComplete="name" label={t("assessment.contactPerson")} value={lead.contactPersonName} onChange={(e) => setLead({ ...lead, contactPersonName: e.target.value })} />
                      <Input id="lead-email" required autoComplete="email" label={t("contact.email")} type="email" value={lead.email} onChange={(e) => setLead({ ...lead, email: e.target.value })} />
                      <Input id="lead-phone" type="tel" autoComplete="tel" label={t("contact.phone")} dir="ltr" value={lead.phone} onChange={(e) => setLead({ ...lead, phone: e.target.value })} />
                    </div>
                    <div className="mt-6">
                      <PrivacyConsent
                        id="lead-privacy"
                        checked={privacyConsent}
                        error={privacyError}
                        onChange={(event) => {
                          setPrivacyConsent(event.target.checked);
                          if (event.target.checked) setPrivacyError("");
                        }}
                      />
                    </div>
                  </div>
                )}

                {fieldError && <p role="alert" className="mt-5 rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">{fieldError}</p>}
                <div className="mt-8 flex flex-wrap justify-between gap-3 border-t border-space-800/8 pt-6">
                  <Button variant="ghost" disabled={questionIndex === 0} onClick={() => { setFieldError(""); setQuestionIndex((current) => Math.max(0, current - 1)); }}><BackIcon size={16} /> {t("common.back")}</Button>
                  {!onLeadStep ? <Button data-floating-avoid onClick={goNext}>{t("assessment.next")} <NextIcon size={16} /></Button> : <Button data-floating-avoid loading={mutation.isPending} onClick={submit}>{t("assessment.submit")} <Send size={16} /></Button>}
                </div>
              </div>
            </Card>
          </div>
        )}

        {submittedResult && (
          <FadeIn>
            <Card className="mx-auto max-w-2xl p-8 text-center sm:p-12">
              <span className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-green-50 text-green-600"><CheckCircle2 size={42} /></span>
              <h2 className="mt-6 text-3xl font-extrabold text-space-950">{t("assessment.successTitle")}</h2>
              <p className="mt-4 leading-7 text-on-surface-variant">{t("assessment.successBody")}</p>
              {submittedResult.result && (
                <div className="mt-7 rounded-2xl bg-space-950 p-6 text-white">
                  <p className="text-sm text-white/60">{t("assessment.yourResult")}</p>
                  <p className="mt-2 text-2xl font-extrabold text-fawn-400">{submittedResult.result.classification ? pick(submittedResult.result.classification.nameEn, submittedResult.result.classification.nameAr, i18n.language) : t("assessment.noClassification")}</p>
                  <p className="mt-2 text-sm text-white/70">{t("assessment.score", { score: submittedResult.result.totalScore })}</p>
                </div>
              )}
              <Button className="mt-8" variant="outline" onClick={() => { setSelected(null); setSubmittedResult(null); }}>{t("assessment.anotherAssessment")}</Button>
            </Card>
          </FadeIn>
        )}
      </Section>
    </div>
  );
};
