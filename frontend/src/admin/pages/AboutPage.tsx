import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useFieldArray, useForm } from "react-hook-form";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, Trash2 } from "lucide-react";
import { aboutApi, type AboutPagePayload } from "@/api/about.api";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input, Textarea } from "@/components/ui/Field";
import { ErrorState, LoadingState } from "@/components/ui/States";
import { useToast } from "@/context/ToastContext";
import { useSeo } from "@/hooks/useSeo";

// The public "Our Team" section was replaced by Vision / Mission / Values,
// so this page manages only the About text and the "Why KBS?" points.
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

type AboutFormValues = z.infer<ReturnType<typeof buildAboutSchema>>;

export const AdminAboutPage = () => {
  const { t } = useTranslation();
  useSeo(t("admin.about.title"));
  const { show } = useToast();
  const queryClient = useQueryClient();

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

  if (isLoading) return <LoadingState />;
  if (isError || !data) return <ErrorState onRetry={() => refetch()} />;

  return (
    <div>
      <AdminPageHeader title={t("admin.about.title")} />

      <Card className="w-full p-6 sm:p-8">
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
    </div>
  );
};
