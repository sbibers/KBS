import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  projectsApi,
  projectCategoriesApi,
  type ProjectPayload,
  type ProjectCategoryPayload,
} from "@/api/projects.api";
import type { Project, ProjectCategory } from "@/types/models";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { DataTable, type Column } from "@/components/admin/DataTable";
import { ImagePicker } from "@/components/admin/ImagePicker";
import { Modal } from "@/components/ui/Modal";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Input, Textarea, Select, Checkbox } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Card";
import { LoadingState, ErrorState } from "@/components/ui/States";
import { useToast } from "@/context/ToastContext";
import { useSeo } from "@/hooks/useSeo";
import { cn } from "@/utils/cn";

const projectSchema = (t: (key: string) => string) =>
  z.object({
    titleEn: z.string().min(1, t("common.requiredField")),
    titleAr: z.string().min(1, t("common.requiredField")),
    descriptionEn: z.string().min(1, t("common.requiredField")),
    descriptionAr: z.string().min(1, t("common.requiredField")),
    categoryId: z.number().int().positive(t("common.requiredField")),
    status: z.boolean(),
  });

type ProjectFormValues = z.infer<ReturnType<typeof projectSchema>>;

const categorySchema = (t: (key: string) => string) =>
  z.object({
    nameEn: z.string().min(1, t("common.requiredField")),
    nameAr: z.string().min(1, t("common.requiredField")),
  });

type CategoryFormValues = z.infer<ReturnType<typeof categorySchema>>;

export const AdminProjectsPage = () => {
  const { t } = useTranslation();
  useSeo(t("admin.sidebar.projects"));
  const { show } = useToast();
  const queryClient = useQueryClient();
  const [tab, setTab] = useState<"projects" | "categories">("projects");

  const { data: projects, isLoading, isError, refetch } = useQuery({
    queryKey: ["projects"],
    queryFn: projectsApi.list,
  });
  const { data: categories } = useQuery({ queryKey: ["project-categories"], queryFn: projectCategoriesApi.list });

  // --- Projects CRUD ---
  const [projectModalOpen, setProjectModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [imageId, setImageId] = useState<number | undefined>(undefined);
  const [deleteProjectTarget, setDeleteProjectTarget] = useState<Project | null>(null);

  const pSchema = projectSchema(t);
  const {
    register: registerProject,
    handleSubmit: handleProjectSubmit,
    reset: resetProject,
    formState: { errors: projectErrors },
  } = useForm<ProjectFormValues>({ resolver: zodResolver(pSchema) });

  const openCreateProject = () => {
    setEditingProject(null);
    setImageId(undefined);
    resetProject({ titleEn: "", titleAr: "", descriptionEn: "", descriptionAr: "", categoryId: categories?.[0]?.id ?? 0, status: true });
    setProjectModalOpen(true);
  };

  const openEditProject = (project: Project) => {
    setEditingProject(project);
    setImageId(project.imageId ?? undefined);
    resetProject({
      titleEn: project.titleEn,
      titleAr: project.titleAr,
      descriptionEn: project.descriptionEn,
      descriptionAr: project.descriptionAr,
      categoryId: project.categoryId,
      status: project.status,
    });
    setProjectModalOpen(true);
  };

  const saveProjectMutation = useMutation({
    mutationFn: (values: ProjectPayload) =>
      editingProject ? projectsApi.update(editingProject.id, values) : projectsApi.create(values),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["projects"] });
      show(t("common.success"), "success");
      setProjectModalOpen(false);
    },
    onError: (error: { message: string }) => show(error.message, "error"),
  });

  const deleteProjectMutation = useMutation({
    mutationFn: (id: number) => projectsApi.remove(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["projects"] });
      show(t("common.success"), "success");
      setDeleteProjectTarget(null);
    },
    onError: (error: { message: string }) => show(error.message, "error"),
  });

  // --- Categories CRUD ---
  const [categoryModalOpen, setCategoryModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<ProjectCategory | null>(null);
  const [deleteCategoryTarget, setDeleteCategoryTarget] = useState<ProjectCategory | null>(null);

  const cSchema = categorySchema(t);
  const {
    register: registerCategory,
    handleSubmit: handleCategorySubmit,
    reset: resetCategory,
    formState: { errors: categoryErrors },
  } = useForm<CategoryFormValues>({ resolver: zodResolver(cSchema) });

  const openCreateCategory = () => {
    setEditingCategory(null);
    resetCategory({ nameEn: "", nameAr: "" });
    setCategoryModalOpen(true);
  };

  const openEditCategory = (category: ProjectCategory) => {
    setEditingCategory(category);
    resetCategory({ nameEn: category.nameEn, nameAr: category.nameAr });
    setCategoryModalOpen(true);
  };

  const saveCategoryMutation = useMutation({
    mutationFn: (values: ProjectCategoryPayload) =>
      editingCategory ? projectCategoriesApi.update(editingCategory.id, values) : projectCategoriesApi.create(values),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["project-categories"] });
      show(t("common.success"), "success");
      setCategoryModalOpen(false);
    },
    onError: (error: { message: string }) => show(error.message, "error"),
  });

  const deleteCategoryMutation = useMutation({
    mutationFn: (id: number) => projectCategoriesApi.remove(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["project-categories"] });
      show(t("common.success"), "success");
      setDeleteCategoryTarget(null);
    },
    onError: (error: { message: string }) => show(error.message, "error"),
  });

  const projectColumns: Column<Project>[] = [
    { header: t("admin.table.title"), key: "titleEn", render: (row) => row.titleEn },
    {
      header: t("projects.category"),
      key: "category",
      render: (row) => categories?.find((c) => c.id === row.categoryId)?.nameEn ?? "—",
    },
    {
      header: t("common.status"),
      key: "status",
      render: (row) => (
        <Badge tone={row.status ? "success" : "neutral"}>{row.status ? t("common.active") : t("common.inactive")}</Badge>
      ),
    },
  ];

  const categoryColumns: Column<ProjectCategory>[] = [
    { header: t("admin.form.nameEn"), key: "nameEn", render: (row) => row.nameEn },
    { header: t("admin.form.nameAr"), key: "nameAr", render: (row) => row.nameAr },
  ];

  return (
    <div>
      <AdminPageHeader
        title={t("admin.sidebar.projects")}
        onAdd={tab === "projects" ? openCreateProject : openCreateCategory}
      >
        <div className="flex rounded-full bg-space-800/6 p-1">
          {(["projects", "categories"] as const).map((key) => (
            <button
              key={key}
              onClick={() => setTab(key)}
              className={cn(
                "rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors",
                tab === key ? "bg-white text-space-900 shadow-sm" : "text-space-800/55"
              )}
            >
              {t(`admin.sidebar.${key === "projects" ? "projects" : "categories"}`)}
            </button>
          ))}
        </div>
      </AdminPageHeader>

      {isLoading && <LoadingState />}
      {isError && <ErrorState onRetry={() => refetch()} />}

      {!isLoading && !isError && tab === "projects" && projects && (
        <DataTable columns={projectColumns} rows={projects} onEdit={openEditProject} onDelete={setDeleteProjectTarget} />
      )}

      {!isLoading && !isError && tab === "categories" && categories && (
        <DataTable columns={categoryColumns} rows={categories} onEdit={openEditCategory} onDelete={setDeleteCategoryTarget} />
      )}

      {/* Project modal */}
      <Modal
        open={projectModalOpen}
        onClose={() => setProjectModalOpen(false)}
        title={editingProject ? t("common.edit") : t("common.create")}
      >
        <form
          onSubmit={handleProjectSubmit((values) => saveProjectMutation.mutate({ ...values, imageId }))}
          className="flex flex-col gap-4"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input label={t("admin.form.titleEn")} error={projectErrors.titleEn?.message} {...registerProject("titleEn")} />
            <Input
              label={t("admin.form.titleAr")}
              error={projectErrors.titleAr?.message}
              dir="rtl"
              {...registerProject("titleAr")}
            />
          </div>
          <Textarea
            label={t("admin.form.descriptionEn")}
            error={projectErrors.descriptionEn?.message}
            {...registerProject("descriptionEn")}
          />
          <Textarea
            label={t("admin.form.descriptionAr")}
            error={projectErrors.descriptionAr?.message}
            dir="rtl"
            {...registerProject("descriptionAr")}
          />
          <Select
            label={t("admin.form.category")}
            error={projectErrors.categoryId?.message}
            {...registerProject("categoryId", { valueAsNumber: true })}
          >
            {categories?.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.nameEn}
              </option>
            ))}
          </Select>
          <ImagePicker value={imageId} onChange={setImageId} />
          <Checkbox label={t("admin.form.status")} {...registerProject("status")} />

          <div className="mt-2 flex justify-end gap-3">
            <Button type="button" variant="ghost" onClick={() => setProjectModalOpen(false)}>
              {t("common.cancel")}
            </Button>
            <Button type="submit" loading={saveProjectMutation.isPending}>
              {t("common.save")}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deleteProjectTarget}
        loading={deleteProjectMutation.isPending}
        onCancel={() => setDeleteProjectTarget(null)}
        onConfirm={() => deleteProjectTarget && deleteProjectMutation.mutate(deleteProjectTarget.id)}
      />

      {/* Category modal */}
      <Modal
        open={categoryModalOpen}
        onClose={() => setCategoryModalOpen(false)}
        title={editingCategory ? t("common.edit") : t("common.create")}
        maxWidth="max-w-md"
      >
        <form
          onSubmit={handleCategorySubmit((values) => saveCategoryMutation.mutate(values))}
          className="flex flex-col gap-4"
        >
          <Input label={t("admin.form.nameEn")} error={categoryErrors.nameEn?.message} {...registerCategory("nameEn")} />
          <Input
            label={t("admin.form.nameAr")}
            error={categoryErrors.nameAr?.message}
            dir="rtl"
            {...registerCategory("nameAr")}
          />
          <div className="mt-2 flex justify-end gap-3">
            <Button type="button" variant="ghost" onClick={() => setCategoryModalOpen(false)}>
              {t("common.cancel")}
            </Button>
            <Button type="submit" loading={saveCategoryMutation.isPending}>
              {t("common.save")}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deleteCategoryTarget}
        loading={deleteCategoryMutation.isPending}
        onCancel={() => setDeleteCategoryTarget(null)}
        onConfirm={() => deleteCategoryTarget && deleteCategoryMutation.mutate(deleteCategoryTarget.id)}
      />
    </div>
  );
};
