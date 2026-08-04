import ReactGA from "react-ga4";

type AnalyticsValue = string | number | boolean;
export type AnalyticsParameters = Record<string, AnalyticsValue | null | undefined>;

let initialized = false;
let initialPageViewTracked = false;
let lastFallbackPageView: { path: string; sentAt: number } | null = null;
const recentEvents = new Map<string, number>();
const EVENT_DEDUPLICATION_WINDOW_MS = 300;

const getMeasurementId = () => import.meta.env.VITE_GA_MEASUREMENT_ID?.trim();

const cleanParameters = (parameters: AnalyticsParameters) =>
  Object.fromEntries(
    Object.entries(parameters).filter((entry): entry is [string, AnalyticsValue] => entry[1] != null)
  );

export const initializeAnalytics = () => {
  if (initialized) return true;

  const measurementId = getMeasurementId();
  if (!measurementId) return false;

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

const sendPageView = (path: string) => {
  ReactGA.send({
    hitType: "pageview",
    page: path,
    page_path: path,
    page_location: `${window.location.origin}${path}`,
    title: document.title,
    ...(import.meta.env.DEV ? { debug_mode: true } : {}),
  });
};

const googleTagIsReady = () => {
  const measurementId = getMeasurementId();
  const tagManager = (window as Window & {
    google_tag_manager?: Record<string, unknown>;
  }).google_tag_manager;

  return Boolean(measurementId && tagManager?.[measurementId]);
};

export const trackPageView = (path: string) => {
  if (!initialized && !initializeAnalytics()) return;

  try {
    if (!initialPageViewTracked) {
      sendPageView(path);
      initialPageViewTracked = true;
      return;
    }

    // The GA4 stream owns SPA page views through Enhanced Measurement once
    // its browser-history listener is installed. Before the async tag is
    // ready, that listener does not exist yet, so send a fallback page view
    // for early navigation. This closes the startup race without duplicating
    // later history-based page views.
    if (googleTagIsReady()) return;

    const now = Date.now();
    if (
      lastFallbackPageView?.path === path &&
      now - lastFallbackPageView.sentAt < EVENT_DEDUPLICATION_WINDOW_MS
    ) return;

    sendPageView(path);
    lastFallbackPageView = { path, sentAt: now };
  } catch (error) {
    if (import.meta.env.DEV) console.warn("Google Analytics page view was not sent", error);
  }
};

export const trackAnalyticsEvent = (name: string, parameters: AnalyticsParameters = {}) => {
  if (!initialized && !initializeAnalytics()) return;

  const cleaned = cleanParameters(parameters);
  const signature = `${name}:${JSON.stringify(cleaned)}`;
  const now = Date.now();
  const lastSentAt = recentEvents.get(signature) ?? 0;

  // Prevent development StrictMode from duplicating effect-driven events.
  if (now - lastSentAt < EVENT_DEDUPLICATION_WINDOW_MS) return;
  for (const [eventSignature, sentAt] of recentEvents) {
    if (now - sentAt >= EVENT_DEDUPLICATION_WINDOW_MS) recentEvents.delete(eventSignature);
  }
  recentEvents.set(signature, now);

  try {
    ReactGA.event(name, {
      page_location: window.location.href,
      page_title: document.title,
      ...cleaned,
      ...(import.meta.env.DEV ? { debug_mode: true } : {}),
    });
  } catch (error) {
    if (import.meta.env.DEV) console.warn(`Google Analytics event "${name}" was not sent`, error);
  }
};

export const analyticsEnabled = () => initialized;
