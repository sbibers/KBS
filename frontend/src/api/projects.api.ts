import { api } from "./axios";
import type { Project } from "@/types/models";

export interface ProjectPayload {
  titleEn: string;
  titleAr: string;
  descriptionEn: string;
  descriptionAr: string;
  categoryEn: string;
  categoryAr: string;
  imageId?: number | null;
  displayOrder?: number;
  status?: boolean;
}

export const projectsApi = {
  list: () => api.get<Project[]>("/projects").then((r) => r.data),
  get: (id: number) => api.get<Project>(`/projects/${id}`).then((r) => r.data),
  create: (payload: ProjectPayload) =>
    api.post<Project>("/projects", payload).then((r) => r.data),
  update: (id: number, payload: Partial<ProjectPayload>) =>
    api.put<Project>(`/projects/${id}`, payload).then((r) => r.data),
  remove: (id: number) => api.delete(`/projects/${id}`).then((r) => r.data),
};
