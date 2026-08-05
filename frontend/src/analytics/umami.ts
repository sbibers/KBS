type AnalyticsValue = string | number | boolean;
export type AnalyticsEventData = Record<string, AnalyticsValue | null | undefined>;

const EVENT_DEDUPLICATION_WINDOW_MS = 300;
const recentEvents = new Map<string, number>();

const configuredUrl = () => import.meta.env.VITE_UMAMI_URL?.trim();
const configuredWebsiteId = () => import.meta.env.VITE_UMAMI_WEBSITE_ID?.trim();

const endpoint = () => {
  const baseUrl = configuredUrl();
  if (!baseUrl) return null;
  const normalized = baseUrl.endsWith("/") ? baseUrl : `${baseUrl}/`;
  return new URL("api/send", new URL(normalized, window.location.origin)).toString();
};

const cleanEventData = (data: AnalyticsEventData) =>
  Object.fromEntries(
    Object.entries(data).filter((entry): entry is [string, AnalyticsValue] => entry[1] != null)
  );

const send = (url: string, name?: string, data?: AnalyticsEventData) => {
  const website = configuredWebsiteId();
  const collectUrl = endpoint();
  if (!website || !collectUrl) return;

  const payload = {
    hostname: window.location.hostname,
    language: navigator.language,
    referrer: document.referrer,
    screen: `${window.screen.width}x${window.screen.height}`,
    title: document.title,
    url,
    website,
    ...(name ? { name } : {}),
    ...(data ? { data: cleanEventData(data) } : {}),
  };

  void fetch(collectUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ type: "event", payload }),
    credentials: "omit",
    keepalive: true,
  }).catch((error: unknown) => {
    if (import.meta.env.DEV) console.warn("Umami event could not be sent", error);
  });
};

export const trackPageView = (path: string) => {
  const pathname = path.split(/[?#]/, 1)[0];
  if (pathname === "/admin" || pathname.startsWith("/admin/")) return;
  send(path);
};

export const trackEvent = (eventName: string, eventData: AnalyticsEventData = {}) => {
  if (!configuredUrl() || !configuredWebsiteId()) return;

  const cleaned = cleanEventData(eventData);
  const signature = `${eventName}:${JSON.stringify(cleaned)}`;
  const now = Date.now();
  const lastSentAt = recentEvents.get(signature) ?? 0;
  if (now - lastSentAt < EVENT_DEDUPLICATION_WINDOW_MS) return;

  for (const [key, sentAt] of recentEvents) {
    if (now - sentAt >= EVENT_DEDUPLICATION_WINDOW_MS) recentEvents.delete(key);
  }
  recentEvents.set(signature, now);
  send(`${window.location.pathname}${window.location.search}`, eventName, cleaned);
};

export const analyticsEnabled = () => Boolean(configuredUrl() && configuredWebsiteId());
