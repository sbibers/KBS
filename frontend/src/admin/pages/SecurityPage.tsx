import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Eye, EyeOff, ShieldCheck, Check, X } from "lucide-react";
import { authApi } from "@/api/auth.api";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/context/ToastContext";
import { useAuth } from "@/context/AuthContext";
import { useSeo } from "@/hooks/useSeo";
import { cn } from "@/utils/cn";

const buildSchema = (t: (key: string) => string) =>
  z
    .object({
      currentPassword: z.string().min(1, t("common.requiredField")),
      newPassword: z
        .string()
        .min(8, t("admin.security.policy.length"))
        .regex(/[A-Z]/, t("admin.security.policy.uppercase"))
        .regex(/[a-z]/, t("admin.security.policy.lowercase"))
        .regex(/[0-9]/, t("admin.security.policy.number"))
        .regex(/[^A-Za-z0-9]/, t("admin.security.policy.special")),
      confirmPassword: z.string().min(1, t("common.requiredField")),
    })
    .refine((data) => data.newPassword === data.confirmPassword, {
      message: t("admin.security.errors.mismatch"),
      path: ["confirmPassword"],
    })
    .refine((data) => data.newPassword !== data.currentPassword, {
      message: t("admin.security.errors.sameAsOld"),
      path: ["newPassword"],
    });

type FormValues = z.infer<ReturnType<typeof buildSchema>>;

const policyChecks = [
  { key: "length", test: (v: string) => v.length >= 8 },
  { key: "uppercase", test: (v: string) => /[A-Z]/.test(v) },
  { key: "lowercase", test: (v: string) => /[a-z]/.test(v) },
  { key: "number", test: (v: string) => /[0-9]/.test(v) },
  { key: "special", test: (v: string) => /[^A-Za-z0-9]/.test(v) },
] as const;

const PasswordToggle = ({ visible, onToggle }: { visible: boolean; onToggle: () => void }) => {
  const { t } = useTranslation();
  return (
  <button
    type="button"
    onClick={onToggle}
    tabIndex={-1}
    className="text-space-800/40 transition-colors hover:text-space-800"
    aria-label={visible ? t("a11y.hidePassword") : t("a11y.showPassword")}
  >
    {visible ? <EyeOff size={17} /> : <Eye size={17} />}
  </button>
  );
};

export const SecurityPage = () => {
  const { t } = useTranslation();
  useSeo(t("admin.security.title"));
  const { show } = useToast();
  const { logout } = useAuth();
  const navigate = useNavigate();

  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [success, setSuccess] = useState(false);

  const schema = buildSchema(t);
  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  const newPassword = watch("newPassword") ?? "";

  const mutation = useMutation({
    mutationFn: authApi.changePassword,
    onSuccess: () => {
      reset();
      setSuccess(true);
      show(t("admin.security.success"), "success");
      // The backend can't revoke the token that's already in localStorage
      // (stateless JWT, no session store) -- forcing a fresh login here is
      // what actually invalidates the old session from the user's side.
      setTimeout(() => {
        logout();
        navigate("/admin/login", { replace: true });
      }, 1800);
    },
    onError: (error: { message: string }) => show(error.message, "error"),
  });

  const onSubmit = (values: FormValues) => {
    setSuccess(false);
    mutation.mutate(values);
  };

  return (
    <div>
      <AdminPageHeader title={t("admin.security.title")} />

      <Card className="w-full p-6 sm:p-8">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-12 xl:gap-16">
          <div>
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-green-50 text-green-600">
                <ShieldCheck size={20} />
              </div>
              <div>
                <h2 className="text-lg font-bold text-space-900">{t("admin.security.formTitle")}</h2>
                <p className="text-sm text-space-800/60">{t("admin.security.subtitle")}</p>
              </div>
            </div>

            <div className="mt-7 rounded-2xl border border-space-800/8 bg-space-800/3 p-5 sm:p-6">
              <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
                {policyChecks.map((check) => {
                  const passed = newPassword.length > 0 && check.test(newPassword);
                  return (
                    <li
                      key={check.key}
                      className={cn(
                        "flex items-center gap-2 text-sm transition-colors",
                        passed ? "font-medium text-green-700" : "text-space-800/50"
                      )}
                    >
                      <span
                        className={cn(
                          "flex h-6 w-6 shrink-0 items-center justify-center rounded-full",
                          passed ? "bg-green-100 text-green-700" : "bg-space-800/6 text-space-800/40"
                        )}
                      >
                        {passed ? <Check size={13} /> : <X size={13} />}
                      </span>
                      {t(`admin.security.policy.${check.key}`)}
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">
            <Input
              label={t("admin.security.currentPassword")}
              type={showCurrent ? "text" : "password"}
              autoComplete="current-password"
              error={errors.currentPassword?.message}
              endAdornment={<PasswordToggle visible={showCurrent} onToggle={() => setShowCurrent((v) => !v)} />}
              {...register("currentPassword")}
            />

            <Input
              label={t("admin.security.newPassword")}
              type={showNew ? "text" : "password"}
              autoComplete="new-password"
              error={errors.newPassword?.message}
              endAdornment={<PasswordToggle visible={showNew} onToggle={() => setShowNew((v) => !v)} />}
              {...register("newPassword")}
            />

            <Input
              label={t("admin.security.confirmPassword")}
              type={showConfirm ? "text" : "password"}
              autoComplete="new-password"
              error={errors.confirmPassword?.message}
              endAdornment={<PasswordToggle visible={showConfirm} onToggle={() => setShowConfirm((v) => !v)} />}
              {...register("confirmPassword")}
            />

            {success && (
              <p className="rounded-xl bg-green-50 px-4 py-3 text-sm font-medium text-green-700">
                {t("admin.security.redirecting")}
              </p>
            )}

            <Button type="submit" loading={mutation.isPending} className="self-start">
              {mutation.isPending ? t("common.saving") : t("admin.security.submit")}
            </Button>
          </form>
        </div>
      </Card>
    </div>
  );
};
