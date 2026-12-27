import { api } from "./axios";
import type { Settings } from "@/types/models";

export interface SettingsPayload {
  companyNameEn: string;
  companyNameAr: string;
  logoId?: number | null;
  email?: string;
  phone?: string;
  whatsapp?: string;
  addressEn?: string;
  addressAr?: string;
  linkedin?: string;
  facebook?: string;
  instagram?: string;
  trainingApplicationsOpen?: boolean;
}

export const settingsApi = {
  get: () => api.get<Settings | null>("/settings").then((r) => r.data),
  update: (payload: Partial<SettingsPayload>) =>
    api.put<Settings>("/settings", payload).then((r) => r.data),
};
