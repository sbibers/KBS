import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { servicesApi, type ServicePayload } from "@/api/services.api";
import type { Service } from "@/types/models";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { DataTable, type Column } from "@/components/admin/DataTable";
import { ImagePicker } from "@/components/admin/ImagePicker";
import { Modal } from "@/components/ui/Modal";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Input, Textarea, Checkbox } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Card";
import { LoadingState, ErrorState } from "@/components/ui/States";
import { useToast } from "@/context/ToastContext";
import { useSeo } from "@/hooks/useSeo";

const buildSchema = (t: (key: string) => string) =>
  z.object({
    titleEn: z.string().min(1, t("common.requiredField")),
    titleAr: z.string().min(1, t("common.requiredField")),
    descriptionEn: z.string().min(1, t("common.requiredField")),
    descriptionAr: z.string().min(1, t("common.requiredField")),
    status: z.boolean(),
  });

type FormValues = z.infer<ReturnType<typeof buildSchema>>;

export const AdminServicesPage = () => {
  const { t } = useTranslation();
  useSeo(t("admin.sidebar.services"));
  const { show } = useToast();
  const queryClient = useQueryClient();

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Service | null>(null);
  const [imageId, setImageId] = useState<number | null | undefined>(undefined);
  const [deleteTarget, setDeleteTarget] = useState<Service | null>(null);

  const { data, isLoading, isError, refetch } = useQuery({ queryKey: ["services"], queryFn: servicesApi.list });

  const schema = buildSchema(t);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormValues>({ resolver: zodResolver(schema), defaultValues: { status: true } });

  const openCreate = () => {
    setEditing(null);
    setImageId(undefined);
    reset({ titleEn: "", titleAr: "", descriptionEn: "", descriptionAr: "", status: true });
    setModalOpen(true);
  };

  const openEdit = (service: Service) => {
    setEditing(service);
    setImageId(service.imageId ?? null);
    reset({
      titleEn: service.titleEn,
      titleAr: service.titleAr,
      descriptionEn: service.descriptionEn,
      descriptionAr: service.descriptionAr,
      status: service.status,
    });
    setModalOpen(true);
  };

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ["services"] });

  const saveMutation = useMutation({
    mutationFn: (values: ServicePayload) =>
      editing ? servicesApi.update(editing.id, values) : servicesApi.create(values),
    onSuccess: () => {
      invalidate();
      show(t("common.success"), "success");
      setModalOpen(false);
    },
    onError: (error: { message: string }) => show(error.message, "error"),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => servicesApi.remove(id),
    onSuccess: () => {
      invalidate();
      show(t("common.success"), "success");
      setDeleteTarget(null);
    },
    onError: (error: { message: string }) => show(error.message, "error"),
  });

  const columns: Column<Service>[] = [
    { header: t("admin.table.title"), key: "titleEn", render: (row) => row.titleEn },
    { header: t("admin.table.titleAr"), key: "titleAr", render: (row) => row.titleAr },
    {
      header: t("common.status"),
      key: "status",
      render: (row) => (
        <Badge tone={row.status ? "success" : "neutral"}>{row.status ? t("common.active") : t("common.inactive")}</Badge>
      ),
    },
  ];

  return (
    <div>
      <AdminPageHeader title={t("admin.sidebar.services")} onAdd={openCreate} />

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
          onSubmit={handleSubmit((values) =>
            saveMutation.mutate({ ...values, imageId } as ServicePayload)
          )}
          className="flex flex-col gap-4"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input label={t("admin.form.titleEn")} error={errors.titleEn?.message} {...register("titleEn")} />
            <Input label={t("admin.form.titleAr")} error={errors.titleAr?.message} dir="rtl" {...register("titleAr")} />
          </div>
          <Textarea
            label={t("admin.form.descriptionEn")}
            error={errors.descriptionEn?.message}
            {...register("descriptionEn")}
          />
          <Textarea
            label={t("admin.form.descriptionAr")}
            error={errors.descriptionAr?.message}
            dir="rtl"
            {...register("descriptionAr")}
          />
          <ImagePicker value={imageId} onChange={setImageId} />
          <Checkbox label={t("admin.form.status")} {...register("status")} />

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
