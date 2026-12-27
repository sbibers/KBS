import axios, { AxiosError } from "axios";

export const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:5000/api";
export const ASSET_URL = import.meta.env.VITE_ASSET_URL ?? "http://localhost:5000";

const TOKEN_KEY = "kbs_admin_token";

// localStorage does not exist during server rendering (and can throw when
// storage is blocked), so every access is guarded.
const storage = () => {
  try {
    return typeof window === "undefined" ? null : window.localStorage;
  } catch {
    return null;
  }
};

export const tokenStorage = {
  get: () => storage()?.getItem(TOKEN_KEY) ?? null,
  set: (token: string) => storage()?.setItem(TOKEN_KEY, token),
  clear: () => storage()?.removeItem(TOKEN_KEY),
};

export const api = axios.create({
  baseURL: API_URL,
});

api.interceptors.request.use((config) => {
  const token = tokenStorage.get();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export interface ApiErrorShape {
  message: string;
  status?: number;
}

api.interceptors.response.use(
  (response) => response,
  (error: AxiosError<{ message?: string }>) => {
    const status = error.response?.status;
    const message = error.response?.data?.message ?? error.message ?? "Something went wrong";

    if (status === 401 && tokenStorage.get()) {
      tokenStorage.clear();
      if (!window.location.pathname.startsWith("/admin/login")) {
        window.location.href = "/admin/login";
      }
    }

    const shaped: ApiErrorShape = { message, status };
    return Promise.reject(shaped);
  }
);

export const assetUrl = (path: string | null | undefined) => {
  if (!path) return null;
  if (path.startsWith("http")) return path;
  return `${ASSET_URL}${path}`;
};
