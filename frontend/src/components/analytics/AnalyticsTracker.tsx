import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { trackAnalyticsEvent, trackPageView } from "@/analytics/ga";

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

  useEffect(() => {
    const path = `${location.pathname}${location.search}`;
    const frame = window.requestAnimationFrame(() => trackPageView(path));
    return () => window.cancelAnimationFrame(frame);
  }, [location.pathname, location.search]);

  useEffect(() => {
    const trackLink = (event: MouseEvent) => {
      const target = event.target;
      if (!(target instanceof Element)) return;

      const link = target.closest("a");
      if (!link) {
        const button = target.closest("button");
        if (!button) return;
        trackAnalyticsEvent("button_click", {
          button_text: button.textContent?.trim().replace(/\s+/g, " ").slice(0, 100),
          button_type: button.type || "button",
          page_path: window.location.pathname,
        });
        return;
      }

      const rawHref = link.getAttribute("href") ?? "";
      const language = document.documentElement.lang || "en";
      const locationPath = window.location.pathname;

      if (rawHref.startsWith("tel:")) {
        trackAnalyticsEvent("click_phone", { language, page_path: locationPath });
        return;
      }

      if (rawHref.startsWith("mailto:")) {
        trackAnalyticsEvent("click_email", { language, page_path: locationPath });
        return;
      }

      if (rawHref.startsWith("whatsapp:") || /(?:wa\.me|whatsapp\.com)/i.test(rawHref)) {
        trackAnalyticsEvent("click_whatsapp", { language, page_path: locationPath });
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
        trackAnalyticsEvent("click_social", {
          social_network: network,
          link_domain: url.hostname,
          language,
          page_path: locationPath,
        });
        return;
      }

      const downloadName = `${link.download} ${url.pathname}`.toLowerCase();
      if (/(?:cv|resume).*(?:pdf|doc|docx)|(?:pdf|doc|docx).*(?:cv|resume)/.test(downloadName)) {
        trackAnalyticsEvent("download_cv", {
          file_extension: url.pathname.split(".").pop()?.toLowerCase(),
          link_domain: url.hostname,
          language,
          page_path: locationPath,
        });
        return;
      }

      if (url.origin === window.location.origin) {
        const destination = `${url.pathname}${url.search}${url.hash}`;
        trackAnalyticsEvent("navigation_click", {
          link_url: destination,
          link_text: link.textContent?.trim().replace(/\s+/g, " ").slice(0, 100),
          page_path: locationPath,
        });

        if (/^\/services\/[^/]+\/?$/.test(url.pathname)) {
          trackAnalyticsEvent("click_service", {
            service_id: url.pathname.split("/")[2],
            page_path: locationPath,
          });
        } else if (/^\/projects\/[^/]+\/?$/.test(url.pathname)) {
          trackAnalyticsEvent("open_project", {
            project_id: url.pathname.split("/")[2],
            page_path: locationPath,
          });
        }
      }
    };

    const trackSearch = (event: SubmitEvent) => {
      const form = event.target;
      if (!(form instanceof HTMLFormElement)) return;

      const searchInput = form.querySelector<HTMLInputElement>(
        'input[type="search"], input[name="search"], input[name="query"], input[name="q"]'
      );
      const searchTerm = searchInput?.value.trim();
      if (!searchTerm) return;

      trackAnalyticsEvent("search", {
        search_term: searchTerm.slice(0, 100),
        page_path: window.location.pathname,
      });
    };

    // Capture before React Router mutates history so click events retain the
    // page the user clicked from, not the destination page.
    document.addEventListener("click", trackLink, { capture: true });
    document.addEventListener("submit", trackSearch, { capture: true });
    return () => {
      document.removeEventListener("click", trackLink, { capture: true });
      document.removeEventListener("submit", trackSearch, { capture: true });
    };
  }, []);

  return null;
};
