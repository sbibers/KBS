import ReactGA from "react-ga4";

type AnalyticsValue = string | number | boolean;
export type AnalyticsParameters = Record<string, AnalyticsValue | null | undefined>;

let initialized = false;
let lastPagePath = "";
const recentEvents = new Map<string, number>();

const isPublicPath = (path: string) => !path.startsWith("/admin");

const getMeasurementId = () => import.meta.env.VITE_GA_MEASUREMENT_ID?.trim();

const setAnalyticsCollectionEnabled = (enabled: boolean) => {
  const measurementId = getMeasurementId();
  if (!measurementId || typeof window === "undefined") return;

  // Google documents this property as the programmatic, per-stream opt-out.
  // Keep it enabled for every admin route so enhanced-measurement events
  // (scroll, history changes, engagement, etc.) cannot leak from the CMS.
  (window as unknown as Record<string, unknown>)[`ga-disable-${measurementId}`] = !enabled;
};

const cleanParameters = (parameters: AnalyticsParameters) =>
  Object.fromEntries(
    Object.entries(parameters).filter((entry): entry is [string, AnalyticsValue] => entry[1] != null)
  );

export const initializeAnalytics = () => {
  if (initialized) return true;

  const measurementId = getMeasurementId();
  if (!measurementId) return false;

  const canCollect = isPublicPath(window.location.pathname);
  setAnalyticsCollectionEnabled(canCollect);
  if (!canCollect) return false;

  try {
    ReactGA.initialize(measurementId, {
      gtagOptions: {
        send_page_view: false,
        ...(import.meta.env.DEV ? { debug_mode: true } : {}),
      },
    });
    initialized = true;
  } catch (error) {
    if (import.meta.env.DEV) console.warn("Google Analytics could not be initialized", error);
  }

  return initialized;
};

export const syncAnalyticsRoute = (path: string) => {
  const canCollect = isPublicPath(path);
  setAnalyticsCollectionEnabled(canCollect);

  if (!canCollect) {
    lastPagePath = "";
    return false;
  }

  return initialized || initializeAnalytics();
};

export const trackPublicPageView = (path: string) => {
  if (!isPublicPath(path)) {
    setAnalyticsCollectionEnabled(false);
    lastPagePath = "";
    return;
  }
  if (!initialized && !initializeAnalytics()) return;
  if (lastPagePath === path) return;

  lastPagePath = path;
  try {
    ReactGA.send({
      hitType: "pageview",
      page: path,
      page_path: path,
      page_location: `${window.location.origin}${path}`,
      title: document.title,
      ...(import.meta.env.DEV ? { debug_mode: true } : {}),
    });
  } catch (error) {
    if (import.meta.env.DEV) console.warn("Google Analytics page view was not sent", error);
  }
};

export const trackPublicEvent = (name: string, parameters: AnalyticsParameters = {}) => {
  if (!isPublicPath(window.location.pathname)) return;
  if (!initialized && !initializeAnalytics()) return;

  const cleaned = cleanParameters(parameters);
  const signature = `${name}:${JSON.stringify(cleaned)}`;
  const now = Date.now();
  const lastSentAt = recentEvents.get(signature) ?? 0;

  // Prevent development StrictMode from duplicating effect-driven events.
  if (now - lastSentAt < 300) return;
  recentEvents.set(signature, now);

  try {
    ReactGA.event(name, {
      ...cleaned,
      ...(import.meta.env.DEV ? { debug_mode: true } : {}),
    });
  } catch (error) {
    if (import.meta.env.DEV) console.warn(`Google Analytics event "${name}" was not sent`, error);
  }
};

export const analyticsEnabled = () => initialized;
