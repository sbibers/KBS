import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useQuery } from "@tanstack/react-query";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { auditLogsApi } from "@/api/auditLogs.api";
import type { AuditLog } from "@/types/models";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { DataTable, type Column } from "@/components/admin/DataTable";
import { Badge } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Field";
import { LoadingState, ErrorState } from "@/components/ui/States";
import { useSeo } from "@/hooks/useSeo";
import { intlLocale } from "@/utils/localized";

const actionTone: Record<string, "success" | "warning" | "danger"> = {
  CREATE: "success",
  UPDATE: "warning",
  DELETE: "danger",
};

const entityPageKeys: Record<string, string> = {
  SERVICE: "services",
  PROJECT: "projects",
  NEWS: "insights",
  JOB: "careers",
  APPLICATION: "applications",
  IMAGE: "media",
  SECTION: "websiteContent",
  SETTINGS: "settings",
  MESSAGE: "contactAndRequests",
  SERVICE_REQUEST: "serviceRequests",
  STATISTIC: "dashboard",
  ADMIN: "security",
  ABOUT_PAGE: "about",
  EMPLOYEE: "about",
  PAGE_HERO: "media",
  TRAINING_APPLICATION: "training",
};

const humanizeEntity = (entity: string) =>
  entity.toLowerCase().replaceAll("_", " ");

const toDateInputValue = (date: Date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const formatAuditTimestamp = (iso: string, language: string) =>
  new Intl.DateTimeFormat(intlLocale(language), {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(iso));

export const AdminAuditLogsPage = () => {
  const { t, i18n } = useTranslation();
  useSeo(t("admin.auditLogs.title"));
  const [page, setPage] = useState(1);
  const today = toDateInputValue(new Date());
  const [selectedDate, setSelectedDate] = useState(today);

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["audit-logs", selectedDate, page],
    queryFn: () => auditLogsApi.list(page, 20, selectedDate),
  });

  const columns: Column<AuditLog>[] = [
    { header: t("admin.auditLogs.admin"), key: "admin", render: (row) => row.admin?.name ?? `#${row.adminId}` },
    {
      header: t("admin.auditLogs.activity"),
      key: "activity",
      render: (row) => (
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone={actionTone[row.action]}>
            {t(`admin.auditLogs.actions.${row.action}`, { defaultValue: row.action })}
          </Badge>
          <span className="font-medium">
            {t("admin.auditLogs.activityTarget", {
              entity: t(`admin.auditLogs.entities.${row.tableName}`, {
                defaultValue: humanizeEntity(row.tableName),
              }),
              id: row.recordId,
            })}
          </span>
        </div>
      ),
    },
    {
      header: t("admin.auditLogs.page"),
      key: "page",
      render: (row) => {
        const pageKey = entityPageKeys[row.tableName] ?? "websiteContent";
        return t(`admin.auditLogs.pages.${pageKey}`);
      },
    },
    {
      header: t("admin.auditLogs.when"),
      key: "createdAt",
      render: (row) => formatAuditTimestamp(row.createdAt, i18n.language),
    },
  ];

  return (
    <div>
      <AdminPageHeader title={t("admin.auditLogs.title")} />

      <div className="mb-6 flex flex-col gap-4 rounded-2xl border border-space-800/8 bg-white p-4 shadow-card sm:flex-row sm:items-end sm:justify-between">
        <div className="w-full sm:max-w-xs">
          <Input
            id="audit-log-date"
            type="date"
            label={t("admin.auditLogs.day")}
            value={selectedDate}
            max={today}
            required
            dir="ltr"
            onChange={(event) => {
              if (!event.target.value) return;
              setSelectedDate(event.target.value);
              setPage(1);
            }}
          />
        </div>
        <Button
          variant="outline"
          size="sm"
          disabled={selectedDate === today}
          onClick={() => {
            setSelectedDate(today);
            setPage(1);
          }}
        >
          {t("admin.auditLogs.today")}
        </Button>
      </div>

      {isLoading && <LoadingState />}
      {isError && <ErrorState onRetry={() => refetch()} />}
      {!isLoading && !isError && data && (
        <DataTable
          columns={columns}
          rows={data.data}
          emptyLabel={t("admin.auditLogs.noLogsForDay")}
        />
      )}

      {data && data.pagination.totalPages > 1 && (
        <div className="mt-6 flex items-center justify-center gap-3">
          <Button
            variant="outline"
            size="sm"
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
          >
            <ChevronLeft size={16} />
          </Button>
          <span className="text-sm text-space-800/60">
            {page} / {data.pagination.totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            disabled={page >= data.pagination.totalPages}
            onClick={() => setPage((p) => p + 1)}
          >
            <ChevronRight size={16} />
          </Button>
        </div>
      )}
    </div>
  );
};
