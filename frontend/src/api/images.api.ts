import { api } from "./axios";
import type { ImageRecord } from "@/types/models";

export const imagesApi = {
  list: () => api.get<ImageRecord[]>("/images").then((r) => r.data),
  get: (id: number) => api.get<ImageRecord>(`/images/${id}`).then((r) => r.data),

  upload: (file: File, onProgress?: (percent: number) => void) => {
    const form = new FormData();
    form.append("image", file);
    return api
      .post<ImageRecord>("/images", form, {
        headers: { "Content-Type": "multipart/form-data" },
        onUploadProgress: (evt) => {
          if (onProgress && evt.total) {
            onProgress(Math.round((evt.loaded / evt.total) * 100));
          }
        },
      })
      .then((r) => r.data);
  },

  remove: (id: number) => api.delete(`/images/${id}`).then((r) => r.data),
};
