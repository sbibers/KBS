import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useFieldArray, useForm } from "react-hook-form";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, Trash2 } from "lucide-react";
import { aboutApi, type AboutPagePayload, type EmployeePayload } from "@/api/about.api";
import type { Employee } from "@/types/models";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { DataTable, type Column } from "@/components/admin/DataTable";
import { ImagePicker } from "@/components/admin/ImagePicker";
import { Card, Badge } from "@/components/ui/Card";
import { Modal } from "@/components/ui/Modal";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Button } from "@/components/ui/Button";
import { Checkbox, Input, Textarea } from "@/components/ui/Field";
import { ErrorState, LoadingState } from "@/components/ui/States";
import { useToast } from "@/context/ToastContext";
import { useSeo } from "@/hooks/useSeo";

const buildAboutSchema = (t: (key: string) => string) =>
  z.object({
    aboutTextEn: z.string().trim().min(1, t("common.requiredField")),
    aboutTextAr: z.string().trim().min(1, t("common.requiredField")),
    whyKbs: z
      .array(
        z.object({
          en: z.string().trim().min(1, t("common.requiredField")),
          ar: z.string().trim().min(1, t("common.requiredField")),
        })
      )
      .min(1),
  });

const buildEmployeeSchema = (t: (key: string) => string) =>
  z.object({
    nameEn: z.string().trim().min(1, t("common.requiredField")),
    nameAr: z.string().trim().min(1, t("common.requiredField")),
    positionEn: z.string().trim().min(1, t("common.requiredField")),
    positionAr: z.string().trim().min(1, t("common.requiredField")),
    biographyEn: z.string().trim().min(1, t("common.requiredField")),
    biographyAr: z.string().trim().min(1, t("common.requiredField")),
    displayOrder: z.number().int().min(0, t("common.requiredField")),
    isPublished: z.boolean(),
  });

type AboutFormValues = z.infer<ReturnType<typeof buildAboutSchema>>;
type EmployeeFormValues = z.infer<ReturnType<typeof buildEmployeeSchema>>;

export const AdminAboutPage = () => {
  const { t } = useTranslation();
  useSeo(t("admin.about.title"));
  const { show } = useToast();
  const queryClient = useQueryClient();

  const [employeeModalOpen, setEmployeeModalOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
  const [employeeImageId, setEmployeeImageId] = useState<number | null | undefined>(undefined);
  const [deleteTarget, setDeleteTarget] = useState<Employee | null>(null);

  const { data, isLoading, isError, refetch } = useQuery({ queryKey: ["about"], queryFn: aboutApi.get });

  const aboutSchema = buildAboutSchema(t);
  const {
    control,
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<AboutFormValues>({
    resolver: zodResolver(aboutSchema),
    defaultValues: { aboutTextEn: "", aboutTextAr: "", whyKbs: [{ en: "", ar: "" }] },
  });
  const { fields, append, remove } = useFieldArray({ control, name: "whyKbs" });

  const employeeSchema = buildEmployeeSchema(t);
  const {
    register: registerEmployee,
    handleSubmit: handleEmployeeSubmit,
    reset: resetEmployee,
    formState: { errors: employeeErrors },
  } = useForm<EmployeeFormValues>({
    resolver: zodResolver(employeeSchema),
    defaultValues: { displayOrder: 0, isPublished: true },
  });

  useEffect(() => {
    if (data) {
      reset({
        aboutTextEn: data.aboutTextEn,
        aboutTextAr: data.aboutTextAr,
        whyKbs: data.whyKbs,
      });
    }
  }, [data, reset]);

  const saveAboutMutation = useMutation({
    mutationFn: (payload: AboutPagePayload) => aboutApi.update(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["about"] });
      show(t("common.success"), "success");
    },
    onError: (error: { message: string }) => show(error.message, "error"),
  });

  const saveEmployeeMutation = useMutation({
    mutationFn: (payload: EmployeePayload) =>
      editingEmployee ? aboutApi.updateEmployee(editingEmployee.id, payload) : aboutApi.createEmployee(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["about"] });
      show(t("common.success"), "success");
      setEmployeeModalOpen(false);
    },
    onError: (error: { message: string }) => show(error.message, "error"),
  });

  const deleteEmployeeMutation = useMutation({
    mutationFn: (id: number) => aboutApi.removeEmployee(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["about"] });
      show(t("common.success"), "success");
      setDeleteTarget(null);
    },
    onError: (error: { message: string }) => show(error.message, "error"),
  });

  const openCreateEmployee = () => {
    setEditingEmployee(null);
    setEmployeeImageId(undefined);
    resetEmployee({
      nameEn: "",
      nameAr: "",
      positionEn: "",
      positionAr: "",
      biographyEn: "",
      biographyAr: "",
      displayOrder: 0,
      isPublished: true,
    });
    setEmployeeModalOpen(true);
  };

  const openEditEmployee = (employee: Employee) => {
    setEditingEmployee(employee);
    setEmployeeImageId(employee.imageId ?? null);
    resetEmployee({
      nameEn: employee.nameEn,
      nameAr: employee.nameAr,
      positionEn: employee.positionEn,
      positionAr: employee.positionAr,
      biographyEn: employee.biographyEn,
      biographyAr: employee.biographyAr,
      displayOrder: employee.displayOrder,
      isPublished: employee.isPublished,
    });
    setEmployeeModalOpen(true);
  };

  const employeeColumns: Column<Employee>[] = [
    { header: t("admin.about.nameEn"), key: "nameEn", render: (employee) => employee.nameEn },
    { header: t("admin.about.positionEn"), key: "positionEn", render: (employee) => employee.positionEn },
    { header: t("admin.about.displayOrder"), key: "displayOrder", render: (employee) => employee.displayOrder },
    {
      header: t("admin.about.visibility"),
      key: "isPublished",
      render: (employee) => (
        <Badge tone={employee.isPublished ? "success" : "neutral"}>
          {employee.isPublished ? t("admin.about.published") : t("admin.about.hidden")}
        </Badge>
      ),
    },
  ];

  if (isLoading) return <LoadingState />;
  if (isError || !data) return <ErrorState onRetry={() => refetch()} />;

  return (
    <div>
      <AdminPageHeader title={t("admin.about.title")} onAdd={openCreateEmployee} />

      <Card className="max-w-4xl p-6 sm:p-8">
        <div className="mb-6">
          <h2 className="text-xl font-bold text-space-900">{t("admin.about.companyInformation")}</h2>
          <p className="mt-1 text-sm text-space-800/55">{t("admin.about.aboutText")}</p>
        </div>

        <form
          onSubmit={handleSubmit((values) =>
            saveAboutMutation.mutate({
              aboutTextEn: values.aboutTextEn,
              aboutTextAr: values.aboutTextAr,
              whyKbs: values.whyKbs,
            })
          )}
          className="flex flex-col gap-5"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Textarea
              label={t("admin.about.aboutTextEn")}
              rows={9}
              error={errors.aboutTextEn?.message}
              {...register("aboutTextEn")}
            />
            <Textarea
              label={t("admin.about.aboutTextAr")}
              rows={9}
              dir="rtl"
              error={errors.aboutTextAr?.message}
              {...register("aboutTextAr")}
            />
          </div>

          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-semibold text-space-800">{t("admin.about.whyKbs")}</h3>
                {errors.whyKbs?.root?.message && <p className="mt-1 text-xs text-red-600">{errors.whyKbs.root.message}</p>}
              </div>
              <Button type="button" size="sm" variant="outline" onClick={() => append({ en: "", ar: "" })}>
                <Plus size={15} />
                {t("admin.about.addPoint")}
              </Button>
            </div>

            {fields.map((field, index) => (
              <div key={field.id} className="flex items-start gap-2">
                <div className="grid flex-1 grid-cols-1 gap-2 sm:grid-cols-2">
                  <Input
                    label={t("admin.about.pointEn")}
                    aria-label={`${t("admin.about.pointEn")} ${index + 1}`}
                    error={errors.whyKbs?.[index]?.en?.message}
                    {...register(`whyKbs.${index}.en`)}
                  />
                  <Input
                    label={t("admin.about.pointAr")}
                    dir="rtl"
                    aria-label={`${t("admin.about.pointAr")} ${index + 1}`}
                    error={errors.whyKbs?.[index]?.ar?.message}
                    {...register(`whyKbs.${index}.ar`)}
                  />
                </div>
                <button
                  type="button"
                  disabled={fields.length === 1}
                  onClick={() => remove(index)}
                  className="mt-1.5 rounded-lg p-2 text-space-800/45 hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-30"
                  aria-label={t("admin.about.removePoint")}
                >
                  <Trash2 size={17} />
                </button>
              </div>
            ))}
          </div>

          <Button type="submit" loading={saveAboutMutation.isPending} className="self-start">
            {saveAboutMutation.isPending ? t("common.saving") : t("common.save")}
          </Button>
        </form>
      </Card>

      <section className="mt-10">
        <div className="mb-5 flex items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-space-900">{t("admin.about.team")}</h2>
            <p className="mt-1 text-sm text-space-800/55">{t("admin.about.photo")}</p>
          </div>
          <Button size="sm" onClick={openCreateEmployee}>
            <Plus size={16} />
            {t("admin.about.addEmployee")}
          </Button>
        </div>
        <DataTable
          columns={employeeColumns}
          rows={data.employees}
          onEdit={openEditEmployee}
          onDelete={setDeleteTarget}
          emptyLabel={t("admin.about.noEmployees")}
        />
      </section>

      <Modal
        open={employeeModalOpen}
        onClose={() => setEmployeeModalOpen(false)}
        title={editingEmployee ? t("common.edit") : t("admin.about.addEmployee")}
      >
        <form
          onSubmit={handleEmployeeSubmit((values) =>
            saveEmployeeMutation.mutate({ ...values, imageId: employeeImageId })
          )}
          className="flex flex-col gap-4"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input label={t("admin.about.nameEn")} error={employeeErrors.nameEn?.message} {...registerEmployee("nameEn")} />
            <Input
              label={t("admin.about.nameAr")}
              dir="rtl"
              error={employeeErrors.nameAr?.message}
              {...registerEmployee("nameAr")}
            />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label={t("admin.about.positionEn")}
              error={employeeErrors.positionEn?.message}
              {...registerEmployee("positionEn")}
            />
            <Input
              label={t("admin.about.positionAr")}
              dir="rtl"
              error={employeeErrors.positionAr?.message}
              {...registerEmployee("positionAr")}
            />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Textarea
              label={t("admin.about.biographyEn")}
              rows={5}
              error={employeeErrors.biographyEn?.message}
              {...registerEmployee("biographyEn")}
            />
            <Textarea
              label={t("admin.about.biographyAr")}
              rows={5}
              dir="rtl"
              error={employeeErrors.biographyAr?.message}
              {...registerEmployee("biographyAr")}
            />
          </div>
          <Input
            type="number"
            min={0}
            label={t("admin.about.displayOrder")}
            error={employeeErrors.displayOrder?.message}
            {...registerEmployee("displayOrder", { valueAsNumber: true })}
          />
          <ImagePicker value={employeeImageId} onChange={setEmployeeImageId} />
          <Checkbox label={t("admin.about.published")} {...registerEmployee("isPublished")} />

          <div className="mt-2 flex justify-end gap-3">
            <Button type="button" variant="ghost" onClick={() => setEmployeeModalOpen(false)}>
              {t("common.cancel")}
            </Button>
            <Button type="submit" loading={saveEmployeeMutation.isPending}>
              {t("common.save")}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        loading={deleteEmployeeMutation.isPending}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => deleteTarget && deleteEmployeeMutation.mutate(deleteTarget.id)}
      />
    </div>
  );
};
