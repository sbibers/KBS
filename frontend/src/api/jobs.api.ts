import { api } from "./axios";
import type { Job, JobStatus } from "@/types/models";

export interface JobPayload {
  titleEn: string;
  titleAr: string;
  descriptionEn: string;
  descriptionAr: string;
  location?: string;
  employmentType?: string;
  displayOrder?: number;
  status?: JobStatus;
}

export const jobsApi = {
  list: () => api.get<Job[]>("/jobs").then((r) => r.data),
  get: (id: number) => api.get<Job>(`/jobs/${id}`).then((r) => r.data),
  create: (payload: JobPayload) => api.post<Job>("/jobs", payload).then((r) => r.data),
  update: (id: number, payload: Partial<JobPayload>) =>
    api.put<Job>(`/jobs/${id}`, payload).then((r) => r.data),
  remove: (id: number) => api.delete(`/jobs/${id}`).then((r) => r.data),
};
