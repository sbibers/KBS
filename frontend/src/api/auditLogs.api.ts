import { api } from "./axios";
import type { AuditLog, Paginated } from "@/types/models";

export const auditLogsApi = {
  list: (page = 1, limit = 20, date?: string) => {
    const timezoneOffset = date
      ? new Date(`${date}T12:00:00`).getTimezoneOffset()
      : undefined;

    return api
      .get<Paginated<AuditLog>>("/audit-logs", { params: { page, limit, date, timezoneOffset } })
      .then((r) => r.data);
  },
  get: (id: number) => api.get<AuditLog>(`/audit-logs/${id}`).then((r) => r.data),
};
