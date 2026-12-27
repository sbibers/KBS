/**
 * Server-side rendering entry, bundled by `vite build --ssr` and used by
 * server/server.mjs. Renders a public URL to complete HTML (content, status
 * code, head tags, and the data needed to hydrate it in the browser).
 */
// The Web-streams `prerender` waits for every lazy page and Suspense boundary.
import { prerender } from "react-dom/static";
import { StaticRouter } from "react-router-dom";
import { QueryClient, dehydrate } from "@tanstack/react-query";
import { AppProviders } from "./AppProviders";
import { createServerI18n } from "./locales/i18n";
import { createSsrRecorder, type SeoData } from "./ssr/SsrContext";
import { serializePayload } from "./ssr/runtime";
import { buildHeadTags, renderHeadTags } from "./seo/head";
import { formatTitle } from "./hooks/useSeo";
import { dirFor, langFromPath, localizePath, stripLang, SUPPORTED_LANGS } from "./routing/lang";
import { officialServices } from "./content/officialContent";
import { serviceSlug } from "./utils/serviceSlug";
import type { Service } from "./types/models";

export interface DataRequirement {
  queryKey: unknown[];
  /** Path relative to the API base, e.g. "/services". */
  endpoint: string;
  /** Store null (rendered as "not found", HTTP 404) when the API answers 404. */
  nullOn404?: boolean;
}

export interface PrefetchedQuery {
  queryKey: unknown[];
  data: unknown;
}

/** API data every public page needs to render its content on the server. */
export const dataRequirements = (pathname: string): DataRequirement[] => {
  const path = stripLang(pathname).replace(/\/+$/, "") || "/";
  // Shared by the layout (footer, WhatsApp), heroes, and every service list/form.
  const requirements: DataRequirement[] = [
    { queryKey: ["settings"], endpoint: "/settings" },
    { queryKey: ["services"], endpoint: "/services" },
    { queryKey: ["page-heroes"], endpoint: "/heroes" },
  ];
  if (path === "/") requirements.push({ queryKey: ["statistics"], endpoint: "/statistics" });
  if (path === "/about") requirements.push({ queryKey: ["about"], endpoint: "/about" });
  if (path === "/careers") requirements.push({ queryKey: ["jobs"], endpoint: "/jobs" });
  const job = path.match(/^\/careers\/(\d{1,9})\/apply$/);
  if (job) requirements.push({ queryKey: ["job", Number(job[1])], endpoint: `/jobs/${job[1]}`, nullOn404: true });
  return requirements;
};

export interface RenderInput {
  /** Request path and query string, e.g. "/ar/contact?service=tax-advisory". */
  url: string;
  siteUrl: string;
  noindexSite: boolean;
  queries: PrefetchedQuery[];
}

export type RenderResult =
  | { type: "redirect"; status: 301; location: string }
  | { type: "page"; status: number; html: string; head: string; lang: string; dir: string; payload: string };

export const render = async ({ url, siteUrl, noindexSite, queries }: RenderInput): Promise<RenderResult> => {
  const pathname = url.split(/[?#]/, 1)[0] || "/";
  const lang = langFromPath(pathname);
  const i18n = createServerI18n(lang);
  const recorder = createSsrRecorder();

  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false, staleTime: Infinity } },
  });
  for (const query of queries) queryClient.setQueryData(query.queryKey, query.data);

  const { prelude } = await prerender(
    <AppProviders
      queryClient={queryClient}
      i18n={i18n}
      ssr={recorder}
      router={(children) => <StaticRouter location={url}>{children}</StaticRouter>}
    />
  );
  const html = await new Response(prelude).text();

  if (recorder.redirect) {
    return { type: "redirect", status: 301, location: recorder.redirect };
  }

  const seo: SeoData = recorder.seo ?? { title: formatTitle(i18n.t("brand.fullName")), description: i18n.t("brand.message") };
  const noindex = noindexSite || Boolean(seo.noindex) || recorder.status >= 400;
  const head = renderHeadTags(
    buildHeadTags({ title: seo.title, description: seo.description, pathname, siteUrl, noindex }),
    siteUrl
  );
  const payload = serializePayload({ state: dehydrate(queryClient), siteUrl, noindexSite });
  queryClient.clear();

  return { type: "page", status: recorder.status, html, head, lang, dir: dirFor(lang), payload };
};

/** Indexable public pages (without language prefix). */
export const STATIC_PUBLIC_PATHS = [
  "/",
  "/about",
  "/services",
  "/training",
  "/packages",
  "/price-assessment",
  "/careers",
  "/contact",
  "/privacy-policy",
];

/** Every indexable URL with its language alternates, for sitemap.xml. */
export const sitemapEntries = (services: Pick<Service, "id" | "slug">[] | null) => {
  const serviceList = services && services.length > 0 ? services : officialServices;
  const paths = [...STATIC_PUBLIC_PATHS, ...serviceList.map((service) => `/services/${serviceSlug(service)}`)];
  return paths.map((path) => ({
    path,
    alternates: Object.fromEntries(SUPPORTED_LANGS.map((lang) => [lang, localizePath(path, lang)])) as Record<
      "en" | "ar",
      string
    >,
  }));
};
