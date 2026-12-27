import { Outlet, useLocation } from "react-router-dom";
import { Suspense, useEffect, useLayoutEffect } from "react";
import { useTranslation } from "react-i18next";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { FloatingActions } from "@/components/layout/FloatingActions";
import { LoadingState } from "@/components/ui/States";
import { useDirection } from "@/hooks/useDirection";
import { langFromPath } from "@/routing/lang";

// useLayoutEffect warns during server rendering; it only matters in the browser.
const useIsomorphicLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

export const PublicLayout = () => {
  const { i18n } = useTranslation();
  const { pathname, hash } = useLocation();
  const urlLanguage = langFromPath(pathname);

  // The URL decides the language of every public page (/ar/... is Arabic).
  useIsomorphicLayoutEffect(() => {
    if (i18n.language !== urlLanguage) void i18n.changeLanguage(urlLanguage);
  }, [i18n, urlLanguage]);

  useDirection();

  useEffect(() => {
    if (hash) {
      const target = document.getElementById(decodeURIComponent(hash.slice(1)));
      if (target) {
        // Wait one frame so the lazily loaded page has laid out.
        const frame = window.requestAnimationFrame(() => target.scrollIntoView({ behavior: "smooth", block: "start" }));
        return () => window.cancelAnimationFrame(frame);
      }
    }
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  }, [pathname, hash]);

  return (
    <div className="public-shell flex min-h-screen flex-col overflow-x-clip bg-surface">
      <Navbar />
      <main id="main-content" className="flex-1">
        <Suspense
          fallback={
            <div className="bg-space-950 pt-28 sm:pt-32">
              <LoadingState />
            </div>
          }
        >
          <Outlet />
        </Suspense>
      </main>
      <FloatingActions />
      <Footer />
    </div>
  );
};
