import { api } from "./axios";
import type { Project, ProjectCategory } from "@/types/models";

export interface ProjectPayload {
  titleEn: string;
  titleAr: string;
  descriptionEn: string;
  descriptionAr: string;
  categoryId: number;
  imageId?: number;
  status?: boolean;
}

export interface ProjectCategoryPayload {
  nameEn: string;
  nameAr: string;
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

export const projectCategoriesApi = {
  list: () => api.get<ProjectCategory[]>("/project-categories").then((r) => r.data),
  create: (payload: ProjectCategoryPayload) =>
    api.post<ProjectCategory>("/project-categories", payload).then((r) => r.data),
  update: (id: number, payload: Partial<ProjectCategoryPayload>) =>
    api.put<ProjectCategory>(`/project-categories/${id}`, payload).then((r) => r.data),
  remove: (id: number) => api.delete(`/project-categories/${id}`).then((r) => r.data),
};
