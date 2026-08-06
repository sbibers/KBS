import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { newsApi, type NewsPayload } from "@/api/news.api";
import type { News } from "@/types/models";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { DataTable, type Column } from "@/components/admin/DataTable";
import { ImagePicker } from "@/components/admin/ImagePicker";
import { Modal } from "@/components/ui/Modal";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Input, Textarea, Select } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Card";
import { LoadingState, ErrorState } from "@/components/ui/States";
import { useToast } from "@/context/ToastContext";
import { useSeo } from "@/hooks/useSeo";

const NEWS_STATUSES = ["DRAFT", "PUBLISHED", "ARCHIVED"] as const;

const buildSchema = (t: (key: string) => string) =>
  z.object({
    titleEn: z.string().min(1, t("common.requiredField")),
    titleAr: z.string().min(1, t("common.requiredField")),
    contentEn: z.string().min(1, t("common.requiredField")),
    contentAr: z.string().min(1, t("common.requiredField")),
    displayOrder: z.number().int().min(0, t("common.requiredField")),
    status: z.enum(NEWS_STATUSES),
  });

type FormValues = z.infer<ReturnType<typeof buildSchema>>;

const statusTone: Record<string, "success" | "warning" | "neutral"> = {
  PUBLISHED: "success",
  DRAFT: "warning",
  ARCHIVED: "neutral",
};

export const AdminNewsPage = () => {
  const { t } = useTranslation();
  useSeo(t("admin.sidebar.news"));
  const { show } = useToast();
  const queryClient = useQueryClient();

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<News | null>(null);
  const [imageId, setImageId] = useState<number | null | undefined>(undefined);
  const [deleteTarget, setDeleteTarget] = useState<News | null>(null);

  const { data, isLoading, isError, refetch } = useQuery({ queryKey: ["news"], queryFn: newsApi.list });

  const schema = buildSchema(t);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormValues>({ resolver: zodResolver(schema), defaultValues: { status: "DRAFT" } });

  const openCreate = () => {
    setEditing(null);
    setImageId(undefined);
    const nextDisplayOrder = data && data.length > 0
      ? Math.max(...data.map((item) => item.displayOrder), -1) + 1
      : 0;
    reset({ titleEn: "", titleAr: "", contentEn: "", contentAr: "", displayOrder: nextDisplayOrder, status: "DRAFT" });
    setModalOpen(true);
  };

  const openEdit = (item: News) => {
    setEditing(item);
    setImageId(item.imageId ?? null);
    reset({
      titleEn: item.titleEn,
      titleAr: item.titleAr,
      contentEn: item.contentEn,
      contentAr: item.contentAr,
      displayOrder: item.displayOrder,
      status: item.status,
    });
    setModalOpen(true);
  };

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ["news"] });

  const saveMutation = useMutation({
    mutationFn: (values: NewsPayload) => (editing ? newsApi.update(editing.id, values) : newsApi.create(values)),
    onSuccess: () => {
      invalidate();
      show(t("common.success"), "success");
      setModalOpen(false);
    },
    onError: (error: { message: string }) => show(error.message, "error"),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => newsApi.remove(id),
    onSuccess: () => {
      invalidate();
      show(t("common.success"), "success");
      setDeleteTarget(null);
    },
    onError: (error: { message: string }) => show(error.message, "error"),
  });

  const columns: Column<News>[] = [
    { header: t("admin.table.title"), key: "titleEn", render: (row) => row.titleEn },
    { header: t("admin.form.displayOrder"), key: "displayOrder", render: (row) => row.displayOrder },
    {
      header: t("common.status"),
      key: "status",
      render: (row) => <Badge tone={statusTone[row.status]}>{row.status}</Badge>,
    },
  ];

  return (
    <div>
      <AdminPageHeader title={t("admin.sidebar.news")} onAdd={openCreate} />

      {isLoading && <LoadingState />}
      {isError && <ErrorState onRetry={() => refetch()} />}
      {!isLoading && !isError && data && (
        <DataTable columns={columns} rows={data} onEdit={openEdit} onDelete={setDeleteTarget} />
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? t("common.edit") : t("common.create")}
      >
        <form
          onSubmit={handleSubmit((values) => saveMutation.mutate({ ...values, imageId }))}
          className="flex flex-col gap-4"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input label={t("admin.form.titleEn")} error={errors.titleEn?.message} {...register("titleEn")} />
            <Input label={t("admin.form.titleAr")} error={errors.titleAr?.message} dir="rtl" {...register("titleAr")} />
          </div>
          <Textarea
            label={t("admin.form.contentEn")}
            error={errors.contentEn?.message}
            rows={6}
            {...register("contentEn")}
          />
          <Textarea
            label={t("admin.form.contentAr")}
            error={errors.contentAr?.message}
            dir="rtl"
            rows={6}
            {...register("contentAr")}
          />
          <Input
            type="number"
            min={0}
            step={1}
            label={t("admin.form.displayOrder")}
            hint={t("admin.form.displayOrderHint")}
            error={errors.displayOrder?.message}
            {...register("displayOrder", { valueAsNumber: true })}
          />
          <ImagePicker value={imageId} onChange={setImageId} />
          <Select label={t("common.status")} {...register("status")}>
            {NEWS_STATUSES.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </Select>

          <div className="mt-2 flex justify-end gap-3">
            <Button type="button" variant="ghost" onClick={() => setModalOpen(false)}>
              {t("common.cancel")}
            </Button>
            <Button type="submit" loading={saveMutation.isPending}>
              {t("common.save")}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        loading={deleteMutation.isPending}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => deleteTarget && deleteMutation.mutate(deleteTarget.id)}
      />
    </div>
  );
};
