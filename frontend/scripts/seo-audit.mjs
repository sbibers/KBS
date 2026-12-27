/**
 * SEO / indexing audit. Reads robots.txt and sitemap.xml, then fetches every
 * listed page the way Googlebot does (no JavaScript) and verifies that Google
 * can read and index it.
 *
 *   npm run seo:audit                          # https://localhost:8443
 *   npm run seo:audit -- https://www.your-domain.com
 *
 * Exits with code 1 if anything would stop a page from being indexed.
 */
const base = (process.argv[2] ?? "https://localhost:8443").replace(/\/+$/, "");
if (/localhost|127\.0\.0\.1/.test(base)) process.env.NODE_TLS_REJECT_UNAUTHORIZED = "0";

const GOOGLEBOT = "Mozilla/5.0 (Linux; Android 6.0.1; Nexus 5X Build/MMB29P) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Mobile Safari/537.36 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)";
const BROWSER = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36";
const MIN_TEXT = 300; // characters of real text in the raw HTML (no JavaScript)

let failures = 0;
let warnings = 0;
const fail = (message) => { failures += 1; console.log(`  FAIL ${message}`); };
const warn = (message) => { warnings += 1; console.log(`  WARN ${message}`); };
const pass = (message) => console.log(`  PASS ${message}`);

const fetchAs = async (url, agent = GOOGLEBOT) => {
  const response = await fetch(url, { headers: { "User-Agent": agent }, redirect: "manual" });
  return { status: response.status, headers: response.headers, body: await response.text() };
};

const attr = (tag, name) => tag.match(new RegExp(`${name}="([^"]*)"`, "i"))?.[1];
const decode = (value = "") =>
  value.replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#x27;/g, "'").replace(/&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">");
const findTags = (html, pattern) => [...html.matchAll(pattern)].map((match) => match[0]);
const metaContent = (html, key) => {
  const tag = findTags(html, /<meta\b[^>]*>/gi).find((t) => attr(t, "name") === key || attr(t, "property") === key);
  return tag ? decode(attr(tag, "content")) : undefined;
};
const visibleText = (html) =>
  decode(
    html
      .replace(/<script[\s\S]*?<\/script>/gi, " ")
      .replace(/<style[\s\S]*?<\/style>/gi, " ")
      .replace(/<head[\s\S]*?<\/head>/i, " ")
      .replace(/<[^>]+>/g, " ")
  )
    .replace(/\s+/g, " ")
    .trim();

console.log(`SEO audit (as Googlebot): ${base}\n`);

// ---------------------------------------------------------------- robots.txt
console.log("== robots.txt");
const robots = await fetchAs(`${base}/robots.txt`);
if (robots.status !== 200) fail(`robots.txt returned ${robots.status}`);
else {
  const blocksAll = /User-agent:\s*\*[\s\S]*?^Disallow:\s*\/\s*$/im.test(robots.body);
  blocksAll ? fail("robots.txt blocks the whole site (Disallow: /)") : pass("robots.txt allows crawling");
  /^Sitemap:\s*\S+/im.test(robots.body) ? pass("robots.txt points to the sitemap") : warn("robots.txt has no Sitemap line (normal on staging)");
}

// ---------------------------------------------------------------- sitemap.xml
console.log("== sitemap.xml");
const sitemap = await fetchAs(`${base}/sitemap.xml`);
const locs = [...sitemap.body.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => decode(match[1]));
if (sitemap.status !== 200 || !sitemap.body.includes("<urlset")) fail(`sitemap.xml missing or invalid (${sitemap.status})`);
else pass(`sitemap.xml lists ${locs.length} URLs`);
const foreign = locs.filter((loc) => !loc.startsWith(`${base}/`) && loc !== base);
if (foreign.length) {
  fail(`${foreign.length} sitemap URLs use another domain (first: ${foreign[0]}). Set SITE_URL to ${base}.`);
}

// ---------------------------------------------------------------- every page
console.log("== pages (fetched without JavaScript, as Googlebot)");
const titles = new Map();
const descriptions = new Map();
const pages = new Map();

for (const loc of locs) {
  const path = loc.slice(loc.indexOf("/", loc.indexOf("//") + 2)) || "/";
  const page = await fetchAs(`${base}${path}`);
  const problems = [];

  if (page.status !== 200) problems.push(`status ${page.status}`);
  if ((page.headers.get("x-robots-tag") ?? "").includes("noindex")) problems.push("X-Robots-Tag noindex");
  if ((metaContent(page.body, "robots") ?? "").includes("noindex")) problems.push("meta robots noindex");

  const canonical = attr(findTags(page.body, /<link\b[^>]*rel="canonical"[^>]*>/gi)[0] ?? "", "href");
  if (decode(canonical) !== loc) problems.push(`canonical is ${canonical ?? "missing"}`);

  const alternates = Object.fromEntries(
    findTags(page.body, /<link\b[^>]*rel="alternate"[^>]*hreflang="[^"]*"[^>]*>/gi).map((tag) => [attr(tag, "hreflang"), decode(attr(tag, "href"))])
  );
  for (const lang of ["en", "ar", "x-default"]) if (!alternates[lang]) problems.push(`hreflang ${lang} missing`);

  const lang = page.body.match(/<html[^>]*\blang="([^"]+)"/i)?.[1];
  const expectedLang = /\/ar(\/|$)/.test(path) ? "ar" : "en";
  if (lang !== expectedLang) problems.push(`html lang="${lang}" (expected ${expectedLang})`);

  const title = decode(page.body.match(/<title>([\s\S]*?)<\/title>/i)?.[1]?.trim());
  const description = metaContent(page.body, "description");
  if (!title) problems.push("no <title>");
  if (!description) problems.push("no meta description");
  if (title) titles.set(title, [...(titles.get(title) ?? []), path]);
  if (description) descriptions.set(description, [...(descriptions.get(description) ?? []), path]);

  const h1Count = (page.body.match(/<h1\b/gi) ?? []).length;
  if (h1Count !== 1) problems.push(`${h1Count} <h1> headings (expected 1)`);

  const text = visibleText(page.body);
  if (text.length < MIN_TEXT) problems.push(`only ${text.length} characters of text in the HTML (content needs JavaScript)`);

  for (const block of page.body.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    try { JSON.parse(block[1]); } catch { problems.push("invalid JSON-LD structured data"); }
  }
  if (!page.body.includes('"@type":"Organization"')) problems.push("no Organization structured data");
  if (!metaContent(page.body, "og:image")) problems.push("no og:image");

  pages.set(loc, alternates);
  problems.length ? fail(`${path}: ${problems.join("; ")}`) : pass(`${path} (${text.length} chars, "${title}")`);
}

// hreflang links must point at each other (en <-> ar).
console.log("== hreflang pairs");
let brokenPairs = 0;
for (const [loc, alternates] of pages) {
  const partner = pages.get(alternates[/\/ar(\/|$)/.test(new URL(loc).pathname) ? "en" : "ar"]);
  if (!partner || (partner.en !== alternates.en || partner.ar !== alternates.ar)) {
    brokenPairs += 1;
    fail(`${loc}: its language alternate does not link back`);
  }
}
if (!brokenPairs && pages.size) pass(`all ${pages.size} pages link to their other-language version and back`);

console.log("== duplicates");
for (const [title, paths] of titles) if (paths.length > 1) warn(`same <title> "${title}" on ${paths.join(", ")}`);
for (const [, paths] of descriptions) if (paths.length > 1) warn(`same description on ${paths.join(", ")}`);
if ([...titles.values()].every((p) => p.length === 1)) pass("every page has its own title");

// ---------------------------------------------------------------- other signals
console.log("== other signals");
const missing = await fetchAs(`${base}/this-page-does-not-exist-${Date.now()}`);
missing.status === 404 ? pass("unknown URLs return a real 404") : fail(`unknown URL returned ${missing.status} (soft 404)`);

const home = await fetchAs(`${base}/`);
const homeBrowser = await fetchAs(`${base}/`, BROWSER);
const sameContent = Math.abs(visibleText(home.body).length - visibleText(homeBrowser.body).length) < 50;
sameContent ? pass("Googlebot gets the same content as visitors (no cloaking)") : fail("Googlebot and browsers receive different content");

const ogImage = metaContent(home.body, "og:image");
if (ogImage) {
  const imagePath = ogImage.startsWith(base) ? ogImage.slice(base.length) : null;
  const image = imagePath ? await fetchAs(`${base}${imagePath}`) : null;
  image?.status === 200 ? pass("share image (og:image) loads") : warn(`share image not reachable on this domain: ${ogImage}`);
}

console.log(`\nRESULT: ${failures} problem(s), ${warnings} warning(s), ${locs.length} URLs checked`);
process.exit(failures > 0 ? 1 : 0);
