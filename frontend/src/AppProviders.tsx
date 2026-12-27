import { StrictMode, Suspense, type ReactNode } from "react";
import { QueryClientProvider, type QueryClient } from "@tanstack/react-query";
import { MotionConfig } from "framer-motion";
import { I18nextProvider } from "react-i18next";
import type { i18n as I18nInstance } from "i18next";
import App from "./App";
import { AuthProvider } from "./context/AuthContext";
import { ToastProvider } from "./context/ToastContext";
import { LoadingState } from "./components/ui/States";
import { SsrProvider, type SsrRecorder } from "./ssr/SsrContext";

interface AppProvidersProps {
  queryClient: QueryClient;
  i18n: I18nInstance;
  /** BrowserRouter in the browser, StaticRouter on the server. */
  router: (app: ReactNode) => ReactNode;
  ssr?: SsrRecorder | null;
}

/** Identical provider tree for the browser and the server (required for hydration). */
export const AppProviders = ({ queryClient, i18n, router, ssr = null }: AppProvidersProps) => (
  <StrictMode>
    <Suspense fallback={<LoadingState />}>
      <I18nextProvider i18n={i18n}>
        <SsrProvider value={ssr}>
          <QueryClientProvider client={queryClient}>
            {router(
              <AuthProvider>
                <ToastProvider>
                  <MotionConfig reducedMotion="user">
                    <App />
                  </MotionConfig>
                </ToastProvider>
              </AuthProvider>
            )}
          </QueryClientProvider>
        </SsrProvider>
      </I18nextProvider>
    </Suspense>
  </StrictMode>
);
