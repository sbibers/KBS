import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Download, Eye, Lock, Unlock } from "lucide-react";
import { trainingApi } from "@/api/training.api";
import { settingsApi } from "@/api/settings.api";
import type { ApplicationStatus, TrainingApplication } from "@/types/models";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { DataTable, type Column } from "@/components/admin/DataTable";
import { Card, Badge } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Select } from "@/components/ui/Field";
import { ErrorState, LoadingState } from "@/components/ui/States";
import { useToast } from "@/context/ToastContext";
import { useSeo } from "@/hooks/useSeo";
import { formatDate } from "@/utils/localized";

const STATUSES: ApplicationStatus[] = ["NEW", "REVIEWED", "ACCEPTED", "REJECTED"];
const statusTone: Record<ApplicationStatus, "neutral" | "success" | "warning" | "danger"> = {
  NEW: "warning",
  REVIEWED: "neutral",
  ACCEPTED: "success",
  REJECTED: "danger",
};

export const AdminTrainingPage = () => {
  const { t, i18n } = useTranslation();
  useSeo(t("admin.training.title"));
  const { show } = useToast();
  const queryClient = useQueryClient();
  const [viewTarget, setViewTarget] = useState<TrainingApplication | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<TrainingApplication | null>(null);

  const applications = useQuery({ queryKey: ["training-applications"], queryFn: trainingApi.list });
  const settings = useQuery({ queryKey: ["settings"], queryFn: settingsApi.get });
  const isOpen = settings.data?.trainingApplicationsOpen ?? true;

  const toggleMutation = useMutation({
    mutationFn: (open: boolean) => settingsApi.update({ trainingApplicationsOpen: open }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["settings"] });
      show(t("common.success"), "success");
    },
    onError: (error: { message: string }) => show(error.message, "error"),
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, status }: { id: number; status: ApplicationStatus }) => trainingApi.updateStatus(id, status),
    onSuccess: (updated) => {
      queryClient.invalidateQueries({ queryKey: ["training-applications"] });
      setViewTarget((current) => (current && current.id === updated.id ? updated : current));
      show(t("common.success"), "success");
    },
    onError: (error: { message: string }) => show(error.message, "error"),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => trainingApi.remove(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["training-applications"] });
      show(t("common.success"), "success");
      setDeleteTarget(null);
    },
    onError: (error: { message: string }) => show(error.message, "error"),
  });

  const download = (application: TrainingApplication) =>
    trainingApi.downloadCv(application).catch((error: { message?: string }) => show(error.message ?? t("common.error"), "error"));

  const columns: Column<TrainingApplication>[] = [
    { header: t("admin.table.name"), key: "fullName", render: (row) => row.fullName },
    { header: t("admin.table.email"), key: "email", render: (row) => <span dir="ltr">{row.email}</span> },
    { header: t("admin.training.universityMajor"), key: "universityMajor", render: (row) => row.universityMajor },
    {
      header: t("common.status"),
      key: "status",
      render: (row) => <Badge tone={statusTone[row.status]}>{t(`admin.training.statuses.${row.status}`)}</Badge>,
    },
    { header: t("admin.table.createdAt"), key: "createdAt", render: (row) => formatDate(row.createdAt, i18n.language) },
  ];

  return (
    <div>
      <AdminPageHeader title={t("admin.training.title")} />

      <Card className="mb-6 flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-3">
            <h2 className="text-lg font-bold text-space-900">{t("admin.training.statusTitle")}</h2>
            {settings.isLoading ? null : (
              <Badge tone={isOpen ? "success" : "danger"}>{isOpen ? t("admin.training.open") : t("admin.training.closed")}</Badge>
            )}
          </div>
          <p className="mt-1 text-sm text-space-800/60">{isOpen ? t("admin.training.openHelp") : t("admin.training.closedHelp")}</p>
        </div>
        <Button
          variant={isOpen ? "danger" : "primary"}
          loading={toggleMutation.isPending}
          disabled={settings.isLoading || settings.isError}
          onClick={() => toggleMutation.mutate(!isOpen)}
        >
          {isOpen ? <Lock size={16} /> : <Unlock size={16} />}
          {isOpen ? t("admin.training.closeAction") : t("admin.training.openAction")}
        </Button>
      </Card>

      {applications.isLoading && <LoadingState />}
      {applications.isError && <ErrorState onRetry={() => applications.refetch()} />}
      {applications.data && (
        <DataTable
          columns={columns}
          rows={applications.data}
          emptyLabel={t("admin.training.noApplications")}
          onDelete={setDeleteTarget}
          renderExtraActions={(row) => (
            <>
              <button
                type="button"
                onClick={() => setViewTarget(row)}
                className="rounded-lg p-2 text-space-800/50 hover:bg-green-50 hover:text-green-700"
                aria-label={t("common.view")}
              >
                <Eye size={16} />
              </button>
              <button
                type="button"
                onClick={() => download(row)}
                className="rounded-lg p-2 text-space-800/50 hover:bg-green-50 hover:text-green-700"
                aria-label={t("admin.training.downloadCv")}
              >
                <Download size={16} />
              </button>
            </>
          )}
        />
      )}

      <Modal open={!!viewTarget} onClose={() => setViewTarget(null)} title={viewTarget?.fullName ?? t("admin.training.title")}>
        {viewTarget && (
          <div className="flex flex-col gap-4 text-sm">
            <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div><dt className="text-xs font-semibold text-space-800/50">{t("admin.table.email")}</dt><dd dir="ltr" className="font-medium text-space-900">{viewTarget.email}</dd></div>
              <div><dt className="text-xs font-semibold text-space-800/50">{t("admin.table.phone")}</dt><dd dir="ltr" className="font-medium text-space-900">{viewTarget.phone}</dd></div>
              <div><dt className="text-xs font-semibold text-space-800/50">{t("admin.training.universityMajor")}</dt><dd className="font-medium text-space-900">{viewTarget.universityMajor}</dd></div>
              <div><dt className="text-xs font-semibold text-space-800/50">{t("admin.training.studyYear")}</dt><dd className="font-medium text-space-900">{viewTarget.studyYear}</dd></div>
            </dl>
            {viewTarget.motivation && (
              <div>
                <p className="text-xs font-semibold text-space-800/50">{t("admin.training.motivation")}</p>
                <p className="mt-1 whitespace-pre-line rounded-xl bg-space-800/4 p-3 text-space-900">{viewTarget.motivation}</p>
              </div>
            )}
            <Select
              label={t("common.status")}
              value={viewTarget.status}
              onChange={(event) => statusMutation.mutate({ id: viewTarget.id, status: event.target.value as ApplicationStatus })}
            >
              {STATUSES.map((status) => (
                <option key={status} value={status}>{t(`admin.training.statuses.${status}`)}</option>
              ))}
            </Select>
            <Button variant="outline" className="self-start" onClick={() => download(viewTarget)}>
              <Download size={16} />
              {t("admin.training.downloadCv")}
            </Button>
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
