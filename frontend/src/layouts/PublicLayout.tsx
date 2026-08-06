import { Outlet, useLocation } from "react-router-dom";
import { Suspense, useEffect } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { BackToTopButton } from "@/components/home/BackToTopButton";
import { LoadingState } from "@/components/ui/States";
import { useDirection } from "@/hooks/useDirection";

export const PublicLayout = () => {
  useDirection();
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  }, [pathname]);

  return (
    <div className="public-shell flex min-h-screen flex-col overflow-x-clip bg-surface">
      <Navbar />
      <main className="flex-1">
        <Suspense
          fallback={
            <div className="pt-28 sm:pt-32">
              <LoadingState />
            </div>
          }
        >
          <Outlet />
        </Suspense>
      </main>
      <BackToTopButton />
      <Footer />
    </div>
  );
};
