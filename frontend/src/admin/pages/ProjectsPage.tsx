import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { projectsApi, type ProjectPayload } from "@/api/projects.api";
import type { Project } from "@/types/models";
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

const projectSchema = (t: (key: string) => string) =>
  z.object({
    titleEn: z.string().min(1, t("common.requiredField")),
    titleAr: z.string().min(1, t("common.requiredField")),
    descriptionEn: z.string().min(1, t("common.requiredField")),
    descriptionAr: z.string().min(1, t("common.requiredField")),
    categoryEn: z.string().min(1, t("common.requiredField")),
    categoryAr: z.string().min(1, t("common.requiredField")),
    displayOrder: z.number().int().min(0, t("common.requiredField")),
    status: z.boolean(),
  });

type ProjectFormValues = z.infer<ReturnType<typeof projectSchema>>;

export const AdminProjectsPage = () => {
  const { t } = useTranslation();
  useSeo(t("admin.sidebar.projects"));
  const { show } = useToast();
  const queryClient = useQueryClient();

  const { data: projects, isLoading, isError, refetch } = useQuery({
    queryKey: ["projects"],
    queryFn: projectsApi.list,
  });

  const [projectModalOpen, setProjectModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [imageId, setImageId] = useState<number | null | undefined>(undefined);
  const [deleteProjectTarget, setDeleteProjectTarget] = useState<Project | null>(null);

  const schema = projectSchema(t);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ProjectFormValues>({ resolver: zodResolver(schema) });

  const openCreate = () => {
    setEditingProject(null);
    setImageId(undefined);
    const nextDisplayOrder = projects && projects.length > 0
      ? Math.max(...projects.map((project) => project.displayOrder), -1) + 1
      : 0;
    reset({
      titleEn: "",
      titleAr: "",
      descriptionEn: "",
      descriptionAr: "",
      categoryEn: "",
      categoryAr: "",
      displayOrder: nextDisplayOrder,
      status: true,
    });
    setProjectModalOpen(true);
  };

  const openEdit = (project: Project) => {
    setEditingProject(project);
    setImageId(project.imageId ?? null);
    reset({
      titleEn: project.titleEn,
      titleAr: project.titleAr,
      descriptionEn: project.descriptionEn,
      descriptionAr: project.descriptionAr,
      categoryEn: project.categoryEn,
      categoryAr: project.categoryAr,
      displayOrder: project.displayOrder,
      status: project.status,
    });
    setProjectModalOpen(true);
  };

  const saveMutation = useMutation({
    mutationFn: (values: ProjectPayload) =>
      editingProject ? projectsApi.update(editingProject.id, values) : projectsApi.create(values),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["projects"] });
      show(t("common.success"), "success");
      setProjectModalOpen(false);
    },
    onError: (error: { message: string }) => show(error.message, "error"),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => projectsApi.remove(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["projects"] });
      show(t("common.success"), "success");
      setDeleteProjectTarget(null);
    },
    onError: (error: { message: string }) => show(error.message, "error"),
  });

  const columns: Column<Project>[] = [
    { header: t("admin.table.title"), key: "titleEn", render: (row) => row.titleEn },
    { header: t("projects.category"), key: "category", render: (row) => row.categoryEn },
    { header: t("admin.form.displayOrder"), key: "displayOrder", render: (row) => row.displayOrder },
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
      <AdminPageHeader title={t("admin.sidebar.projects")} onAdd={openCreate} />

      {isLoading && <LoadingState />}
      {isError && <ErrorState onRetry={() => refetch()} />}

      {!isLoading && !isError && projects && (
        <DataTable columns={columns} rows={projects} onEdit={openEdit} onDelete={setDeleteProjectTarget} />
      )}

      <Modal
        open={projectModalOpen}
        onClose={() => setProjectModalOpen(false)}
        title={editingProject ? t("common.edit") : t("common.create")}
      >
        <form
          onSubmit={handleSubmit((values) => saveMutation.mutate({ ...values, imageId }))}
          className="flex flex-col gap-4"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input label={t("admin.form.titleEn")} error={errors.titleEn?.message} {...register("titleEn")} />
            <Input
              label={t("admin.form.titleAr")}
              error={errors.titleAr?.message}
              dir="rtl"
              {...register("titleAr")}
            />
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
            <Input
              label={t("admin.form.category")}
              error={errors.categoryEn?.message}
              {...register("categoryEn")}
            />
            <Input
              label={t("admin.form.categoryAr")}
              error={errors.categoryAr?.message}
              dir="rtl"
              {...register("categoryAr")}
            />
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
          <ImagePicker value={imageId} onChange={setImageId} />
          <Checkbox label={t("admin.form.status")} {...register("status")} />

          <div className="mt-2 flex justify-end gap-3">
            <Button type="button" variant="ghost" onClick={() => setProjectModalOpen(false)}>
              {t("common.cancel")}
            </Button>
            <Button type="submit" loading={saveMutation.isPending}>
              {t("common.save")}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deleteProjectTarget}
        loading={deleteMutation.isPending}
        onCancel={() => setDeleteProjectTarget(null)}
        onConfirm={() => deleteProjectTarget && deleteMutation.mutate(deleteProjectTarget.id)}
      />
    </div>
  );
};
