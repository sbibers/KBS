import { useEffect, useLayoutEffect } from "react";
import { useLocation } from "react-router-dom";
import { syncAnalyticsRoute, trackPublicEvent, trackPublicPageView } from "@/analytics/ga";

const socialDomains: Record<string, string> = {
  "facebook.com": "facebook",
  "web.facebook.com": "facebook",
  "instagram.com": "instagram",
  "linkedin.com": "linkedin",
};

const getSocialNetwork = (hostname: string) => {
  const normalized = hostname.replace(/^www\./, "").toLowerCase();
  return Object.entries(socialDomains).find(([domain]) => normalized === domain || normalized.endsWith(`.${domain}`))?.[1];
};

export const AnalyticsTracker = () => {
  const location = useLocation();

  useLayoutEffect(() => {
    syncAnalyticsRoute(location.pathname);
  }, [location.pathname]);

  useEffect(() => {
    const path = `${location.pathname}${location.search}`;
    const frame = window.requestAnimationFrame(() => trackPublicPageView(path));
    return () => window.cancelAnimationFrame(frame);
  }, [location.pathname, location.search]);

  useEffect(() => {
    const trackLink = (event: MouseEvent) => {
      const target = event.target;
      if (!(target instanceof Element)) return;

      const link = target.closest("a");
      if (!link || window.location.pathname.startsWith("/admin")) return;

      const rawHref = link.getAttribute("href") ?? "";
      const language = document.documentElement.lang || "en";
      const locationPath = window.location.pathname;

      if (rawHref.startsWith("tel:")) {
        trackPublicEvent("click_phone", { language, page_path: locationPath });
        return;
      }

      if (rawHref.startsWith("mailto:")) {
        trackPublicEvent("click_email", { language, page_path: locationPath });
        return;
      }

      if (rawHref.startsWith("whatsapp:") || /(?:wa\.me|whatsapp\.com)/i.test(rawHref)) {
        trackPublicEvent("click_whatsapp", { language, page_path: locationPath });
        return;
      }

      let url: URL;
      try {
        url = new URL(link.href, window.location.href);
      } catch {
        return;
      }

      const network = getSocialNetwork(url.hostname);
      if (network) {
        trackPublicEvent("click_social", {
          social_network: network,
          link_domain: url.hostname,
          language,
          page_path: locationPath,
        });
        return;
      }

      const downloadName = `${link.download} ${url.pathname}`.toLowerCase();
      if (/(?:cv|resume).*(?:pdf|doc|docx)|(?:pdf|doc|docx).*(?:cv|resume)/.test(downloadName)) {
        trackPublicEvent("download_cv", {
          file_extension: url.pathname.split(".").pop()?.toLowerCase(),
          link_domain: url.hostname,
          language,
          page_path: locationPath,
        });
      }
    };

    document.addEventListener("click", trackLink);
    return () => document.removeEventListener("click", trackLink);
  }, []);

  return null;
};
