import { api } from "./axios";
import type { AboutPage, Employee } from "@/types/models";

export interface AboutPagePayload {
  aboutTextEn: string;
  aboutTextAr: string;
  whyKbs: Array<{ en: string; ar: string }>;
}

export interface EmployeePayload {
  nameEn: string;
  nameAr: string;
  positionEn: string;
  positionAr: string;
  biographyEn: string;
  biographyAr: string;
  imageId?: number | null;
  displayOrder?: number;
  isPublished?: boolean;
}

export const aboutApi = {
  get: () => api.get<AboutPage>("/about").then((r) => r.data),

  update: (payload: AboutPagePayload) => api.put<AboutPage>("/about", payload).then((r) => r.data),

  employees: () => api.get<Employee[]>("/about/employees").then((r) => r.data),

  createEmployee: (payload: EmployeePayload) =>
    api.post<Employee>("/about/employees", payload).then((r) => r.data),

  updateEmployee: (id: number, payload: Partial<EmployeePayload>) =>
    api.put<Employee>(`/about/employees/${id}`, payload).then((r) => r.data),

  removeEmployee: (id: number) => api.delete(`/about/employees/${id}`).then((r) => r.data),
};
