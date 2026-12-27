import { createContext, useContext, type ReactNode } from "react";
import { Navigate } from "react-router-dom";

export interface SeoData {
  title: string;
  description?: string;
  noindex?: boolean;
}

/** Mutable per-request record filled in while the server renders a page. */
export interface SsrRecorder {
  status: number;
  redirect: string | null;
  seo: SeoData | null;
}

export const createSsrRecorder = (): SsrRecorder => ({ status: 200, redirect: null, seo: null });

const SsrContext = createContext<SsrRecorder | null>(null);

export const SsrProvider = ({ value, children }: { value: SsrRecorder | null; children: ReactNode }) => (
  <SsrContext.Provider value={value}>{children}</SsrContext.Provider>
);

/** Present only during server rendering. */
export const useSsrRecorder = () => useContext(SsrContext);

/** Sets the HTTP status of a server-rendered page (e.g. 404). */
export const useSsrStatus = (status: number) => {
  const recorder = useSsrRecorder();
  if (recorder) recorder.status = status;
};

/** Permanent redirect: HTTP 301 on the server, client-side replace in the browser. */
export const PermanentRedirect = ({ to }: { to: string }) => {
  const recorder = useSsrRecorder();
  if (recorder) {
    recorder.redirect = to;
    return null;
  }
  return <Navigate to={to} replace />;
};
