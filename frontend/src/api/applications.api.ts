import { api } from "./axios";
import type { Application, ApplicationStatus } from "@/types/models";

export interface SubmitApplicationPayload {
  jobId: number;
  fullName: string;
  email: string;
  phone: string;
  cvUrl: string;
  message?: string;
}

export const applicationsApi = {
  submit: (payload: SubmitApplicationPayload) =>
    api.post<{ message: string }>("/applications", payload).then((r) => r.data),

  list: () => api.get<Application[]>("/applications").then((r) => r.data),
  get: (id: number) => api.get<Application>(`/applications/${id}`).then((r) => r.data),
  updateStatus: (id: number, status: ApplicationStatus) =>
    api.put<Application>(`/applications/${id}/status`, { status }).then((r) => r.data),
  remove: (id: number) => api.delete(`/applications/${id}`).then((r) => r.data),
};
