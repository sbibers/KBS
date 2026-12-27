/**
 * Smoke test for the server-rendered public website.
 *
 *   npm run test:ssr                         # https://localhost:8443 (local HTTPS stack)
 *   npm run test:ssr -- http://localhost:8080
 *   npm run test:ssr -- https://staging.example.com
 *
 * Checks status codes, server-rendered content in both languages, SEO tags,
 * redirects, robots.txt, and sitemap.xml. Exits with code 1 on any failure.
 */
const base = (process.argv[2] ?? "https://localhost:8443").replace(/\/+$/, "");
// Local stacks use self-signed/mkcert certificates.
if (/localhost|127\.0\.0\.1/.test(base)) process.env.NODE_TLS_REJECT_UNAUTHORIZED = "0";

let passed = 0;
let failed = 0;
const result = (ok, message) => {
  if (ok) passed += 1;
  else failed += 1;
  console.log(`${ok ? "  PASS" : "  FAIL"} ${message}`);
};

const get = async (path) => {
  const response = await fetch(`${base}${path}`, { redirect: "manual" });
  return { status: response.status, location: response.headers.get("location"), headers: response.headers, body: await response.text() };
};

const status = async (path, expected) => {
  const { status: actual } = await get(path);
  result(actual === expected, `${path} -> ${actual} (expected ${expected})`);
};

const redirect = async (path, target) => {
  const { status: actual, location } = await get(path);
  result(actual === 301 && (location ?? "").endsWith(target), `${path} -> ${actual} ${location ?? ""} (expected 301 ${target})`);
};

const contains = async (path, texts) => {
  const { body } = await get(path);
  for (const text of texts) result(body.includes(text), `${path} contains "${text}"`);
};

console.log(`SSR smoke test: ${base}`);

console.log("== pages render (200)");
for (const path of ["/", "/ar", "/about", "/ar/about", "/services", "/ar/services", "/services/tax-advisory", "/training", "/ar/training", "/careers", "/contact", "/packages", "/price-assessment", "/privacy-policy", "/ar/privacy-policy"]) {
  await status(path, 200);
}

console.log("== wrong pages return 404");
for (const path of ["/projects", "/news", "/ar/projects", "/services/this-does-not-exist", "/no-such-page"]) {
  await status(path, 404);
}

console.log("== permanent redirects");
await redirect("/services/1002", "/services/tax-advisory");
await redirect("/pricing", "/packages");
await redirect("/about/", "/about");

console.log("== content is in the HTML (both languages)");
await contains("/", ['<html lang="en" dir="ltr">', 'rel="canonical"', 'hreflang="ar"', 'hreflang="x-default"', 'property="og:image"', '"@type":"Organization"', "Train with KBS"]);
await contains("/ar", ['<html lang="ar" dir="rtl">', "ما يميزنا", "تدرّب مع KBS"]);
await contains("/about", ["Our Vision", "Our Mission", "Our Core Values"]);
await contains("/services", ["White-label accounting for accounting firms", "Clear financial management for healthcare providers"]);
await contains("/services/tax-advisory", ["Request this service"]);
await contains("/training", ["Start your accounting career with KBS"]);
await contains("/privacy-policy", ["Privacy Policy", "info@kbsjo.com"]);

console.log("== robots.txt and sitemap.xml");
const robots = await get("/robots.txt");
result(robots.status === 200 && robots.body.includes("User-agent"), "robots.txt is served");
const sitemap = await get("/sitemap.xml");
result(sitemap.status === 200 && sitemap.body.includes("<urlset") && sitemap.body.includes('hreflang="ar"'), "sitemap.xml lists pages with hreflang alternates");

console.log("== indexing");
const home = await get("/");
const noindex = home.headers.get("x-robots-tag")?.includes("noindex") || home.body.includes('content="noindex');
console.log(`  INFO this deployment is ${noindex ? "NOINDEX (staging)" : "indexable (production)"}`);

console.log(`\nRESULT: ${passed} passed, ${failed} failed`);
process.exit(failed > 0 ? 1 : 0);
