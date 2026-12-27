import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { applyHeadTags, buildHeadTags } from "@/seo/head";
import { readSsrPayload } from "@/ssr/runtime";
import { isAdminPath } from "@/routing/lang";
import { useSsrRecorder } from "@/ssr/SsrContext";

interface SeoOptions {
  /** Keep this page out of search results (e.g. 404 or form-only pages). */
  noindex?: boolean;
}

export const formatTitle = (title: string) => `${title} | KBS`;

/**
 * Page title, description, canonical URL, hreflang alternates, and social
 * tags. During SSR the values are recorded for the HTML head; in the browser
 * the head is updated after every navigation.
 */
export const useSeo = (title: string, description?: string, options: SeoOptions = {}) => {
  const recorder = useSsrRecorder();
  const { pathname } = useLocation();
  const fullTitle = formatTitle(title);
  const noindex = options.noindex ?? false;

  if (recorder) {
    recorder.seo = { title: fullTitle, description, noindex };
  }

  useEffect(() => {
    if (isAdminPath(pathname)) {
      // The dashboard is never indexed and has no language alternates.
      applyHeadTags([
        { kind: "title", text: fullTitle },
        { kind: "meta", attr: "name", key: "robots", content: "noindex, nofollow" },
      ]);
      return;
    }
    const payload = readSsrPayload();
    applyHeadTags(
      buildHeadTags({
        title: fullTitle,
        description,
        pathname,
        siteUrl: payload?.siteUrl ?? window.location.origin,
        noindex: noindex || Boolean(payload?.noindexSite),
      })
    );
  }, [fullTitle, description, pathname, noindex]);
};
