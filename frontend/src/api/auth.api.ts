import { api } from "./axios";

export interface LoginPayload {
  email: string;
  password: string;
}

export interface LoginResponse {
  message: string;
  token: string;
}

export interface CreateAdminPayload {
  name: string;
  email: string;
  password: string;
  roleName: string;
}

export const authApi = {
  login: (payload: LoginPayload) =>
    api.post<LoginResponse>("/auth/login", payload).then((r) => r.data),

  createAdmin: (payload: CreateAdminPayload) =>
    api.post("/auth/create-admin", payload).then((r) => r.data),

  test: () => api.get("/admin/test").then((r) => r.data),
};
