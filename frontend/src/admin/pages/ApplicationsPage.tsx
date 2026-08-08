import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ExternalLink } from "lucide-react";
import { applicationsApi } from "@/api/applications.api";
import type { Application, ApplicationStatus } from "@/types/models";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { DataTable, type Column } from "@/components/admin/DataTable";
import { Badge } from "@/components/ui/Card";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Modal } from "@/components/ui/Modal";
import { LoadingState, ErrorState } from "@/components/ui/States";
import { useToast } from "@/context/ToastContext";
import { useSeo } from "@/hooks/useSeo";
import { formatDate, pick } from "@/utils/localized";

const STATUSES: ApplicationStatus[] = ["NEW", "REVIEWED", "ACCEPTED", "REJECTED"];

export const AdminApplicationsPage = () => {
  const { t, i18n } = useTranslation();
  useSeo(t("admin.applications.title"));
  const { show } = useToast();
  const queryClient = useQueryClient();
  const [deleteTarget, setDeleteTarget] = useState<Application | null>(null);
  const [viewTarget, setViewTarget] = useState<Application | null>(null);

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

  const openApplication = (application: Application) => {
    setViewTarget(application);
    if (application.status === "NEW") {
      statusMutation.mutate({ id: application.id, status: "REVIEWED" });
    }
  };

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
        <DataTable
          columns={columns}
          rows={data}
          onDelete={setDeleteTarget}
          renderExtraActions={(row) => (
            <button
              onClick={() => openApplication(row)}
              className="rounded-lg px-2 py-1 text-xs font-semibold text-space-800/60 hover:bg-space-800/5 hover:text-space-900"
            >
              {t("common.view")}
            </button>
          )}
        />
      )}

      <Modal
        open={!!viewTarget}
        onClose={() => setViewTarget(null)}
        title={viewTarget?.job ? pick(viewTarget.job.titleEn, viewTarget.job.titleAr, i18n.language) : t("admin.applications.title")}
        maxWidth="max-w-2xl"
      >
        {viewTarget && (
          <div className="space-y-5 text-sm">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl bg-space-800/4 p-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-space-800/45">{t("admin.table.name")}</p>
                <p className="mt-1 font-semibold text-space-900">{viewTarget.fullName}</p>
              </div>
              <div className="rounded-xl bg-space-800/4 p-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-space-800/45">{t("admin.table.email")}</p>
                <a href={`mailto:${viewTarget.email}`} className="mt-1 block font-semibold text-green-700 hover:underline">
                  {viewTarget.email}
                </a>
              </div>
              <div className="rounded-xl bg-space-800/4 p-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-space-800/45">{t("admin.table.phone")}</p>
                <a href={`tel:${viewTarget.phone}`} className="mt-1 block font-semibold text-space-900 hover:underline">
                  {viewTarget.phone || "—"}
                </a>
              </div>
              <div className="rounded-xl bg-space-800/4 p-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-space-800/45">{t("admin.table.createdAt")}</p>
                <p className="mt-1 font-semibold text-space-900">{formatDate(viewTarget.createdAt, i18n.language)}</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-space-800/10 p-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-space-800/45">{t("admin.table.job")}</p>
                <p className="mt-1 font-semibold text-space-900">
                  {viewTarget.job ? pick(viewTarget.job.titleEn, viewTarget.job.titleAr, i18n.language) : `#${viewTarget.jobId}`}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <Badge tone={viewTarget.status === "ACCEPTED" ? "success" : viewTarget.status === "REJECTED" ? "danger" : "gold"}>
                  {viewTarget.status}
                </Badge>
                <a
                  href={viewTarget.cvUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 rounded-lg bg-green-600 px-3 py-2 text-xs font-semibold text-white hover:bg-green-700"
                >
                  <ExternalLink size={13} /> {t("admin.applications.viewCv")}
                </a>
              </div>
            </div>

            <div className="rounded-2xl border border-space-800/10 bg-space-800/3 p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-space-800/45">{t("admin.table.message")}</p>
              <p className="mt-3 whitespace-pre-line leading-7 text-space-800/80">{viewTarget.message || "—"}</p>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        loading={deleteMutation.isPending}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => deleteTarget && deleteMutation.mutate(deleteTarget.id)}
      />
    </div>
  );
};
