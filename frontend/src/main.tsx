import { createRoot, hydrateRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { QueryClient, hydrate } from "@tanstack/react-query";
import "./index.css";
import { AppProviders } from "./AppProviders";
import { initClientI18n } from "./locales/i18n";
import { readSsrPayload } from "./ssr/runtime";
import { ARABIC_PREFIX, LANG_STORAGE_KEY, isAdminPath, langFromPath, normalizeLang } from "./routing/lang";

const readStoredLang = () => {
  try {
    return normalizeLang(window.localStorage.getItem(LANG_STORAGE_KEY));
  } catch {
    return null;
  }
};

const start = () => {
  const { pathname, search, hash } = window.location;
  const storedLang = readStoredLang();

  // Visitors who chose Arabic (or browse in Arabic without a saved choice)
  // land on the Arabic home page. Only the bare root is redirected, so every
  // shared deep link opens in the language it was written in.
  if (pathname === "/" && (storedLang ?? normalizeLang(navigator.language)) === "ar") {
    window.location.replace(`${ARABIC_PREFIX}${search}${hash}`);
    return;
  }

  const lang = isAdminPath(pathname) ? storedLang ?? normalizeLang(navigator.language) ?? "en" : langFromPath(pathname);
  const i18n = initClientI18n(lang);

  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: 1,
        refetchOnWindowFocus: false,
        staleTime: 60_000,
      },
    },
  });

  const payload = readSsrPayload();
  if (payload?.state) hydrate(queryClient, payload.state);

  const app = (
    <AppProviders
      queryClient={queryClient}
      i18n={i18n}
      router={(children) => <BrowserRouter>{children}</BrowserRouter>}
    />
  );

  const container = document.getElementById("root")!;
  if (payload && container.firstElementChild) {
    hydrateRoot(container, app);
  } else {
    createRoot(container).render(app);
  }
};

start();
