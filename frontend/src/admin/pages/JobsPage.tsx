import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { jobsApi, type JobPayload } from "@/api/jobs.api";
import type { Job } from "@/types/models";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { DataTable, type Column } from "@/components/admin/DataTable";
import { Modal } from "@/components/ui/Modal";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Input, Textarea, Select } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Card";
import { LoadingState, ErrorState } from "@/components/ui/States";
import { useToast } from "@/context/ToastContext";
import { useSeo } from "@/hooks/useSeo";

const JOB_STATUSES = ["OPEN", "CLOSED"] as const;

const buildSchema = (t: (key: string) => string) =>
  z.object({
    titleEn: z.string().min(1, t("common.requiredField")),
    titleAr: z.string().min(1, t("common.requiredField")),
    descriptionEn: z.string().min(1, t("common.requiredField")),
    descriptionAr: z.string().min(1, t("common.requiredField")),
    location: z.string().optional(),
    employmentType: z.string().optional(),
    displayOrder: z.number().int().min(0, t("common.requiredField")),
    status: z.enum(JOB_STATUSES),
  });

type FormValues = z.infer<ReturnType<typeof buildSchema>>;

export const AdminJobsPage = () => {
  const { t } = useTranslation();
  useSeo(t("admin.sidebar.jobs"));
  const { show } = useToast();
  const queryClient = useQueryClient();

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Job | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Job | null>(null);

  const { data, isLoading, isError, refetch } = useQuery({ queryKey: ["jobs"], queryFn: jobsApi.list });

  const schema = buildSchema(t);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormValues>({ resolver: zodResolver(schema), defaultValues: { status: "OPEN" } });

  const openCreate = () => {
    setEditing(null);
    const nextDisplayOrder = data && data.length > 0
      ? Math.max(...data.map((job) => job.displayOrder), -1) + 1
      : 0;
    reset({
      titleEn: "",
      titleAr: "",
      descriptionEn: "",
      descriptionAr: "",
      location: "",
      employmentType: "",
      displayOrder: nextDisplayOrder,
      status: "OPEN",
    });
    setModalOpen(true);
  };

  const openEdit = (job: Job) => {
    setEditing(job);
    reset({
      titleEn: job.titleEn,
      titleAr: job.titleAr,
      descriptionEn: job.descriptionEn,
      descriptionAr: job.descriptionAr,
      location: job.location ?? "",
      employmentType: job.employmentType ?? "",
      displayOrder: job.displayOrder,
      status: job.status,
    });
    setModalOpen(true);
  };

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ["jobs"] });

  const saveMutation = useMutation({
    mutationFn: (values: JobPayload) => (editing ? jobsApi.update(editing.id, values) : jobsApi.create(values)),
    onSuccess: () => {
      invalidate();
      show(t("common.success"), "success");
      setModalOpen(false);
    },
    onError: (error: { message: string }) => show(error.message, "error"),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => jobsApi.remove(id),
    onSuccess: () => {
      invalidate();
      show(t("common.success"), "success");
      setDeleteTarget(null);
    },
    onError: (error: { message: string }) => show(error.message, "error"),
  });

  const columns: Column<Job>[] = [
    { header: t("admin.table.title"), key: "titleEn", render: (row) => row.titleEn },
    { header: t("careers.location"), key: "location", render: (row) => row.location ?? "—" },
    { header: t("admin.form.displayOrder"), key: "displayOrder", render: (row) => row.displayOrder },
    {
      header: t("common.status"),
      key: "status",
      render: (row) => <Badge tone={row.status === "OPEN" ? "success" : "neutral"}>{row.status}</Badge>,
    },
  ];

  return (
    <div>
      <AdminPageHeader title={t("admin.sidebar.jobs")} onAdd={openCreate} />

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
          onSubmit={handleSubmit((values) => saveMutation.mutate(values))}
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
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input label={t("admin.form.location")} {...register("location")} />
            <Input label={t("admin.form.employmentType")} {...register("employmentType")} />
          </div>
          <Input
            type="number"
            min={0}
            step={1}
            label={t("admin.form.displayOrder")}
            hint={t("admin.form.displayOrderHint")}
            error={errors.displayOrder?.message}
            {...register("displayOrder", { valueAsNumber: true })}
          />
          <Select label={t("common.status")} {...register("status")}>
            {JOB_STATUSES.map((status) => (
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
