import { api } from "./axios";
import type { ApplicationStatus, TrainingApplication } from "@/types/models";

export const MAX_CV_SIZE_BYTES = 5 * 1024 * 1024;

export interface SubmitTrainingPayload {
  fullName: string;
  phone: string;
  email: string;
  universityMajor: string;
  studyYear: string;
  motivation?: string;
  cv: File;
}

export const trainingApi = {
  submit: ({ cv, ...fields }: SubmitTrainingPayload) => {
    const body = new FormData();
    for (const [key, value] of Object.entries(fields)) {
      if (value) body.append(key, value);
    }
    body.append("privacyConsent", "true");
    body.append("cv", cv, cv.name);
    return api.post<{ message: string }>("/training-applications", body).then((r) => r.data);
  },

  list: () => api.get<TrainingApplication[]>("/training-applications").then((r) => r.data),

  /** Downloads a CV with the admin token (the file is never publicly reachable). */
  downloadCv: async (application: Pick<TrainingApplication, "id" | "cvOriginalName">) => {
    const response = await api.get<Blob>(`/training-applications/${application.id}/cv`, { responseType: "blob" });
    const url = URL.createObjectURL(response.data);
    const link = document.createElement("a");
    link.href = url;
    link.download = application.cvOriginalName || "cv.pdf";
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 10_000);
  },

  updateStatus: (id: number, status: ApplicationStatus) =>
    api.put<TrainingApplication>(`/training-applications/${id}/status`, { status }).then((r) => r.data),

  remove: (id: number) => api.delete(`/training-applications/${id}`).then((r) => r.data),
};
