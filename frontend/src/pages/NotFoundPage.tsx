import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/Button";
import { useSeo } from "@/hooks/useSeo";

export const NotFoundPage = () => {
  const { t } = useTranslation();
  useSeo(t("errors.notFound"));

  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-6 text-center">
      <p className="text-8xl font-black text-space-800/10">404</p>
      <h1 className="mt-2 text-2xl font-bold text-space-900">{t("errors.notFound")}</h1>
      <p className="mt-2 max-w-sm text-space-800/60">{t("errors.notFoundBody")}</p>
      <Link to="/" className="mt-6">
        <Button>{t("errors.goHome")}</Button>
      </Link>
    </div>
  );
};
