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

export interface ChangePasswordPayload {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

export interface ChangePasswordResponse {
  message: string;
}

export const authApi = {
  login: (payload: LoginPayload) =>
    api.post<LoginResponse>("/auth/login", payload).then((r) => r.data),

  createAdmin: (payload: CreateAdminPayload) =>
    api.post("/auth/create-admin", payload).then((r) => r.data),

  changePassword: (payload: ChangePasswordPayload) =>
    api.put<ChangePasswordResponse>("/auth/change-password", payload).then((r) => r.data),

  test: () => api.get("/admin/test").then((r) => r.data),
};
