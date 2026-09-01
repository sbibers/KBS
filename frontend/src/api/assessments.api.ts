import { api } from "./axios";
import type {
  AssessmentClassification,
  AssessmentOption,
  AssessmentQuestion,
  AssessmentQuestionType,
  AssessmentSection,
  AssessmentSectionSummary,
  AssessmentSubmission,
  AssessmentSubmissionStatus,
  Paginated,
} from "@/types/models";

export interface AssessmentSectionPayload {
  titleEn: string;
  titleAr: string;
  descriptionEn?: string | null;
  descriptionAr?: string | null;
  displayOrder?: number;
  isActive?: boolean;
  showClassification?: boolean;
}

export interface AssessmentOptionPayload {
  textEn: string;
  textAr: string;
  points?: number;
  displayOrder?: number;
  isActive?: boolean;
}

export interface AssessmentQuestionPayload {
  textEn: string;
  textAr: string;
  helpTextEn?: string | null;
  helpTextAr?: string | null;
  type: AssessmentQuestionType;
  isRequired?: boolean;
  contributesToScore?: boolean;
  displayOrder?: number;
  isActive?: boolean;
  options?: AssessmentOptionPayload[];
}

export interface AssessmentClassificationPayload {
  nameEn: string;
  nameAr: string;
  minScore: number;
  maxScore: number;
  displayOrder?: number;
  isActive?: boolean;
}

export type AssessmentAnswerValue = string | number | number[];

export interface SubmitAssessmentPayload {
  sectionId: number;
  companyName: string;
  contactPersonName: string;
  email: string;
  phone?: string;
  answers: Array<{ questionId: number; value: AssessmentAnswerValue }>;
}

export interface SubmitAssessmentResponse {
  id: number;
  message: string;
  result: null | {
    totalScore: number;
    classification: null | { nameEn: string; nameAr: string };
  };
}

export interface AssessmentSubmissionFilters {
  page?: number;
  limit?: number;
  sectionId?: number;
  classificationId?: number;
  status?: AssessmentSubmissionStatus;
  search?: string;
}

export const assessmentsApi = {
  listPublicSections: () => api.get<AssessmentSectionSummary[]>("/assessments/sections").then((r) => r.data),
  getPublicSection: (id: number) => api.get<AssessmentSection>(`/assessments/sections/${id}`).then((r) => r.data),
  submit: (payload: SubmitAssessmentPayload) =>
    api.post<SubmitAssessmentResponse>("/assessments/submissions", payload).then((r) => r.data),

  listAdminSections: () => api.get<AssessmentSection[]>("/assessments/admin/sections").then((r) => r.data),
  createSection: (payload: AssessmentSectionPayload) =>
    api.post<AssessmentSection>("/assessments/admin/sections", payload).then((r) => r.data),
  updateSection: (id: number, payload: Partial<AssessmentSectionPayload>) =>
    api.put<AssessmentSection>(`/assessments/admin/sections/${id}`, payload).then((r) => r.data),
  removeSection: (id: number) => api.delete(`/assessments/admin/sections/${id}`).then((r) => r.data),

  createQuestion: (sectionId: number, payload: AssessmentQuestionPayload) =>
    api.post<AssessmentQuestion>(`/assessments/admin/sections/${sectionId}/questions`, payload).then((r) => r.data),
  updateQuestion: (id: number, payload: Partial<Omit<AssessmentQuestionPayload, "options">>) =>
    api.put<AssessmentQuestion>(`/assessments/admin/questions/${id}`, payload).then((r) => r.data),
  removeQuestion: (id: number) => api.delete(`/assessments/admin/questions/${id}`).then((r) => r.data),

  createOption: (questionId: number, payload: AssessmentOptionPayload) =>
    api.post<AssessmentOption>(`/assessments/admin/questions/${questionId}/options`, payload).then((r) => r.data),
  updateOption: (id: number, payload: Partial<AssessmentOptionPayload>) =>
    api.put<AssessmentOption>(`/assessments/admin/options/${id}`, payload).then((r) => r.data),
  removeOption: (id: number) => api.delete(`/assessments/admin/options/${id}`).then((r) => r.data),

  createClassification: (sectionId: number, payload: AssessmentClassificationPayload) =>
    api.post<AssessmentClassification>(`/assessments/admin/sections/${sectionId}/classifications`, payload).then((r) => r.data),
  updateClassification: (id: number, payload: Partial<AssessmentClassificationPayload>) =>
    api.put<AssessmentClassification>(`/assessments/admin/classifications/${id}`, payload).then((r) => r.data),
  removeClassification: (id: number) => api.delete(`/assessments/admin/classifications/${id}`).then((r) => r.data),

  listSubmissions: (filters: AssessmentSubmissionFilters = {}) =>
    api.get<Paginated<AssessmentSubmission>>("/assessments/admin/submissions", { params: filters }).then((r) => r.data),
  getSubmission: (id: number) =>
    api.get<AssessmentSubmission>(`/assessments/admin/submissions/${id}`).then((r) => r.data),
  updateSubmissionStatus: (id: number, status: AssessmentSubmissionStatus) =>
    api.put<AssessmentSubmission>(`/assessments/admin/submissions/${id}/status`, { status }).then((r) => r.data),
  removeSubmission: (id: number) => api.delete(`/assessments/admin/submissions/${id}`).then((r) => r.data),
};
