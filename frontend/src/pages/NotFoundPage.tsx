import { useTranslation } from "react-i18next";
import { Home } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { LocalizedLink } from "@/components/routing/LocalizedLink";
import { useSeo } from "@/hooks/useSeo";
import { useSsrStatus } from "@/ssr/SsrContext";

/** 404 content (HTTP 404 when server rendered), reused by detail pages for unknown records. */
export const NotFoundContent = () => {
  const { t } = useTranslation();
  useSeo(t("seo.notFound.title"), t("seo.notFound.description"), { noindex: true });
  useSsrStatus(404);

  return (
    <div className="relative flex min-h-[78vh] items-center justify-center overflow-hidden bg-space-950 px-6 pb-20 pt-36 text-center">
      <div aria-hidden="true" className="bg-grid-fawn absolute inset-0 opacity-20" />
      <div aria-hidden="true" className="absolute -end-24 top-24 h-72 w-72 rounded-full bg-green-500/15 blur-3xl" />
      <div className="relative">
        <p className="text-8xl font-black text-white/15 sm:text-9xl" aria-hidden="true">404</p>
        <h1 className="mt-2 text-3xl font-extrabold text-white sm:text-4xl">{t("errors.notFound")}</h1>
        <p className="mx-auto mt-3 max-w-md text-white/70">{t("errors.notFoundBody")}</p>
        <LocalizedLink to="/" className="mt-8 inline-block">
          <Button size="lg" tabIndex={-1}>
            <Home size={18} aria-hidden="true" />
            {t("errors.goHome")}
          </Button>
        </LocalizedLink>
      </div>
    </div>
  );
};

export const NotFoundPage = () => <NotFoundContent />;
