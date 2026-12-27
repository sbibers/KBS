import { useMemo, useState, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { useQuery } from "@tanstack/react-query";
import {
  Activity,
  BarChart3,
  Clock3,
  Eye,
  Gauge,
  Globe2,
  Monitor,
  MousePointerClick,
  Radio,
  RefreshCw,
  Smartphone,
  Tablet,
  TrendingDown,
  UserPlus,
  Users,
  type LucideIcon,
} from "lucide-react";
import {
  analyticsApi,
  type AnalyticsDateRange,
  type AnalyticsOverview,
  type TrafficPoint,
} from "@/api/analytics.api";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { EmptyState, ErrorState } from "@/components/ui/States";
import { useSeo } from "@/hooks/useSeo";
import { intlLocale } from "@/utils/localized";

const REFRESH_INTERVAL = 60_000;
const REALTIME_REFRESH_INTERVAL = 10_000;
const CHART_WIDTH = 720;
const CHART_HEIGHT = 230;
const CHART_PADDING = 18;
const MAX_DATE_RANGE_DAYS = 365;

const dateInputValue = (date: Date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const shiftDate = (value: string, days: number) => {
  const date = new Date(`${value}T00:00:00`);
  date.setDate(date.getDate() + days);
  return dateInputValue(date);
};

const defaultDateRange = () => {
  const endDate = new Date();
  const startDate = new Date(endDate);
  startDate.setDate(startDate.getDate() - 29);
  return { startDate: dateInputValue(startDate), endDate: dateInputValue(endDate) };
};

const queryOptions = {
  refetchInterval: REFRESH_INTERVAL,
  staleTime: 55_000,
  retry: 1,
} as const;

const realtimeQueryOptions = {
  refetchInterval: REALTIME_REFRESH_INTERVAL,
  staleTime: 5_000,
  retry: 1,
  refetchOnWindowFocus: true,
} as const;

const AnalyticsSkeleton = () => (
  <div className="animate-pulse">
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 xl:grid-cols-8">
      {Array.from({ length: 8 }).map((_, index) => (
        <Card key={index} className="p-5">
          <div className="h-10 w-10 rounded-xl bg-space-800/8" />
          <div className="mt-4 h-7 w-20 rounded bg-space-800/10" />
          <div className="mt-2 h-3 w-24 rounded bg-space-800/7" />
        </Card>
      ))}
    </div>
    <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-2">
      {Array.from({ length: 8 }).map((_, index) => (
        <Card key={index} className="h-80 p-6">
          <div className="h-5 w-40 rounded bg-space-800/10" />
          <div className="mt-8 h-56 rounded-2xl bg-space-800/5" />
        </Card>
      ))}
    </div>
  </div>
);

const MetricCard = ({
  label,
  value,
  icon: Icon,
  tone,
}: {
  label: string;
  value: string;
  icon: LucideIcon;
  tone: string;
}) => (
  <Card className="p-5">
    <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${tone}`}>
      <Icon size={18} />
    </div>
    <p className="mt-4 text-2xl font-extrabold text-space-900">{value}</p>
    <p className="mt-1 text-xs font-medium text-space-800/50">{label}</p>
  </Card>
);

const ChartCard = ({ title, subtitle, children }: { title: string; subtitle?: string; children: ReactNode }) => (
  <Card className="p-5 sm:p-6">
    <div>
      <h2 className="text-base font-bold text-space-900">{title}</h2>
      {subtitle && <p className="mt-1 text-xs text-space-800/45">{subtitle}</p>}
    </div>
    <div className="mt-6">{children}</div>
  </Card>
);

const PanelLoading = () => (
  <div className="animate-pulse space-y-4 py-4">
    {Array.from({ length: 5 }).map((_, index) => (
      <div key={index} className="space-y-2">
        <div className="h-3 rounded bg-space-800/8" style={{ width: `${72 - index * 5}%` }} />
        <div className="h-2 rounded-full bg-space-800/5" />
      </div>
    ))}
  </div>
);

const HorizontalBars = ({
  items,
  emptyLabel,
}: {
  items: Array<{ label: string; value: number; detail?: string }>;
  emptyLabel: string;
}) => {
  const { i18n } = useTranslation();
  if (items.length === 0) return <EmptyState label={emptyLabel} icon={<BarChart3 size={24} />} />;
  const maximum = Math.max(...items.map((item) => item.value), 1);

  return (
    <div className="space-y-4">
      {items.map((item, index) => (
        <div key={`${item.label}-${index}`}>
          <div className="mb-1.5 flex items-center justify-between gap-4 text-xs">
            <span className="min-w-0 truncate font-semibold text-space-800" title={item.label}>
              {item.label}
            </span>
            <span className="shrink-0 font-bold text-space-900">{item.value.toLocaleString(intlLocale(i18n.language))}</span>
          </div>
          {item.detail && <p className="mb-1.5 truncate text-[11px] text-space-800/40">{item.detail}</p>}
          <div className="h-2 overflow-hidden rounded-full bg-space-800/6">
            <div
              className="h-full rounded-full bg-green-500 transition-[width] duration-500 motion-reduce:transition-none"
              style={{ width: `${Math.max((item.value / maximum) * 100, item.value > 0 ? 3 : 0)}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
};

const TrafficChart = ({ data, emptyLabel }: { data: TrafficPoint[]; emptyLabel: string }) => {
  const { t, i18n } = useTranslation();
  const paths = useMemo(() => {
    const maximum = Math.max(...data.flatMap((point) => [point.users, point.sessions, point.pageViews]), 1);
    const x = (index: number) =>
      CHART_PADDING + (index / Math.max(data.length - 1, 1)) * (CHART_WIDTH - CHART_PADDING * 2);
    const y = (value: number) =>
      CHART_HEIGHT - CHART_PADDING - (value / maximum) * (CHART_HEIGHT - CHART_PADDING * 2);
    const build = (key: "users" | "sessions" | "pageViews") =>
      data.map((point, index) => `${x(index)},${y(point[key])}`).join(" ");

    return { users: build("users"), sessions: build("sessions"), pageViews: build("pageViews") };
  }, [data]);

  if (data.length === 0) return <EmptyState label={emptyLabel} icon={<BarChart3 size={24} />} />;

  const formatDate = (date: string) =>
    new Intl.DateTimeFormat(intlLocale(i18n.language), { month: "short", day: "numeric" }).format(new Date(`${date}T00:00:00`));

  return (
    <div>
      <div className="mb-5 flex flex-wrap gap-x-5 gap-y-2 text-xs text-space-800/55">
        <span className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full bg-green-500" />{t("admin.analytics.users")}</span>
        <span className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full bg-fawn-600" />{t("admin.analytics.sessions")}</span>
        <span className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full bg-space-700" />{t("admin.analytics.pageViews")}</span>
      </div>
      <div className="overflow-hidden rounded-2xl bg-space-50/70 p-3">
        <svg
          viewBox={`0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`}
          className="h-56 w-full"
          role="img"
          aria-label={t("admin.analytics.trafficOverTime")}
        >
          {[0.25, 0.5, 0.75].map((position) => (
            <line
              key={position}
              x1={CHART_PADDING}
              x2={CHART_WIDTH - CHART_PADDING}
              y1={CHART_HEIGHT * position}
              y2={CHART_HEIGHT * position}
              stroke="currentColor"
              className="text-space-800/8"
              strokeDasharray="5 7"
            />
          ))}
          <polyline points={paths.pageViews} fill="none" stroke="var(--color-space-700)" strokeWidth="3" />
          <polyline points={paths.sessions} fill="none" stroke="var(--color-fawn-600)" strokeWidth="3" />
          <polyline points={paths.users} fill="none" stroke="var(--color-green-500)" strokeWidth="3.5" />
        </svg>
      </div>
      <div className="mt-2 flex justify-between text-[11px] text-space-800/40">
        <span>{formatDate(data[0].date)}</span>
        <span>{formatDate(data[data.length - 1].date)}</span>
      </div>
    </div>
  );
};

const formatDuration = (seconds: number, locale: string) => {
  const rounded = Math.round(seconds);
  const minutes = Math.floor(rounded / 60);
  const remainder = rounded % 60;
  const minute = new Intl.NumberFormat(intlLocale(locale), { style: "unit", unit: "minute", unitDisplay: "narrow" });
  const second = new Intl.NumberFormat(intlLocale(locale), { style: "unit", unit: "second", unitDisplay: "narrow" });
  return `${minute.format(minutes)} ${second.format(remainder)}`;
};

export const AnalyticsPage = () => {
  const { t, i18n } = useTranslation();
  useSeo(t("admin.analytics.title"));
  const [dateRange, setDateRange] = useState<Required<AnalyticsDateRange>>(defaultDateRange);
  const today = dateInputValue(new Date());

  const updateStartDate = (startDate: string) => {
    if (!startDate) return;
    setDateRange((current) => ({
      startDate,
      endDate: current.endDate < startDate
        ? startDate
        : current.endDate > shiftDate(startDate, MAX_DATE_RANGE_DAYS)
          ? shiftDate(startDate, MAX_DATE_RANGE_DAYS)
          : current.endDate,
    }));
  };

  const updateEndDate = (endDate: string) => {
    if (!endDate) return;
    setDateRange((current) => ({
      startDate: current.startDate > endDate
        ? endDate
        : current.startDate < shiftDate(endDate, -MAX_DATE_RANGE_DAYS)
          ? shiftDate(endDate, -MAX_DATE_RANGE_DAYS)
          : current.startDate,
      endDate,
    }));
  };

  const rangeLabel = useMemo(() => {
    const formatter = new Intl.DateTimeFormat(intlLocale(i18n.language), { dateStyle: "medium" });
    return `${formatter.format(new Date(`${dateRange.startDate}T00:00:00`))} – ${formatter.format(new Date(`${dateRange.endDate}T00:00:00`))}`;
  }, [dateRange.endDate, dateRange.startDate, i18n.language]);

  const rangeKey = [dateRange.startDate, dateRange.endDate];
  const overview = useQuery({ queryKey: ["analytics", "overview", ...rangeKey], queryFn: () => analyticsApi.overview(dateRange), ...queryOptions });
  const pages = useQuery({ queryKey: ["analytics", "pages", ...rangeKey], queryFn: () => analyticsApi.pages(dateRange), ...queryOptions });
  const sources = useQuery({ queryKey: ["analytics", "sources", ...rangeKey], queryFn: () => analyticsApi.sources(dateRange), ...queryOptions });
  const countries = useQuery({ queryKey: ["analytics", "countries", ...rangeKey], queryFn: () => analyticsApi.countries(dateRange), ...queryOptions });
  const devices = useQuery({ queryKey: ["analytics", "devices", ...rangeKey], queryFn: () => analyticsApi.devices(dateRange), ...queryOptions });
  const browsers = useQuery({ queryKey: ["analytics", "browsers", ...rangeKey], queryFn: () => analyticsApi.browsers(dateRange), ...queryOptions });
  const events = useQuery({ queryKey: ["analytics", "events", ...rangeKey], queryFn: () => analyticsApi.events(dateRange), ...queryOptions });
  const realtime = useQuery({ queryKey: ["analytics", "realtime"], queryFn: analyticsApi.realtime, ...realtimeQueryOptions });
  const queries = [overview, pages, sources, countries, devices, browsers, events, realtime];
  const isFetching = queries.some((query) => query.isFetching);
  const number = new Intl.NumberFormat(intlLocale(i18n.language), { maximumFractionDigits: 0 });
  const percent = new Intl.NumberFormat(intlLocale(i18n.language), { style: "percent", maximumFractionDigits: 1 });

  const retryAll = () => {
    queries.forEach((query) => void query.refetch());
  };

  const metrics = (data: AnalyticsOverview) => [
    { label: t("admin.analytics.visitors"), value: number.format(data.activeUsers), icon: Activity, tone: "bg-green-50 text-green-600" },
    { label: t("admin.analytics.users"), value: number.format(data.users), icon: Users, tone: "bg-fawn-50 text-fawn-700" },
    { label: t("admin.analytics.sessions"), value: number.format(data.sessions), icon: MousePointerClick, tone: "bg-space-800/8 text-space-800" },
    { label: t("admin.analytics.pageViews"), value: number.format(data.pageViews), icon: Eye, tone: "bg-green-50 text-green-600" },
    { label: t("admin.analytics.bounceRate"), value: percent.format(data.bounceRate), icon: TrendingDown, tone: "bg-fawn-50 text-fawn-700" },
    { label: t("admin.analytics.engagementRate"), value: percent.format(data.engagementRate), icon: Gauge, tone: "bg-space-800/8 text-space-800" },
    { label: t("admin.analytics.averageSessionDuration"), value: formatDuration(data.averageSessionDuration, i18n.language), icon: Clock3, tone: "bg-green-50 text-green-600" },
    { label: t("admin.analytics.newUsers"), value: number.format(data.newUsers), icon: UserPlus, tone: "bg-fawn-50 text-fawn-700" },
  ];

  return (
    <div>
      <AdminPageHeader title={t("admin.analytics.title")}>
        <div className="flex flex-wrap items-end justify-end gap-2">
          <label className="flex flex-col gap-1 text-xs font-medium text-space-800/55">
            <span>{t("admin.analytics.startDate")}</span>
            <input
              type="date"
              value={dateRange.startDate}
              min="2015-08-14"
              max={dateRange.endDate}
              onChange={(event) => updateStartDate(event.target.value)}
              className="w-[8.75rem] rounded-xl border border-space-800/15 bg-white px-3 py-2 text-sm text-space-900 focus:border-green-500/60 focus:outline-none focus:ring-2 focus:ring-green-500/30"
              dir="ltr"
            />
          </label>
          <label className="flex flex-col gap-1 text-xs font-medium text-space-800/55">
            <span>{t("admin.analytics.endDate")}</span>
            <input
              type="date"
              value={dateRange.endDate}
              min={dateRange.startDate}
              max={today}
              onChange={(event) => updateEndDate(event.target.value)}
              className="w-[8.75rem] rounded-xl border border-space-800/15 bg-white px-3 py-2 text-sm text-space-900 focus:border-green-500/60 focus:outline-none focus:ring-2 focus:ring-green-500/30"
              dir="ltr"
            />
          </label>
          <Button variant="outline" size="sm" icon={<RefreshCw size={15} />} loading={isFetching} onClick={retryAll}>
            {t("admin.analytics.refresh")}
          </Button>
        </div>
      </AdminPageHeader>

      <p className="-mt-5 mb-7 text-sm text-space-800/50">{rangeLabel}</p>

      {overview.isPending && <AnalyticsSkeleton />}
      {overview.isError && !overview.data && <ErrorState message={t("admin.analytics.error")} onRetry={retryAll} />}

      {overview.data && (
        <>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 xl:grid-cols-8">
            {metrics(overview.data).map((metric) => <MetricCard key={metric.label} {...metric} />)}
          </div>

          <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-2">
            <ChartCard title={t("admin.analytics.trafficOverTime")} subtitle={rangeLabel}>
              <TrafficChart data={overview.data.trafficOverTime} emptyLabel={t("admin.analytics.noData")} />
            </ChartCard>

            <ChartCard title={t("admin.analytics.realtimeVisitors")} subtitle={t("admin.analytics.last30Minutes")}>
              {realtime.isPending && <PanelLoading />}
              {realtime.isError && <ErrorState message={t("admin.analytics.error")} onRetry={() => void realtime.refetch()} />}
              {realtime.data && (
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-[150px_1fr] sm:items-center">
                  <div className="flex flex-col items-center justify-center rounded-2xl bg-green-50 p-6 text-center">
                    <span className="relative flex h-12 w-12 items-center justify-center rounded-full bg-green-100 text-green-700">
                      <Radio size={22} />
                      <span className="absolute inset-0 animate-ping rounded-full border border-green-500/30 motion-reduce:animate-none" />
                    </span>
                    <p className="mt-3 text-4xl font-extrabold text-space-900">{number.format(realtime.data.activeUsers)}</p>
                    <p className="mt-1 text-xs font-semibold text-space-800/55">{t("admin.analytics.activeNow")}</p>
                  </div>
                  <HorizontalBars
                    items={realtime.data.topActivePages.map((item) => ({ label: item.page, value: item.activeUsers }))}
                    emptyLabel={t("admin.analytics.noRealtimeData")}
                  />
                </div>
              )}
            </ChartCard>

            <ChartCard title={t("admin.analytics.topPages")}>
              {pages.isPending && <PanelLoading />}
              {pages.isError && <ErrorState message={t("admin.analytics.error")} onRetry={() => void pages.refetch()} />}
              {pages.data && (
                <HorizontalBars
                  items={pages.data.pages.map((item) => ({ label: item.title || item.path, detail: item.path, value: item.pageViews }))}
                  emptyLabel={t("admin.analytics.noData")}
                />
              )}
            </ChartCard>

            <ChartCard title={t("admin.analytics.trafficSources")}>
              {sources.isPending && <PanelLoading />}
              {sources.isError && <ErrorState message={t("admin.analytics.error")} onRetry={() => void sources.refetch()} />}
              {sources.data && (
                <HorizontalBars
                  items={sources.data.sources.map((item) => ({ label: item.source || t("admin.analytics.direct"), detail: item.medium, value: item.sessions }))}
                  emptyLabel={t("admin.analytics.noData")}
                />
              )}
            </ChartCard>

            <ChartCard title={t("admin.analytics.countries")}>
              {countries.isPending && <PanelLoading />}
              {countries.isError && <ErrorState message={t("admin.analytics.error")} onRetry={() => void countries.refetch()} />}
              {countries.data && (
                <HorizontalBars
                  items={countries.data.countries.map((item) => ({ label: item.country, value: item.users }))}
                  emptyLabel={t("admin.analytics.noData")}
                />
              )}
            </ChartCard>

            <ChartCard title={t("admin.analytics.devices")}>
              {devices.isPending && <PanelLoading />}
              {devices.isError && <ErrorState message={t("admin.analytics.error")} onRetry={() => void devices.refetch()} />}
              {devices.data && (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  {devices.data.devices.map((item) => {
                    const icons = { desktop: Monitor, mobile: Smartphone, tablet: Tablet };
                    const DeviceIcon = icons[item.device];
                    return (
                      <div key={item.device} className="rounded-2xl bg-space-50 p-5 text-center">
                        <DeviceIcon size={22} className="mx-auto text-green-600" />
                        <p className="mt-3 text-2xl font-extrabold text-space-900">{number.format(item.users)}</p>
                        <p className="mt-1 text-xs font-semibold capitalize text-space-800/50">{t(`admin.analytics.${item.device}`)}</p>
                      </div>
                    );
                  })}
                </div>
              )}
            </ChartCard>

            <ChartCard title={t("admin.analytics.browsers")}>
              {browsers.isPending && <PanelLoading />}
              {browsers.isError && <ErrorState message={t("admin.analytics.error")} onRetry={() => void browsers.refetch()} />}
              {browsers.data && (
                <HorizontalBars
                  items={browsers.data.browsers.map((item) => ({
                    label: item.browser,
                    detail: `${number.format(item.sessions)} ${t("admin.analytics.sessions")}`,
                    value: item.users,
                  }))}
                  emptyLabel={t("admin.analytics.noData")}
                />
              )}
            </ChartCard>

            <ChartCard title={t("admin.analytics.events")}>
              {events.isPending && <PanelLoading />}
              {events.isError && <ErrorState message={t("admin.analytics.error")} onRetry={() => void events.refetch()} />}
              {events.data && (
                <HorizontalBars
                  items={events.data.events.map((item) => ({
                    label: item.event,
                    detail: `${number.format(item.users)} ${t("admin.analytics.users")}`,
                    value: item.eventCount,
                  }))}
                  emptyLabel={t("admin.analytics.noData")}
                />
              )}
            </ChartCard>
          </div>

          <div className="mt-4 flex items-center gap-2 text-xs text-space-800/35">
            <Globe2 size={13} />
            <span>{t("admin.analytics.autoRefresh")}</span>
          </div>
        </>
      )}
    </div>
  );
};
