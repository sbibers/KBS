import { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { Eye, FileCheck2, Plus } from "lucide-react";
import {
  assessmentsApi,
  type AssessmentClassificationPayload,
  type AssessmentOptionPayload,
  type AssessmentQuestionPayload,
  type AssessmentSectionPayload,
  type AssessmentSubmissionFilters,
} from "@/api/assessments.api";
import type {
  AssessmentClassification,
  AssessmentQuestion,
  AssessmentQuestionType,
  AssessmentSection,
  AssessmentSubmission,
  AssessmentSubmissionStatus,
} from "@/types/models";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { Card, Badge } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Checkbox, Input, Select, Textarea } from "@/components/ui/Field";
import { Modal } from "@/components/ui/Modal";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { LoadingState, ErrorState, EmptyState } from "@/components/ui/States";
import { DataTable, type Column } from "@/components/admin/DataTable";
import { useToast } from "@/context/ToastContext";
import { useSeo } from "@/hooks/useSeo";
import { pick, formatDate } from "@/utils/localized";

const QUESTION_TYPES: AssessmentQuestionType[] = ["SHORT_TEXT", "LONG_TEXT", "NUMBER", "YES_NO", "SINGLE_CHOICE", "MULTIPLE_CHOICE"];
const SUBMISSION_STATUSES: AssessmentSubmissionStatus[] = ["NEW", "REVIEWED", "CONTACTED", "COMPLETED"];
const isChoice = (type: AssessmentQuestionType) => ["YES_NO", "SINGLE_CHOICE", "MULTIPLE_CHOICE"].includes(type);

type SectionDraft = Required<Pick<AssessmentSectionPayload, "titleEn" | "titleAr" | "displayOrder" | "isActive" | "showClassification">> & Pick<AssessmentSectionPayload, "descriptionEn" | "descriptionAr">;
type OptionDraft = AssessmentOptionPayload & { id?: number };
type QuestionDraft = Omit<AssessmentQuestionPayload, "options"> & { options: OptionDraft[] };
type ClassificationDraft = Required<AssessmentClassificationPayload>;
type DeleteTarget = { kind: "section" | "question" | "classification" | "submission"; id: number };

const emptySection = (): SectionDraft => ({ titleEn: "", titleAr: "", descriptionEn: "", descriptionAr: "", displayOrder: 0, isActive: true, showClassification: false });
const emptyQuestion = (): QuestionDraft => ({ textEn: "", textAr: "", helpTextEn: "", helpTextAr: "", type: "SINGLE_CHOICE", isRequired: true, contributesToScore: false, displayOrder: 0, isActive: true, options: [] });
const emptyClassification = (): ClassificationDraft => ({ nameEn: "", nameAr: "", minScore: 0, maxScore: 0, displayOrder: 0, isActive: true });

export const AdminAssessmentPage = () => {
  const { t, i18n } = useTranslation();
  useSeo(t("admin.assessment.title"));
  const { show } = useToast();
  const queryClient = useQueryClient();
  const [tab, setTab] = useState<"configuration" | "submissions">("configuration");
  const [selectedSectionId, setSelectedSectionId] = useState<number | null>(null);
  const [sectionEditing, setSectionEditing] = useState<AssessmentSection | null>(null);
  const [sectionDraft, setSectionDraft] = useState<SectionDraft>(emptySection);
  const [sectionModal, setSectionModal] = useState(false);
  const [questionEditing, setQuestionEditing] = useState<AssessmentQuestion | null>(null);
  const [questionDraft, setQuestionDraft] = useState<QuestionDraft>(emptyQuestion);
  const [questionModal, setQuestionModal] = useState(false);
  const [classificationEditing, setClassificationEditing] = useState<AssessmentClassification | null>(null);
  const [classificationDraft, setClassificationDraft] = useState<ClassificationDraft>(emptyClassification);
  const [classificationModal, setClassificationModal] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<DeleteTarget | null>(null);
  const [filters, setFilters] = useState<AssessmentSubmissionFilters>({ page: 1, limit: 20 });
  const [viewId, setViewId] = useState<number | null>(null);

  const sectionsQuery = useQuery({ queryKey: ["admin-assessment-sections"], queryFn: assessmentsApi.listAdminSections });
  const submissionsQuery = useQuery({
    queryKey: ["assessment-submissions", filters],
    queryFn: () => assessmentsApi.listSubmissions(filters),
    enabled: tab === "submissions",
  });
  const detailQuery = useQuery({
    queryKey: ["assessment-submission", viewId],
    queryFn: () => assessmentsApi.getSubmission(viewId!),
    enabled: viewId !== null,
  });

  useEffect(() => {
    const sections = sectionsQuery.data;
    if (sections?.length && (!selectedSectionId || !sections.some((section) => section.id === selectedSectionId))) {
      setSelectedSectionId(sections[0].id);
    } else if (sections?.length === 0 && selectedSectionId) {
      setSelectedSectionId(null);
    }
  }, [sectionsQuery.data, selectedSectionId]);

  const selectedSection = sectionsQuery.data?.find((section) => section.id === selectedSectionId) ?? null;
  const invalidateConfiguration = () => queryClient.invalidateQueries({ queryKey: ["admin-assessment-sections"] });

  const sectionMutation = useMutation({
    mutationFn: () => sectionEditing
      ? assessmentsApi.updateSection(sectionEditing.id, sectionDraft)
      : assessmentsApi.createSection(sectionDraft),
    onSuccess: (section) => { invalidateConfiguration(); setSelectedSectionId(section.id); setSectionModal(false); show(t("common.success"), "success"); },
    onError: (error: { message: string }) => show(error.message, "error"),
  });

  const questionMutation = useMutation({
    mutationFn: async () => {
      if (!selectedSection) throw new Error(t("admin.assessment.selectSection"));
      if (!questionDraft.textEn.trim() || !questionDraft.textAr.trim()) throw new Error(t("common.requiredField"));
      if (isChoice(questionDraft.type) && questionDraft.options.length === 0) throw new Error(t("admin.assessment.optionRequired"));
      if (questionDraft.options.some((option) => !option.textEn.trim() || !option.textAr.trim())) throw new Error(t("common.requiredField"));

      const { options, ...questionFields } = questionDraft;
      if (!questionEditing) return assessmentsApi.createQuestion(selectedSection.id, { ...questionFields, options });

      const updated = await assessmentsApi.updateQuestion(questionEditing.id, questionFields);
      const retainedIds = new Set(options.flatMap((option) => option.id ? [option.id] : []));
      await Promise.all(questionEditing.options.filter((option) => !retainedIds.has(option.id)).map((option) => assessmentsApi.removeOption(option.id)));
      await Promise.all(options.map((option) => {
        const { id, ...payload } = option;
        return id ? assessmentsApi.updateOption(id, payload) : assessmentsApi.createOption(questionEditing.id, payload);
      }));
      return updated;
    },
    onSuccess: () => { invalidateConfiguration(); setQuestionModal(false); show(t("common.success"), "success"); },
    onError: (error: { message: string }) => show(error.message, "error"),
  });

  const classificationMutation = useMutation({
    mutationFn: () => {
      if (!selectedSection) throw new Error(t("admin.assessment.selectSection"));
      return classificationEditing
        ? assessmentsApi.updateClassification(classificationEditing.id, classificationDraft)
        : assessmentsApi.createClassification(selectedSection.id, classificationDraft);
    },
    onSuccess: () => { invalidateConfiguration(); setClassificationModal(false); show(t("common.success"), "success"); },
    onError: (error: { message: string }) => show(error.message, "error"),
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, status }: { id: number; status: AssessmentSubmissionStatus }) => assessmentsApi.updateSubmissionStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["assessment-submissions"] });
      if (viewId) queryClient.invalidateQueries({ queryKey: ["assessment-submission", viewId] });
      show(t("common.success"), "success");
    },
    onError: (error: { message: string }) => show(error.message, "error"),
  });

  const deleteMutation = useMutation({
    mutationFn: async (target: DeleteTarget) => {
      if (target.kind === "section") return assessmentsApi.removeSection(target.id);
      if (target.kind === "question") return assessmentsApi.removeQuestion(target.id);
      if (target.kind === "classification") return assessmentsApi.removeClassification(target.id);
      return assessmentsApi.removeSubmission(target.id);
    },
    onSuccess: () => {
      invalidateConfiguration();
      queryClient.invalidateQueries({ queryKey: ["assessment-submissions"] });
      setDeleteTarget(null);
      setViewId(null);
      show(t("common.success"), "success");
    },
    onError: (error: { message: string }) => show(error.message, "error"),
  });

  const openSection = (section?: AssessmentSection) => {
    setSectionEditing(section ?? null);
    setSectionDraft(section ? {
      titleEn: section.titleEn, titleAr: section.titleAr,
      descriptionEn: section.descriptionEn ?? "", descriptionAr: section.descriptionAr ?? "",
      displayOrder: section.displayOrder, isActive: Boolean(section.isActive), showClassification: section.showClassification,
    } : { ...emptySection(), displayOrder: sectionsQuery.data?.length ?? 0 });
    setSectionModal(true);
  };

  const openQuestion = (question?: AssessmentQuestion) => {
    setQuestionEditing(question ?? null);
    setQuestionDraft(question ? {
      textEn: question.textEn, textAr: question.textAr,
      helpTextEn: question.helpTextEn ?? "", helpTextAr: question.helpTextAr ?? "",
      type: question.type, isRequired: question.isRequired,
      contributesToScore: Boolean(question.contributesToScore), displayOrder: question.displayOrder,
      isActive: Boolean(question.isActive),
      options: question.options.map((option) => ({ id: option.id, textEn: option.textEn, textAr: option.textAr, points: option.points ?? 0, displayOrder: option.displayOrder, isActive: option.isActive ?? true })),
    } : { ...emptyQuestion(), displayOrder: selectedSection?.questions.length ?? 0 });
    setQuestionModal(true);
  };

  const openClassification = (classification?: AssessmentClassification) => {
    setClassificationEditing(classification ?? null);
    setClassificationDraft(classification ? {
      nameEn: classification.nameEn, nameAr: classification.nameAr,
      minScore: classification.minScore, maxScore: classification.maxScore,
      displayOrder: classification.displayOrder, isActive: classification.isActive,
    } : { ...emptyClassification(), displayOrder: selectedSection?.classifications?.length ?? 0 });
    setClassificationModal(true);
  };

  const submissionColumns = useMemo<Column<AssessmentSubmission>[]>(() => [
    { header: t("admin.assessment.company"), key: "company", render: (row) => row.companyName },
    { header: t("admin.assessment.section"), key: "section", render: (row) => pick(row.sectionTitleEnSnapshot, row.sectionTitleArSnapshot, i18n.language) },
    { header: t("admin.assessment.scoreLabel"), key: "score", render: (row) => row.totalScore },
    { header: t("admin.assessment.classification"), key: "classification", render: (row) => pick(row.classificationNameEnSnapshot ?? "", row.classificationNameArSnapshot ?? "", i18n.language) || "—" },
    { header: t("common.status"), key: "status", render: (row) => <Badge tone={row.status === "COMPLETED" ? "success" : row.status === "NEW" ? "gold" : "neutral"}>{t(`admin.assessment.statuses.${row.status}`)}</Badge> },
    { header: t("admin.table.createdAt"), key: "created", render: (row) => formatDate(row.createdAt, i18n.language) },
  ], [i18n.language, t]);

  return (
    <div>
      <AdminPageHeader title={t("admin.assessment.title")}>
        <div className="flex rounded-xl bg-space-800/6 p-1">
          <button onClick={() => setTab("configuration")} className={`rounded-lg px-3 py-2 text-sm font-semibold ${tab === "configuration" ? "bg-white text-green-700 shadow-card" : "text-space-800/60"}`}>{t("admin.assessment.configuration")}</button>
          <button onClick={() => setTab("submissions")} className={`rounded-lg px-3 py-2 text-sm font-semibold ${tab === "submissions" ? "bg-white text-green-700 shadow-card" : "text-space-800/60"}`}>{t("admin.assessment.submissions")}</button>
        </div>
      </AdminPageHeader>

      {tab === "configuration" && (
        <div className="grid gap-6 xl:grid-cols-[300px_minmax(0,1fr)]">
          <Card className="h-fit p-4">
            <div className="flex items-center justify-between px-2 pb-3">
              <h2 className="font-bold text-space-950">{t("admin.assessment.sections")}</h2>
              <button onClick={() => openSection()} className="rounded-lg p-2 text-green-700 hover:bg-green-50" aria-label={t("common.create")}><Plus size={17} /></button>
            </div>
            {sectionsQuery.isLoading && <LoadingState />}
            {sectionsQuery.isError && <ErrorState onRetry={() => sectionsQuery.refetch()} />}
            <div className="space-y-2">
              {sectionsQuery.data?.map((section) => (
                <button key={section.id} onClick={() => setSelectedSectionId(section.id)} className={`w-full rounded-xl border p-3 text-start transition-colors ${selectedSectionId === section.id ? "border-green-500/30 bg-green-50" : "border-transparent bg-space-800/3 hover:bg-space-800/6"}`}>
                  <span className="block font-semibold text-space-950">{pick(section.titleEn, section.titleAr, i18n.language)}</span>
                  <span className="mt-1 block text-xs text-space-800/50">{section.questions.length} {t("admin.assessment.questions")}</span>
                </button>
              ))}
            </div>
          </Card>

          {!selectedSection && !sectionsQuery.isLoading && <EmptyState label={t("admin.assessment.selectSection")} />}
          {selectedSection && (
            <div className="min-w-0 space-y-6">
              <Card className="p-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2"><h2 className="text-xl font-extrabold text-space-950">{pick(selectedSection.titleEn, selectedSection.titleAr, i18n.language)}</h2><Badge tone={selectedSection.isActive ? "success" : "neutral"}>{selectedSection.isActive ? t("common.active") : t("common.inactive")}</Badge></div>
                    <p className="mt-2 max-w-2xl text-sm leading-6 text-space-800/55">{pick(selectedSection.descriptionEn ?? "", selectedSection.descriptionAr ?? "", i18n.language)}</p>
                    <p className="mt-3 text-xs font-semibold text-space-800/45">{t("admin.assessment.historicalCount", { count: selectedSection._count?.submissions ?? 0 })}</p>
                  </div>
                  <div className="flex gap-2"><Button variant="outline" size="sm" onClick={() => openSection(selectedSection)}>{t("common.edit")}</Button><Button variant="danger" size="sm" onClick={() => setDeleteTarget({ kind: "section", id: selectedSection.id })}>{t("common.delete")}</Button></div>
                </div>
              </Card>

              <Card className="p-5 sm:p-6">
                <div className="mb-5 flex flex-wrap items-center justify-between gap-3"><div><h3 className="font-extrabold text-space-950">{t("admin.assessment.questions")}</h3><p className="mt-1 text-sm text-space-800/50">{t("admin.assessment.questionsHelp")}</p></div><Button size="sm" onClick={() => openQuestion()} icon={<Plus size={16} />}>{t("admin.assessment.addQuestion")}</Button></div>
                {selectedSection.questions.length === 0 && <EmptyState />}
                <div className="space-y-3">
                  {selectedSection.questions.map((question) => (
                    <div key={question.id} className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-space-800/8 p-4">
                      <div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><span className="font-semibold text-space-950">{pick(question.textEn, question.textAr, i18n.language)}</span>{question.isRequired && <Badge tone="gold">{t("admin.assessment.required")}</Badge>}{question.contributesToScore && <Badge tone="success">{t("admin.assessment.scored")}</Badge>}</div><p className="mt-1 text-xs text-space-800/45">{t(`admin.assessment.types.${question.type}`)} · {question.options.length} {t("admin.assessment.options")}</p></div>
                      <div className="flex gap-2"><Button variant="ghost" size="sm" onClick={() => openQuestion(question)}>{t("common.edit")}</Button><Button variant="ghost" size="sm" onClick={() => setDeleteTarget({ kind: "question", id: question.id })}>{t("common.delete")}</Button></div>
                    </div>
                  ))}
                </div>
              </Card>

              <Card className="p-5 sm:p-6">
                <div className="mb-5 flex flex-wrap items-center justify-between gap-3"><div><h3 className="font-extrabold text-space-950">{t("admin.assessment.classifications")}</h3><p className="mt-1 text-sm text-space-800/50">{t("admin.assessment.classificationsHelp")}</p></div><Button size="sm" onClick={() => openClassification()} icon={<Plus size={16} />}>{t("admin.assessment.addClassification")}</Button></div>
                {!selectedSection.classifications?.length && <EmptyState label={t("admin.assessment.noClassifications")} />}
                <div className="grid gap-3 md:grid-cols-2">
                  {selectedSection.classifications?.map((classification) => (
                    <div key={classification.id} className="rounded-2xl border border-space-800/8 p-4"><div className="flex items-start justify-between gap-3"><div><p className="font-bold text-space-950">{pick(classification.nameEn, classification.nameAr, i18n.language)}</p><p className="mt-1 text-sm text-space-800/55">{classification.minScore} – {classification.maxScore} {t("admin.assessment.points")}</p></div><Badge tone={classification.isActive ? "success" : "neutral"}>{classification.isActive ? t("common.active") : t("common.inactive")}</Badge></div><div className="mt-3 flex gap-2"><Button variant="ghost" size="sm" onClick={() => openClassification(classification)}>{t("common.edit")}</Button><Button variant="ghost" size="sm" onClick={() => setDeleteTarget({ kind: "classification", id: classification.id })}>{t("common.delete")}</Button></div></div>
                  ))}
                </div>
              </Card>
            </div>
          )}
        </div>
      )}

      {tab === "submissions" && (
        <div>
          <Card className="mb-5 grid gap-4 p-4 md:grid-cols-4">
            <Input placeholder={t("admin.assessment.search")} value={filters.search ?? ""} onChange={(e) => setFilters({ ...filters, page: 1, search: e.target.value || undefined })} />
            <Select value={filters.sectionId ?? ""} onChange={(e) => setFilters({ ...filters, page: 1, sectionId: e.target.value ? Number(e.target.value) : undefined })}><option value="">{t("admin.assessment.allSections")}</option>{sectionsQuery.data?.map((section) => <option key={section.id} value={section.id}>{pick(section.titleEn, section.titleAr, i18n.language)}</option>)}</Select>
            <Select value={filters.status ?? ""} onChange={(e) => setFilters({ ...filters, page: 1, status: (e.target.value || undefined) as AssessmentSubmissionStatus | undefined })}><option value="">{t("admin.assessment.allStatuses")}</option>{SUBMISSION_STATUSES.map((status) => <option key={status} value={status}>{t(`admin.assessment.statuses.${status}`)}</option>)}</Select>
            <Select value={filters.classificationId ?? ""} onChange={(e) => setFilters({ ...filters, page: 1, classificationId: e.target.value ? Number(e.target.value) : undefined })}><option value="">{t("admin.assessment.allClassifications")}</option>{sectionsQuery.data?.flatMap((section) => section.classifications ?? []).map((classification) => <option key={classification.id} value={classification.id}>{pick(classification.nameEn, classification.nameAr, i18n.language)}</option>)}</Select>
          </Card>
          {submissionsQuery.isLoading && <LoadingState />}
          {submissionsQuery.isError && <ErrorState onRetry={() => submissionsQuery.refetch()} />}
          {submissionsQuery.data && <DataTable columns={submissionColumns} rows={submissionsQuery.data.data} renderExtraActions={(row) => <button onClick={() => setViewId(row.id)} className="rounded-lg p-2 text-space-800/50 hover:bg-green-50 hover:text-green-700" aria-label={t("common.view")}><Eye size={16} /></button>} onDelete={(row) => setDeleteTarget({ kind: "submission", id: row.id })} />}
          {submissionsQuery.data && submissionsQuery.data.pagination.totalPages > 1 && <div className="mt-5 flex items-center justify-center gap-4"><Button variant="outline" size="sm" disabled={(filters.page ?? 1) <= 1} onClick={() => setFilters({ ...filters, page: (filters.page ?? 1) - 1 })}>{t("common.back")}</Button><span className="text-sm text-space-800/55">{filters.page ?? 1} / {submissionsQuery.data.pagination.totalPages}</span><Button variant="outline" size="sm" disabled={(filters.page ?? 1) >= submissionsQuery.data.pagination.totalPages} onClick={() => setFilters({ ...filters, page: (filters.page ?? 1) + 1 })}>{t("assessment.next")}</Button></div>}
        </div>
      )}

      <Modal open={sectionModal} onClose={() => setSectionModal(false)} title={sectionEditing ? t("admin.assessment.editSection") : t("admin.assessment.addSection")} maxWidth="max-w-2xl">
        <div className="grid gap-4 sm:grid-cols-2"><Input label={t("admin.form.titleEn")} value={sectionDraft.titleEn} onChange={(e) => setSectionDraft({ ...sectionDraft, titleEn: e.target.value })} /><Input label={t("admin.form.titleAr")} dir="rtl" value={sectionDraft.titleAr} onChange={(e) => setSectionDraft({ ...sectionDraft, titleAr: e.target.value })} /></div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2"><Textarea label={t("admin.form.descriptionEn")} value={sectionDraft.descriptionEn ?? ""} onChange={(e) => setSectionDraft({ ...sectionDraft, descriptionEn: e.target.value })} /><Textarea label={t("admin.form.descriptionAr")} dir="rtl" value={sectionDraft.descriptionAr ?? ""} onChange={(e) => setSectionDraft({ ...sectionDraft, descriptionAr: e.target.value })} /></div>
        <Input className="mt-4" type="number" min={0} label={t("admin.form.displayOrder")} value={sectionDraft.displayOrder} onChange={(e) => setSectionDraft({ ...sectionDraft, displayOrder: Number(e.target.value) })} />
        <div className="mt-4 flex flex-wrap gap-5"><Checkbox label={t("common.active")} checked={sectionDraft.isActive} onChange={(e) => setSectionDraft({ ...sectionDraft, isActive: e.target.checked })} /><Checkbox label={t("admin.assessment.showResult")} checked={sectionDraft.showClassification} onChange={(e) => setSectionDraft({ ...sectionDraft, showClassification: e.target.checked })} /></div>
        <div className="mt-6 flex justify-end gap-3"><Button variant="ghost" onClick={() => setSectionModal(false)}>{t("common.cancel")}</Button><Button loading={sectionMutation.isPending} onClick={() => sectionMutation.mutate()}>{t("common.save")}</Button></div>
      </Modal>

      <Modal open={questionModal} onClose={() => setQuestionModal(false)} title={questionEditing ? t("admin.assessment.editQuestion") : t("admin.assessment.addQuestion")} maxWidth="max-w-4xl">
        <div className="grid gap-4 sm:grid-cols-2"><Textarea label={t("admin.assessment.questionEn")} value={questionDraft.textEn} onChange={(e) => setQuestionDraft({ ...questionDraft, textEn: e.target.value })} /><Textarea label={t("admin.assessment.questionAr")} dir="rtl" value={questionDraft.textAr} onChange={(e) => setQuestionDraft({ ...questionDraft, textAr: e.target.value })} /></div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2"><Input label={t("admin.assessment.helpEn")} value={questionDraft.helpTextEn ?? ""} onChange={(e) => setQuestionDraft({ ...questionDraft, helpTextEn: e.target.value })} /><Input label={t("admin.assessment.helpAr")} dir="rtl" value={questionDraft.helpTextAr ?? ""} onChange={(e) => setQuestionDraft({ ...questionDraft, helpTextAr: e.target.value })} /></div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2"><Select label={t("admin.assessment.questionType")} value={questionDraft.type} onChange={(e) => setQuestionDraft({ ...questionDraft, type: e.target.value as AssessmentQuestionType })}>{QUESTION_TYPES.map((type) => <option key={type} value={type}>{t(`admin.assessment.types.${type}`)}</option>)}</Select><Input type="number" min={0} label={t("admin.form.displayOrder")} value={questionDraft.displayOrder} onChange={(e) => setQuestionDraft({ ...questionDraft, displayOrder: Number(e.target.value) })} /></div>
        <div className="mt-4 flex flex-wrap gap-5"><Checkbox label={t("admin.assessment.required")} checked={questionDraft.isRequired} onChange={(e) => setQuestionDraft({ ...questionDraft, isRequired: e.target.checked })} /><Checkbox label={t("admin.assessment.contributes")} checked={questionDraft.contributesToScore} onChange={(e) => setQuestionDraft({ ...questionDraft, contributesToScore: e.target.checked })} /><Checkbox label={t("common.active")} checked={questionDraft.isActive} onChange={(e) => setQuestionDraft({ ...questionDraft, isActive: e.target.checked })} /></div>
        {isChoice(questionDraft.type) && <div className="mt-6 rounded-2xl bg-space-800/3 p-4"><div className="mb-3 flex items-center justify-between"><h4 className="font-bold text-space-950">{t("admin.assessment.optionsAndPoints")}</h4><Button size="sm" variant="outline" onClick={() => setQuestionDraft({ ...questionDraft, options: [...questionDraft.options, { textEn: "", textAr: "", points: 0, displayOrder: questionDraft.options.length, isActive: true }] })} icon={<Plus size={14} />}>{t("admin.assessment.addOption")}</Button></div><div className="space-y-3">{questionDraft.options.map((option, index) => <div key={option.id ?? `new-${index}`} className="grid gap-3 rounded-xl border border-space-800/8 bg-white p-3 md:grid-cols-[1fr_1fr_100px_80px_auto]"><Input placeholder={t("admin.assessment.optionEn")} value={option.textEn} onChange={(e) => { const options = [...questionDraft.options]; options[index] = { ...option, textEn: e.target.value }; setQuestionDraft({ ...questionDraft, options }); }} /><Input dir="rtl" placeholder={t("admin.assessment.optionAr")} value={option.textAr} onChange={(e) => { const options = [...questionDraft.options]; options[index] = { ...option, textAr: e.target.value }; setQuestionDraft({ ...questionDraft, options }); }} /><Input type="number" title={t("admin.assessment.points")} value={option.points ?? 0} onChange={(e) => { const options = [...questionDraft.options]; options[index] = { ...option, points: Number(e.target.value) }; setQuestionDraft({ ...questionDraft, options }); }} /><Input type="number" min={0} title={t("admin.form.displayOrder")} value={option.displayOrder ?? index} onChange={(e) => { const options = [...questionDraft.options]; options[index] = { ...option, displayOrder: Number(e.target.value) }; setQuestionDraft({ ...questionDraft, options }); }} /><button onClick={() => setQuestionDraft({ ...questionDraft, options: questionDraft.options.filter((_, optionIndex) => optionIndex !== index) })} className="px-2 text-sm font-semibold text-red-600">{t("common.delete")}</button></div>)}</div></div>}
        <div className="mt-6 flex justify-end gap-3"><Button variant="ghost" onClick={() => setQuestionModal(false)}>{t("common.cancel")}</Button><Button loading={questionMutation.isPending} onClick={() => questionMutation.mutate()}>{t("common.save")}</Button></div>
      </Modal>

      <Modal open={classificationModal} onClose={() => setClassificationModal(false)} title={classificationEditing ? t("admin.assessment.editClassification") : t("admin.assessment.addClassification")} maxWidth="max-w-2xl">
        <div className="grid gap-4 sm:grid-cols-2"><Input label={t("admin.assessment.nameEn")} value={classificationDraft.nameEn} onChange={(e) => setClassificationDraft({ ...classificationDraft, nameEn: e.target.value })} /><Input label={t("admin.assessment.nameAr")} dir="rtl" value={classificationDraft.nameAr} onChange={(e) => setClassificationDraft({ ...classificationDraft, nameAr: e.target.value })} /></div>
        <div className="mt-4 grid gap-4 sm:grid-cols-3"><Input type="number" label={t("admin.assessment.minScore")} value={classificationDraft.minScore} onChange={(e) => setClassificationDraft({ ...classificationDraft, minScore: Number(e.target.value) })} /><Input type="number" label={t("admin.assessment.maxScore")} value={classificationDraft.maxScore} onChange={(e) => setClassificationDraft({ ...classificationDraft, maxScore: Number(e.target.value) })} /><Input type="number" min={0} label={t("admin.form.displayOrder")} value={classificationDraft.displayOrder} onChange={(e) => setClassificationDraft({ ...classificationDraft, displayOrder: Number(e.target.value) })} /></div>
        <Checkbox className="mt-4" label={t("common.active")} checked={classificationDraft.isActive} onChange={(e) => setClassificationDraft({ ...classificationDraft, isActive: e.target.checked })} />
        <div className="mt-6 flex justify-end gap-3"><Button variant="ghost" onClick={() => setClassificationModal(false)}>{t("common.cancel")}</Button><Button loading={classificationMutation.isPending} onClick={() => classificationMutation.mutate()}>{t("common.save")}</Button></div>
      </Modal>

      <Modal open={viewId !== null} onClose={() => setViewId(null)} title={t("admin.assessment.submissionDetails")} maxWidth="max-w-4xl">
        {detailQuery.isLoading && <LoadingState />}
        {detailQuery.isError && <ErrorState onRetry={() => detailQuery.refetch()} />}
        {detailQuery.data && <SubmissionDetail submission={detailQuery.data} language={i18n.language} t={t} onStatus={(status) => statusMutation.mutate({ id: detailQuery.data.id, status })} />}
      </Modal>

      <ConfirmDialog open={deleteTarget !== null} loading={deleteMutation.isPending} onCancel={() => setDeleteTarget(null)} onConfirm={() => deleteTarget && deleteMutation.mutate(deleteTarget)} />
    </div>
  );
};

const SubmissionDetail = ({ submission, language, t, onStatus }: { submission: AssessmentSubmission; language: string; t: (key: string, values?: Record<string, unknown>) => string; onStatus: (status: AssessmentSubmissionStatus) => void }) => (
  <div>
    <div className="grid gap-4 rounded-2xl bg-space-800/3 p-5 sm:grid-cols-2 lg:grid-cols-4">
      <div><p className="text-xs font-semibold text-space-800/45">{t("admin.assessment.company")}</p><p className="mt-1 font-bold text-space-950">{submission.companyName}</p></div>
      <div><p className="text-xs font-semibold text-space-800/45">{t("admin.assessment.contactPerson")}</p><p className="mt-1 font-bold text-space-950">{submission.contactPersonName}</p></div>
      <div><p className="text-xs font-semibold text-space-800/45">{t("contact.email")}</p><a className="mt-1 block font-bold text-green-700" href={`mailto:${submission.email}`}>{submission.email}</a></div>
      <div><p className="text-xs font-semibold text-space-800/45">{t("contact.phone")}</p><p className="mt-1 font-bold text-space-950" dir="ltr">{submission.phone || "—"}</p></div>
      <div><p className="text-xs font-semibold text-space-800/45">{t("admin.assessment.section")}</p><p className="mt-1 font-bold text-space-950">{pick(submission.sectionTitleEnSnapshot, submission.sectionTitleArSnapshot, language)}</p></div>
      <div><p className="text-xs font-semibold text-space-800/45">{t("admin.assessment.scoreLabel")}</p><p className="mt-1 text-2xl font-extrabold text-green-700">{submission.totalScore}</p></div>
      <div><p className="text-xs font-semibold text-space-800/45">{t("admin.assessment.classification")}</p><p className="mt-1 font-bold text-space-950">{pick(submission.classificationNameEnSnapshot ?? "", submission.classificationNameArSnapshot ?? "", language) || "—"}</p></div>
      <Select label={t("common.status")} value={submission.status} onChange={(e) => onStatus(e.target.value as AssessmentSubmissionStatus)}>{SUBMISSION_STATUSES.map((status) => <option key={status} value={status}>{t(`admin.assessment.statuses.${status}`)}</option>)}</Select>
    </div>
    <h4 className="mt-7 flex items-center gap-2 font-extrabold text-space-950"><FileCheck2 size={18} className="text-green-700" />{t("admin.assessment.answers")}</h4>
    <div className="mt-4 space-y-3">{submission.answers?.map((answer, index) => <div key={answer.id} className="rounded-2xl border border-space-800/8 p-4"><div className="flex items-start justify-between gap-4"><p className="font-semibold text-space-950">{index + 1}. {pick(answer.questionTextEnSnapshot, answer.questionTextArSnapshot, language)}</p><Badge tone={answer.pointsAwarded > 0 ? "success" : "neutral"}>{answer.pointsAwarded} {t("admin.assessment.points")}</Badge></div><p className="mt-2 text-sm leading-6 text-space-800/65">{pick(answer.answerDisplayEnSnapshot, answer.answerDisplayArSnapshot, language)}</p></div>)}</div>
  </div>
);
