import { api } from "./axios";
import type { ContactMessage, MessageStatus } from "@/types/models";

export const SERVICE_REQUEST_SUBJECT_PREFIX = "[SERVICE_REQUEST] ";

export interface SubmitMessagePayload {
  name: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
}

export const messagesApi = {
  submit: (payload: SubmitMessagePayload) =>
    api.post<{ message: string }>("/messages", payload).then((r) => r.data),

  list: () => api.get<ContactMessage[]>("/messages").then((r) => r.data),
  get: (id: number) => api.get<ContactMessage>(`/messages/${id}`).then((r) => r.data),
  updateStatus: (id: number, status: MessageStatus) =>
    api.put<ContactMessage>(`/messages/${id}/status`, { status }).then((r) => r.data),
  remove: (id: number) => api.delete(`/messages/${id}`).then((r) => r.data),
};
