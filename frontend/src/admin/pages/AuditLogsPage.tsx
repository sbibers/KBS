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
import { LoadingState, ErrorState } from "@/components/ui/States";
import { useSeo } from "@/hooks/useSeo";
import { formatDate } from "@/utils/localized";

const actionTone: Record<string, "success" | "warning" | "danger"> = {
  CREATE: "success",
  UPDATE: "warning",
  DELETE: "danger",
};

export const AdminAuditLogsPage = () => {
  const { t, i18n } = useTranslation();
  useSeo(t("admin.auditLogs.title"));
  const [page, setPage] = useState(1);

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["audit-logs", page],
    queryFn: () => auditLogsApi.list(page, 20),
  });

  const columns: Column<AuditLog>[] = [
    { header: t("admin.auditLogs.admin"), key: "admin", render: (row) => row.admin?.name ?? `#${row.adminId}` },
    {
      header: t("admin.auditLogs.action"),
      key: "action",
      render: (row) => <Badge tone={actionTone[row.action]}>{row.action}</Badge>,
    },
    { header: t("admin.auditLogs.table"), key: "tableName", render: (row) => row.tableName },
    { header: t("admin.auditLogs.recordId"), key: "recordId", render: (row) => `#${row.recordId}` },
    { header: t("admin.auditLogs.when"), key: "createdAt", render: (row) => formatDate(row.createdAt, i18n.language) },
  ];

  return (
    <div>
      <AdminPageHeader title={t("admin.auditLogs.title")} />

      {isLoading && <LoadingState />}
      {isError && <ErrorState onRetry={() => refetch()} />}
      {!isLoading && !isError && data && <DataTable columns={columns} rows={data.data} />}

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
