import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useFieldArray, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Plus, Trash2 } from "lucide-react";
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
import { getServiceDetails, splitServiceDetails } from "@/utils/serviceDetails";

const buildSchema = (t: (key: string) => string) =>
  z.object({
    slug: z
      .string()
      .trim()
      .toLowerCase()
      .max(120)
      .refine((value) => value === "" || (/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value) && !/^\d+$/.test(value)), t("admin.form.slugInvalid")),
    titleEn: z.string().min(1, t("common.requiredField")),
    titleAr: z.string().min(1, t("common.requiredField")),
    descriptionEn: z.string().min(1, t("common.requiredField")),
    descriptionAr: z.string().min(1, t("common.requiredField")),
    details: z
      .array(
        z.object({
          en: z.string().trim().min(1, t("common.requiredField")),
          ar: z.string().trim().min(1, t("common.requiredField")),
        })
      )
      .min(1),
    displayOrder: z.number().int().min(0, t("common.requiredField")),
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
    control,
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormValues>({ resolver: zodResolver(schema), defaultValues: { status: true } });
  const { fields: detailFields, append: appendDetail, remove: removeDetail } = useFieldArray({
    control,
    name: "details",
  });

  const detailsForForm = (service: Service) => {
    const detailsEn = splitServiceDetails(service.detailsEn);
    const detailsAr = splitServiceDetails(service.detailsAr);
    const fallbackEn = detailsEn.length > 0 ? detailsEn : getServiceDetails(service, "en");
    const fallbackAr = detailsAr.length > 0 ? detailsAr : getServiceDetails(service, "ar");
    const count = Math.max(fallbackEn.length, fallbackAr.length, 1);

    return Array.from({ length: count }, (_, index) => ({
      en: fallbackEn[index] ?? "",
      ar: fallbackAr[index] ?? "",
    }));
  };

  const openCreate = () => {
    setEditing(null);
    setImageId(undefined);
    const nextDisplayOrder = data && data.length > 0
      ? Math.max(...data.map((service) => service.displayOrder), -1) + 1
      : 0;
    reset({
      slug: "",
      titleEn: "",
      titleAr: "",
      descriptionEn: "",
      descriptionAr: "",
      details: [{ en: "", ar: "" }],
      displayOrder: nextDisplayOrder,
      status: true,
    });
    setModalOpen(true);
  };

  const openEdit = (service: Service) => {
    setEditing(service);
    setImageId(service.imageId ?? null);
    reset({
      slug: service.slug ?? "",
      titleEn: service.titleEn,
      titleAr: service.titleAr,
      descriptionEn: service.descriptionEn,
      descriptionAr: service.descriptionAr,
      details: detailsForForm(service),
      displayOrder: service.displayOrder,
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
    { header: t("admin.form.slug"), key: "slug", render: (row) => <span dir="ltr">{row.slug ?? "—"}</span> },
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
            saveMutation.mutate({
              // Empty slug: the server generates one from the English name.
              slug: values.slug || null,
              titleEn: values.titleEn,
              titleAr: values.titleAr,
              descriptionEn: values.descriptionEn,
              descriptionAr: values.descriptionAr,
              detailsEn: values.details.map((detail) => detail.en.trim()).join("\n"),
              detailsAr: values.details.map((detail) => detail.ar.trim()).join("\n"),
              displayOrder: values.displayOrder,
              status: values.status,
              imageId,
            } as ServicePayload)
          )}
          className="flex flex-col gap-4"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input label={t("admin.form.serviceNameEn")} error={errors.titleEn?.message} {...register("titleEn")} />
            <Input label={t("admin.form.serviceNameAr")} error={errors.titleAr?.message} dir="rtl" {...register("titleAr")} />
          </div>
          <Input
            label={t("admin.form.slug")}
            hint={t("admin.form.slugHint")}
            error={errors.slug?.message}
            dir="ltr"
            placeholder="tax-advisory"
            {...register("slug")}
          />
          <Textarea
            label={t("admin.form.serviceDescriptionEn")}
            error={errors.descriptionEn?.message}
            {...register("descriptionEn")}
          />
          <Textarea
            label={t("admin.form.serviceDescriptionAr")}
            error={errors.descriptionAr?.message}
            dir="rtl"
            {...register("descriptionAr")}
          />
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-semibold text-space-800">{t("admin.form.detailsPoints")}</h3>
                <p className="mt-1 text-xs text-space-800/55">{t("admin.form.detailsHint")}</p>
              </div>
              <Button type="button" size="sm" variant="outline" onClick={() => appendDetail({ en: "", ar: "" })}>
                <Plus size={15} />
                {t("admin.form.addDetailPoint")}
              </Button>
            </div>

            {detailFields.map((field, index) => (
              <div key={field.id} className="flex items-start gap-2">
                <span className="mt-3 w-6 shrink-0 text-sm font-bold text-green-700">{index + 1}.</span>
                <div className="grid flex-1 grid-cols-1 gap-2 sm:grid-cols-2">
                  <Input
                    label={`${t("admin.form.detailPointEn")} ${index + 1}`}
                    error={errors.details?.[index]?.en?.message}
                    {...register(`details.${index}.en`)}
                  />
                  <Input
                    label={`${t("admin.form.detailPointAr")} ${index + 1}`}
                    dir="rtl"
                    error={errors.details?.[index]?.ar?.message}
                    {...register(`details.${index}.ar`)}
                  />
                </div>
                <button
                  type="button"
                  disabled={detailFields.length === 1}
                  onClick={() => removeDetail(index)}
                  className="mt-1.5 rounded-lg p-2 text-space-800/45 hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-30"
                  aria-label={`${t("admin.form.removeDetailPoint")} ${index + 1}`}
                >
                  <Trash2 size={17} />
                </button>
              </div>
            ))}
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
