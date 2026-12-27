import { officialContact } from "@/content/officialContent";
import { ARABIC_PREFIX, langFromPath, localizePath, stripLang, type Lang } from "@/routing/lang";

export const SITE_NAME = "KBS";
export const OG_IMAGE_PATH = "/og-image.jpg";
export const LOGO_PATH = "/kbs-logo.png";

export interface HeadInput {
  title: string;
  description?: string;
  pathname: string;
  siteUrl: string;
  noindex?: boolean;
}

export type HeadTag =
  | { kind: "title"; text: string }
  | { kind: "meta"; attr: "name" | "property"; key: string; content: string }
  | { kind: "link"; rel: string; href: string; hreflang?: string };

const trimSlash = (url: string) => url.replace(/\/+$/, "");

export const absoluteUrl = (siteUrl: string, path: string) => `${trimSlash(siteUrl)}${path === "/" ? "/" : path}`;

const ogLocale = (lang: Lang) => (lang === "ar" ? "ar_JO" : "en_US");

/** Every head tag that depends on the current page (shared by SSR and the browser). */
export const buildHeadTags = ({ title, description, pathname, siteUrl, noindex }: HeadInput): HeadTag[] => {
  const lang = langFromPath(pathname);
  const basePath = stripLang(pathname);
  const enUrl = absoluteUrl(siteUrl, localizePath(basePath, "en"));
  const arUrl = absoluteUrl(siteUrl, localizePath(basePath, "ar"));
  const canonical = lang === "ar" ? arUrl : enUrl;
  const image = absoluteUrl(siteUrl, OG_IMAGE_PATH);

  const tags: HeadTag[] = [
    { kind: "title", text: title },
    { kind: "link", rel: "canonical", href: canonical },
    { kind: "link", rel: "alternate", hreflang: "en", href: enUrl },
    { kind: "link", rel: "alternate", hreflang: "ar", href: arUrl },
    { kind: "link", rel: "alternate", hreflang: "x-default", href: enUrl },
    { kind: "meta", attr: "property", key: "og:type", content: "website" },
    { kind: "meta", attr: "property", key: "og:site_name", content: SITE_NAME },
    { kind: "meta", attr: "property", key: "og:title", content: title },
    { kind: "meta", attr: "property", key: "og:url", content: canonical },
    { kind: "meta", attr: "property", key: "og:image", content: image },
    { kind: "meta", attr: "property", key: "og:image:width", content: "1200" },
    { kind: "meta", attr: "property", key: "og:image:height", content: "630" },
    { kind: "meta", attr: "property", key: "og:image:alt", content: "Khalil A. Business Solutions Enterprise (KBS)" },
    { kind: "meta", attr: "property", key: "og:locale", content: ogLocale(lang) },
    { kind: "meta", attr: "property", key: "og:locale:alternate", content: ogLocale(lang === "ar" ? "en" : "ar") },
    { kind: "meta", attr: "name", key: "twitter:card", content: "summary_large_image" },
    { kind: "meta", attr: "name", key: "twitter:title", content: title },
    { kind: "meta", attr: "name", key: "twitter:image", content: image },
    { kind: "meta", attr: "name", key: "robots", content: noindex ? "noindex, nofollow" : "index, follow" },
  ];

  if (description) {
    tags.push(
      { kind: "meta", attr: "name", key: "description", content: description },
      { kind: "meta", attr: "property", key: "og:description", content: description },
      { kind: "meta", attr: "name", key: "twitter:description", content: description }
    );
  }

  return tags;
};

/** schema.org Organization data for KBS (rendered once on every page). */
export const organizationJsonLd = (siteUrl: string) => ({
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": `${trimSlash(siteUrl)}/#organization`,
  name: "Khalil A. Business Solutions Enterprise",
  alternateName: ["KBS", "مؤسسة خليل أ. لحلول الأعمال"],
  url: absoluteUrl(siteUrl, "/"),
  logo: absoluteUrl(siteUrl, LOGO_PATH),
  image: absoluteUrl(siteUrl, OG_IMAGE_PATH),
  description:
    "KBS is a specialized accounting and business advisory firm providing financial management, online accounting, accounting outsourcing, tax advisory, and business consulting services.",
  email: officialContact.email,
  telephone: officialContact.phone.replace(/\s/g, ""),
  address: {
    "@type": "PostalAddress",
    streetAddress: "Al-Kaswa St., Al-Rabieh",
    addressLocality: "Amman",
    addressCountry: "JO",
  },
  hasMap: officialContact.address.mapUrl,
  areaServed: ["JO", "SA", "IQ"],
  sameAs: [
    officialContact.socials.linkedin.href,
    officialContact.socials.facebook.href,
    officialContact.socials.instagram.href,
  ],
  contactPoint: {
    "@type": "ContactPoint",
    contactType: "customer service",
    email: officialContact.email,
    telephone: officialContact.phone.replace(/\s/g, ""),
    availableLanguage: ["English", "Arabic"],
  },
});

const escapeHtml = (value: string) =>
  value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** HTML string of the head tags, used by the SSR server. */
export const renderHeadTags = (tags: HeadTag[], siteUrl: string) =>
  [
    ...tags.map((tag) => {
      if (tag.kind === "title") return `<title>${escapeHtml(tag.text)}</title>`;
      if (tag.kind === "meta") return `<meta ${tag.attr}="${tag.key}" content="${escapeHtml(tag.content)}" data-kbs-head />`;
      return `<link rel="${tag.rel}"${tag.hreflang ? ` hreflang="${tag.hreflang}"` : ""} href="${escapeHtml(tag.href)}" data-kbs-head />`;
    }),
    `<script type="application/ld+json">${JSON.stringify(organizationJsonLd(siteUrl)).replace(/</g, "\\u003c")}</script>`,
  ].join("\n    ");

/** Updates document.head after client-side navigation. */
export const applyHeadTags = (tags: HeadTag[]) => {
  for (const tag of tags) {
    if (tag.kind === "title") {
      document.title = tag.text;
      continue;
    }
    if (tag.kind === "meta") {
      let element = document.head.querySelector<HTMLMetaElement>(`meta[${tag.attr}="${tag.key}"]`);
      if (!element) {
        element = document.createElement("meta");
        element.setAttribute(tag.attr, tag.key);
        element.setAttribute("data-kbs-head", "");
        document.head.appendChild(element);
      }
      element.setAttribute("content", tag.content);
      continue;
    }
    const selector = tag.hreflang
      ? `link[rel="${tag.rel}"][hreflang="${tag.hreflang}"]`
      : `link[rel="${tag.rel}"]:not([hreflang])`;
    let element = document.head.querySelector<HTMLLinkElement>(selector);
    if (!element) {
      element = document.createElement("link");
      element.rel = tag.rel;
      if (tag.hreflang) element.hreflang = tag.hreflang;
      element.setAttribute("data-kbs-head", "");
      document.head.appendChild(element);
    }
    element.href = tag.href;
  }
};

export { ARABIC_PREFIX };
