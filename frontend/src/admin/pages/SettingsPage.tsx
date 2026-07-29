import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { settingsApi, type SettingsPayload } from "@/api/settings.api";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { ImagePicker } from "@/components/admin/ImagePicker";
import { Card } from "@/components/ui/Card";
import { Input, Textarea } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";
import { LoadingState } from "@/components/ui/States";
import { useToast } from "@/context/ToastContext";
import { useSeo } from "@/hooks/useSeo";

const optionalUrl = (t: (key: string) => string) =>
  z.union([z.string().url(t("common.invalidEmail")), z.literal("")]).optional();

const buildSchema = (t: (key: string) => string) =>
  z.object({
    companyNameEn: z.string().min(1, t("common.requiredField")),
    companyNameAr: z.string().min(1, t("common.requiredField")),
    email: z.union([z.string().email(t("common.invalidEmail")), z.literal("")]).optional(),
    phone: z.string().optional(),
    whatsapp: z.string().optional(),
    addressEn: z.string().optional(),
    addressAr: z.string().optional(),
    linkedin: optionalUrl(t),
    facebook: optionalUrl(t),
    instagram: optionalUrl(t),
  });

type FormValues = z.infer<ReturnType<typeof buildSchema>>;

export const AdminSettingsPage = () => {
  const { t } = useTranslation();
  useSeo(t("admin.settings.title"));
  const { show } = useToast();
  const queryClient = useQueryClient();
  const [logoId, setLogoId] = useState<number | null | undefined>(undefined);

  const { data, isLoading } = useQuery({ queryKey: ["settings"], queryFn: settingsApi.get });

  const schema = buildSchema(t);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  useEffect(() => {
    if (data) {
      setLogoId(data.logoId ?? null);
      reset({
        companyNameEn: data.companyNameEn,
        companyNameAr: data.companyNameAr,
        email: data.email ?? "",
        phone: data.phone ?? "",
        whatsapp: data.whatsapp ?? "",
        addressEn: data.addressEn ?? "",
        addressAr: data.addressAr ?? "",
        linkedin: data.linkedin ?? "",
        facebook: data.facebook ?? "",
        instagram: data.instagram ?? "",
      });
    }
  }, [data, reset]);

  const saveMutation = useMutation({
    mutationFn: (values: SettingsPayload) => settingsApi.update(values),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["settings"] });
      show(t("common.success"), "success");
    },
    onError: (error: { message: string }) => show(error.message, "error"),
  });

  if (isLoading) return <LoadingState />;

  const onSubmit = (values: FormValues) => {
    const payload: SettingsPayload = { companyNameEn: values.companyNameEn, companyNameAr: values.companyNameAr, logoId };
    if (values.email) payload.email = values.email;
    if (values.phone) payload.phone = values.phone;
    if (values.whatsapp) payload.whatsapp = values.whatsapp;
    if (values.addressEn) payload.addressEn = values.addressEn;
    if (values.addressAr) payload.addressAr = values.addressAr;
    if (values.linkedin) payload.linkedin = values.linkedin;
    if (values.facebook) payload.facebook = values.facebook;
    if (values.instagram) payload.instagram = values.instagram;
    saveMutation.mutate(payload);
  };

  return (
    <div>
      <AdminPageHeader title={t("admin.settings.title")} />

      <Card className="max-w-3xl p-6 sm:p-8">
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label={t("admin.settings.companyNameEn")}
              error={errors.companyNameEn?.message}
              {...register("companyNameEn")}
            />
            <Input
              label={t("admin.settings.companyNameAr")}
              error={errors.companyNameAr?.message}
              dir="rtl"
              {...register("companyNameAr")}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input label={t("admin.settings.email")} error={errors.email?.message} {...register("email")} />
            <Input label={t("admin.settings.phone")} dir="ltr" {...register("phone")} />
          </div>

          <Input label={t("admin.settings.whatsapp")} dir="ltr" {...register("whatsapp")} />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Textarea label={t("admin.settings.addressEn")} {...register("addressEn")} />
            <Textarea label={t("admin.settings.addressAr")} dir="rtl" {...register("addressAr")} />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Input
              label={t("admin.settings.linkedin")}
              error={errors.linkedin?.message}
              dir="ltr"
              {...register("linkedin")}
            />
            <Input
              label={t("admin.settings.facebook")}
              error={errors.facebook?.message}
              dir="ltr"
              {...register("facebook")}
            />
            <Input
              label={t("admin.settings.instagram")}
              error={errors.instagram?.message}
              dir="ltr"
              {...register("instagram")}
            />
          </div>

          <ImagePicker value={logoId} onChange={setLogoId} />

          <Button type="submit" loading={saveMutation.isPending} className="self-start">
            {saveMutation.isPending ? t("common.saving") : t("common.save")}
          </Button>
        </form>
      </Card>
    </div>
  );
};
