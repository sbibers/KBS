import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Upload, Trash2, ImageOff } from "lucide-react";
import { imagesApi } from "@/api/images.api";
import { assetUrl, type ApiErrorShape } from "@/api/axios";
import type { ImageRecord } from "@/types/models";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { LoadingState, ErrorState, EmptyState } from "@/components/ui/States";
import { Card } from "@/components/ui/Card";
import { useToast } from "@/context/ToastContext";
import { useSeo } from "@/hooks/useSeo";

export const AdminImagesPage = () => {
  const { t } = useTranslation();
  useSeo(t("admin.images.title"));
  const { show } = useToast();
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [deleteTarget, setDeleteTarget] = useState<ImageRecord | null>(null);

  const { data, isLoading, isError, refetch } = useQuery({ queryKey: ["images"], queryFn: imagesApi.list });

  const uploadMutation = useMutation({
    mutationFn: (file: File) => imagesApi.upload(file),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["images"] });
      show(t("common.success"), "success");
    },
    onError: (error: { message: string }) => show(error.message, "error"),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => imagesApi.remove(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["images"] });
      show(t("common.success"), "success");
      setDeleteTarget(null);
    },
    onError: (error: ApiErrorShape) => {
      show(error.status === 409 ? t("admin.images.inUseError") : error.message, "error");
      setDeleteTarget(null);
    },
  });

  return (
    <div>
      <AdminPageHeader title={t("admin.images.title")} onAdd={() => fileInputRef.current?.click()} addLabel={t("common.upload")} />
      <input
        ref={fileInputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) uploadMutation.mutate(file);
          e.target.value = "";
        }}
      />

      {isLoading && <LoadingState />}
      {isError && <ErrorState onRetry={() => refetch()} />}
      {uploadMutation.isPending && (
        <p className="mb-4 flex items-center gap-2 text-sm text-space-800/50">
          <Upload size={14} className="animate-bounce" /> {t("common.uploading")}
        </p>
      )}
      {!isLoading && !isError && data && data.length === 0 && (
        <EmptyState label={t("admin.images.empty")} icon={<ImageOff size={28} />} />
      )}

      {!isLoading && !isError && data && data.length > 0 && (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {data.map((image) => (
            <Card key={image.id} className="group relative overflow-hidden">
              <img src={assetUrl(image.url)!} alt={image.filename} className="aspect-square w-full object-cover" />
              <button
                onClick={() => setDeleteTarget(image)}
                className="absolute top-2 rtl:left-2 ltr:right-2 rounded-lg bg-space-950/60 p-1.5 text-white opacity-0 transition-opacity group-hover:opacity-100 hover:bg-red-600"
                aria-label="Delete"
              >
                <Trash2 size={14} />
              </button>
              <p className="truncate px-2.5 py-2 text-[11px] text-space-800/50">{image.filename}</p>
            </Card>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={!!deleteTarget}
        loading={deleteMutation.isPending}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => deleteTarget && deleteMutation.mutate(deleteTarget.id)}
      />
    </div>
  );
};
