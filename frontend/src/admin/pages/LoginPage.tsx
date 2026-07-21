import { useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { LogoFull } from "@/components/layout/Logo";
import { Input } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";
import { LanguageSwitcher } from "@/components/layout/LanguageSwitcher";
import { useAuth } from "@/context/AuthContext";
import { useDirection } from "@/hooks/useDirection";
import { useSeo } from "@/hooks/useSeo";

const buildSchema = (t: (key: string) => string) =>
  z.object({
    email: z.string().min(1, t("common.requiredField")).email(t("common.invalidEmail")),
    password: z.string().min(1, t("common.requiredField")),
  });

type FormValues = z.infer<ReturnType<typeof buildSchema>>;

export const LoginPage = () => {
  useDirection();
  const { t } = useTranslation();
  useSeo(t("admin.login.title"));
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [serverError, setServerError] = useState<string | null>(null);

  const schema = buildSchema(t);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  if (isAuthenticated) {
    const redirectTo = (location.state as { from?: Location })?.from?.pathname ?? "/admin";
    return <Navigate to={redirectTo} replace />;
  }

  const onSubmit = async (values: FormValues) => {
    setServerError(null);
    try {
      await login(values.email, values.password);
      navigate("/admin", { replace: true });
    } catch {
      setServerError(t("admin.login.invalid"));
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-space-900 px-5">
      <div className="bg-grid-fawn absolute inset-0 opacity-30" />
      <div className="absolute -top-24 -left-24 h-80 w-80 rounded-full bg-green-500/10 blur-3xl" />

      <div className="absolute top-6 rtl:left-6 ltr:right-6">
        <LanguageSwitcher />
      </div>

      <div className="glass relative w-full max-w-sm rounded-3xl p-8 shadow-premium">
        <div className="flex justify-center">
          <LogoFull />
        </div>
        <h1 className="mt-6 text-center text-xl font-bold text-white">{t("admin.login.title")}</h1>
        <p className="mt-1 text-center text-sm text-white/50">{t("admin.login.subtitle")}</p>

        <form onSubmit={handleSubmit(onSubmit)} className="mt-8 flex flex-col gap-4">
          <div>
            <Input
              label={t("admin.login.email")}
              type="email"
              error={errors.email?.message}
              className="bg-white/95"
              labelClassName="text-white/80"
              {...register("email")}
            />
          </div>
          <Input
            label={t("admin.login.password")}
            type="password"
            error={errors.password?.message}
            className="bg-white/95"
            labelClassName="text-white/80"
            {...register("password")}
          />

          {serverError && <p className="text-sm font-medium text-fawn-400">{serverError}</p>}

          <Button type="submit" loading={isSubmitting} className="mt-2">
            {t("admin.login.submit")}
          </Button>
        </form>
      </div>
    </div>
  );
};
