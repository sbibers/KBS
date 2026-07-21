import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ExternalLink } from "lucide-react";
import { applicationsApi } from "@/api/applications.api";
import type { Application, ApplicationStatus } from "@/types/models";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { DataTable, type Column } from "@/components/admin/DataTable";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { LoadingState, ErrorState } from "@/components/ui/States";
import { useToast } from "@/context/ToastContext";
import { useSeo } from "@/hooks/useSeo";
import { formatDate } from "@/utils/localized";

const STATUSES: ApplicationStatus[] = ["NEW", "REVIEWED", "ACCEPTED", "REJECTED"];

export const AdminApplicationsPage = () => {
  const { t, i18n } = useTranslation();
  useSeo(t("admin.applications.title"));
  const { show } = useToast();
  const queryClient = useQueryClient();
  const [deleteTarget, setDeleteTarget] = useState<Application | null>(null);

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["applications"],
    queryFn: applicationsApi.list,
  });

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ["applications"] });

  const statusMutation = useMutation({
    mutationFn: ({ id, status }: { id: number; status: ApplicationStatus }) =>
      applicationsApi.updateStatus(id, status),
    onSuccess: () => {
      invalidate();
      show(t("common.success"), "success");
    },
    onError: (error: { message: string }) => show(error.message, "error"),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => applicationsApi.remove(id),
    onSuccess: () => {
      invalidate();
      show(t("common.success"), "success");
      setDeleteTarget(null);
    },
    onError: (error: { message: string }) => show(error.message, "error"),
  });

  const columns: Column<Application>[] = [
    { header: t("admin.table.name"), key: "fullName", render: (row) => row.fullName },
    { header: t("admin.table.email"), key: "email", render: (row) => row.email },
    { header: t("admin.table.job"), key: "job", render: (row) => row.job?.titleEn ?? `#${row.jobId}` },
    { header: t("admin.table.createdAt"), key: "createdAt", render: (row) => formatDate(row.createdAt, i18n.language) },
    {
      header: t("common.status"),
      key: "status",
      render: (row) => (
        <select
          value={row.status}
          onChange={(e) => statusMutation.mutate({ id: row.id, status: e.target.value as ApplicationStatus })}
          onClick={(e) => e.stopPropagation()}
          className="rounded-lg border border-space-800/12 bg-white px-2 py-1 text-xs font-semibold"
        >
          {STATUSES.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>
      ),
    },
    {
      header: t("admin.applications.viewCv"),
      key: "cv",
      render: (row) => (
        <a
          href={row.cvUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1 text-green-600 hover:underline"
        >
          <ExternalLink size={13} /> {t("admin.applications.viewCv")}
        </a>
      ),
    },
  ];

  return (
    <div>
      <AdminPageHeader title={t("admin.applications.title")} />
      {isLoading && <LoadingState />}
      {isError && <ErrorState onRetry={() => refetch()} />}
      {!isLoading && !isError && data && (
        <DataTable columns={columns} rows={data} onDelete={setDeleteTarget} />
      )}

      <ConfirmDialog
        open={!!deleteTarget}
        loading={deleteMutation.isPending}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => deleteTarget && deleteMutation.mutate(deleteTarget.id)}
      />
    </div>
  );
};
