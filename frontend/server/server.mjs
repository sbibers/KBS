/**
 * KBS server-side rendering server.
 *
 * Renders every public page to complete HTML (so search engines and link
 * previews get real content), answers with correct HTTP status codes
 * (404, 301), and serves robots.txt and sitemap.xml. Nginx sits in front of
 * it; static files are also served here so the server works stand-alone.
 *
 * Environment:
 *   PORT              Listening port (default 4000)
 *   SSR_API_URL       Backend API base URL (default http://localhost:5000/api)
 *   SITE_URL          Public canonical origin, e.g. https://www.example.com. When
 *                     empty, the origin of each request is used.
 *   SITE_ENV          "production" (default) or "staging". Staging adds
 *                     noindex to every response.
 *   PRODUCTION_HOSTS  Comma-separated production hostnames (empty by default). Requests for these
 *                     hosts are never noindexed, even if SITE_ENV=staging was
 *                     copied to production by mistake.
 */
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const DIST = path.resolve(process.env.SSR_DIST_DIR ?? path.join(here, "..", "dist"));
const CLIENT_DIR = path.join(DIST, "client");
const SERVER_ENTRY = path.join(DIST, "server", "entry-server.js");

const PORT = Number(process.env.PORT ?? 4000);
const API_URL = (process.env.SSR_API_URL ?? "http://localhost:5000/api").replace(/\/+$/, "");
const SITE_URL = (process.env.SITE_URL ?? "").trim().replace(/\/+$/, "");
const SITE_ENV = (process.env.SITE_ENV ?? "production").trim().toLowerCase();
const PRODUCTION_HOSTS = new Set(
  (process.env.PRODUCTION_HOSTS ?? "")
    .split(",")
    .map((host) => host.trim().toLowerCase())
    .filter(Boolean)
);
if (SITE_URL && !/^https?:\/\/[^/\s]+$/i.test(SITE_URL)) {
  throw new Error(`SITE_URL must be an origin such as https://www.example.com (received "${SITE_URL}")`);
}
const CANONICAL_HOST = SITE_URL ? new URL(SITE_URL).hostname.toLowerCase() : "";
const DATA_TTL_MS = 30_000;
const API_TIMEOUT_MS = 3_000;

if (!["production", "staging"].includes(SITE_ENV)) {
  throw new Error(`SITE_ENV must be "production" or "staging" (received "${SITE_ENV}")`);
}

const { render, dataRequirements, sitemapEntries } = await import(pathToFileURL(SERVER_ENTRY).href);
const template = fs.readFileSync(path.join(CLIENT_DIR, "index.html"), "utf8");

const MIME = {
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".ico": "image/x-icon",
  ".mp4": "video/mp4",
  ".webm": "video/webm",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
};

// ---------------------------------------------------------------- helpers

const requestHost = (req) =>
  String(req.headers["x-forwarded-host"] ?? req.headers.host ?? "")
    .split(",")[0]
    .trim()
    .toLowerCase()
    .replace(/:\d+$/, "");

/** Canonical origin: SITE_URL when configured, otherwise the request's own origin. */
const siteUrlFor = (req) => {
  if (SITE_URL) return SITE_URL;
  const proto = String(req.headers["x-forwarded-proto"] ?? "http").split(",")[0].trim() || "http";
  const host = String(req.headers["x-forwarded-host"] ?? req.headers.host ?? "localhost").split(",")[0].trim();
  return `${proto}://${host}`;
};

/** Staging is noindexed; a production hostname is always indexable. */
const isNoindex = (req) => SITE_ENV === "staging" && !PRODUCTION_HOSTS.has(requestHost(req));

const send = (req, res, status, headers, body) => {
  const finalHeaders = { ...headers };
  if (isNoindex(req)) finalHeaders["X-Robots-Tag"] = "noindex, nofollow";
  res.writeHead(status, finalHeaders);
  res.end(req.method === "HEAD" ? undefined : body);
};

const escapeXml = (value) =>
  value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Fills the HTML template; replacer functions avoid "$" pattern surprises. */
const fillTemplate = ({ head, html = "", payload = "", lang = "en", dir = "ltr" }) =>
  template
    .replace(/<html lang="en" dir="ltr">/, () => `<html lang="${lang}" dir="${dir}">`)
    .replace(/<!--ssr-head-start-->[\s\S]*?<!--ssr-head-end-->/, () => head)
    .replace("<!--ssr-html-->", () => html)
    .replace("<!--ssr-payload-->", () => (payload ? `<script>window.__KBS_SSR__=${payload}</script>` : ""));

// Client-rendered shell (admin, and the fallback if rendering ever fails).
const shell = (title) =>
  fillTemplate({
    head: `<title>${escapeXml(title)}</title>\n    <meta name="robots" content="noindex, nofollow" />`,
  });

// ---------------------------------------------------------------- API data cache

const cache = new Map();

const fetchJson = async (endpoint) => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), API_TIMEOUT_MS);
  try {
    const response = await fetch(`${API_URL}${endpoint}`, {
      signal: controller.signal,
      headers: { Accept: "application/json" },
    });
    if (response.status === 404) return { status: 404 };
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return { status: 200, data: await response.json() };
  } finally {
    clearTimeout(timer);
  }
};

/** Cached API read; keeps serving the last good value if the backend fails. */
const getData = async (endpoint) => {
  const cached = cache.get(endpoint);
  if (cached && Date.now() - cached.at < DATA_TTL_MS) return cached.value;
  try {
    const value = await fetchJson(endpoint);
    cache.set(endpoint, { value, at: Date.now() });
    return value;
  } catch (error) {
    console.warn(`[ssr] API ${endpoint} unavailable: ${error.message}`);
    return cached ? cached.value : null;
  }
};

const loadQueries = async (pathname) => {
  const requirements = dataRequirements(pathname);
  const results = await Promise.all(requirements.map((requirement) => getData(requirement.endpoint)));
  const queries = [];
  requirements.forEach((requirement, index) => {
    const result = results[index];
    if (!result) return; // unavailable: the browser loads it after hydration
    if (result.status === 404) {
      if (requirement.nullOn404) queries.push({ queryKey: requirement.queryKey, data: null });
      return;
    }
    queries.push({ queryKey: requirement.queryKey, data: result.data });
  });
  return queries;
};

// ---------------------------------------------------------------- routes

const serveStatic = (req, res, pathname) => {
  let decoded;
  try {
    decoded = decodeURIComponent(pathname);
  } catch {
    return false;
  }
  const filePath = path.normalize(path.join(CLIENT_DIR, decoded));
  if (!filePath.startsWith(CLIENT_DIR + path.sep)) return false;
  if (path.basename(filePath) === "index.html") return false;
  let stat;
  try {
    stat = fs.statSync(filePath);
  } catch {
    return false;
  }
  if (!stat.isFile()) return false;

  const type = MIME[path.extname(filePath).toLowerCase()] ?? "application/octet-stream";
  const cacheControl = pathname.startsWith("/assets/") && /-[\w-]{8,}\.\w+$/.test(pathname)
    ? "public, max-age=31536000, immutable"
    : "public, max-age=86400";
  send(req, res, 200, { "Content-Type": type, "Content-Length": stat.size, "Cache-Control": cacheControl }, fs.readFileSync(filePath));
  return true;
};

const robotsTxt = (req) => {
  const siteUrl = siteUrlFor(req);
  if (isNoindex(req)) {
    // Crawlers must be able to fetch pages to see their noindex directive.
    return "User-agent: *\nDisallow: /admin\nDisallow: /api/\n";
  }
  return `User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/\n\nSitemap: ${siteUrl}/sitemap.xml\n`;
};

const sitemapXml = async (req) => {
  const siteUrl = siteUrlFor(req);
  const services = await getData("/services");
  const entries = sitemapEntries(services?.status === 200 ? services.data : null);
  const url = (p) => escapeXml(`${siteUrl}${p === "/" ? "/" : p}`);
  const body = entries
    .flatMap((entry) =>
      ["en", "ar"].map(
        (lang) => `  <url>
    <loc>${url(entry.alternates[lang])}</loc>
    <xhtml:link rel="alternate" hreflang="en" href="${url(entry.alternates.en)}"/>
    <xhtml:link rel="alternate" hreflang="ar" href="${url(entry.alternates.ar)}"/>
    <xhtml:link rel="alternate" hreflang="x-default" href="${url(entry.alternates.en)}"/>
  </url>`
      )
    )
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${body}
</urlset>
`;
};

const handle = async (req, res) => {
  if (req.method !== "GET" && req.method !== "HEAD") {
    return send(req, res, 405, { Allow: "GET, HEAD", "Content-Type": "text/plain" }, "Method Not Allowed");
  }

  const url = new URL(req.url ?? "/", "http://ssr.local");
  const { pathname, search } = url;

  if (pathname === "/healthz") return send(req, res, 200, { "Content-Type": "text/plain" }, "ok");

  // One indexable domain: a production alias (e.g. www.) permanently redirects
  // to SITE_URL so Google never splits the site into duplicate copies.
  // Health checks, IPs, and local hosts are not production hosts, so they are
  // never redirected.
  if (CANONICAL_HOST) {
    const host = requestHost(req);
    if (host !== CANONICAL_HOST && PRODUCTION_HOSTS.has(host)) {
      return send(req, res, 301, { Location: `${SITE_URL}${pathname}${search}` }, "");
    }
  }

  if (pathname === "/robots.txt") {
    return send(req, res, 200, { "Content-Type": MIME[".txt"], "Cache-Control": "public, max-age=3600" }, robotsTxt(req));
  }
  if (pathname === "/sitemap.xml") {
    return send(req, res, 200, { "Content-Type": MIME[".xml"], "Cache-Control": "public, max-age=3600" }, await sitemapXml(req));
  }

  if (serveStatic(req, res, pathname)) return;
  // A missing file (has an extension) is a plain 404, not an HTML page.
  if (/\.[a-z0-9]{2,5}$/i.test(pathname)) {
    return send(req, res, 404, { "Content-Type": "text/plain" }, "Not Found");
  }

  // One canonical form per page: no trailing slash.
  if (pathname.length > 1 && pathname.endsWith("/")) {
    return send(req, res, 301, { Location: `${pathname.replace(/\/+$/, "") || "/"}${search}` }, "");
  }

  const htmlHeaders = { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-cache" };

  if (pathname === "/admin" || pathname.startsWith("/admin/")) {
    return send(req, res, 200, { ...htmlHeaders, "X-Robots-Tag": "noindex, nofollow" }, shell("KBS Admin"));
  }

  try {
    const queries = await loadQueries(pathname);
    const result = await render({ url: `${pathname}${search}`, siteUrl: siteUrlFor(req), noindexSite: isNoindex(req), queries });
    if (result.type === "redirect") {
      return send(req, res, 301, { Location: result.location, "Cache-Control": "no-cache" }, "");
    }
    return send(req, res, result.status, htmlHeaders, fillTemplate(result));
  } catch (error) {
    // Never take the site down: fall back to client-side rendering.
    console.error(`[ssr] render failed for ${pathname}:`, error);
    return send(req, res, 200, htmlHeaders, shell("KBS"));
  }
};

const server = http.createServer((req, res) => {
  handle(req, res).catch((error) => {
    console.error("[ssr] unexpected error:", error);
    if (!res.headersSent) res.writeHead(500, { "Content-Type": "text/plain" });
    res.end("Internal Server Error");
  });
});

server.listen(PORT, () => {
  console.info(`[ssr] listening on :${PORT} (SITE_ENV=${SITE_ENV}, SITE_URL=${SITE_URL || "(request origin)"}, API=${API_URL})`);
  if (SITE_ENV === "staging") {
    console.info(`[ssr] staging: noindex on every host except ${[...PRODUCTION_HOSTS].join(", ") || "(none)"}`);
  }
});

const shutdown = () => server.close(() => process.exit(0));
process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);
