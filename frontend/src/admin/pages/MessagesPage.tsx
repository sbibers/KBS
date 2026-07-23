import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { messagesApi } from "@/api/messages.api";
import type { ContactMessage, MessageStatus } from "@/types/models";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { DataTable, type Column } from "@/components/admin/DataTable";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Modal } from "@/components/ui/Modal";
import { LoadingState, ErrorState } from "@/components/ui/States";
import { useToast } from "@/context/ToastContext";
import { useSeo } from "@/hooks/useSeo";
import { formatDate } from "@/utils/localized";

const STATUSES: MessageStatus[] = ["NEW", "READ", "REPLIED"];

export const AdminMessagesPage = () => {
  const { t, i18n } = useTranslation();
  useSeo(t("admin.messages.title"));
  const { show } = useToast();
  const queryClient = useQueryClient();
  const [deleteTarget, setDeleteTarget] = useState<ContactMessage | null>(null);
  const [viewTarget, setViewTarget] = useState<ContactMessage | null>(null);

  const { data, isLoading, isError, refetch } = useQuery({ queryKey: ["messages"], queryFn: messagesApi.list });

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ["messages"] });

  const statusMutation = useMutation({
    mutationFn: ({ id, status }: { id: number; status: MessageStatus }) => messagesApi.updateStatus(id, status),
    onSuccess: () => {
      invalidate();
      show(t("common.success"), "success");
    },
    onError: (error: { message: string }) => show(error.message, "error"),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => messagesApi.remove(id),
    onSuccess: () => {
      invalidate();
      show(t("common.success"), "success");
      setDeleteTarget(null);
    },
    onError: (error: { message: string }) => show(error.message, "error"),
  });

  const openMessage = (message: ContactMessage) => {
    setViewTarget(message);
    if (message.status === "NEW") {
      statusMutation.mutate({ id: message.id, status: "READ" });
    }
  };

  const columns: Column<ContactMessage>[] = [
    { header: t("admin.table.name"), key: "name", render: (row) => row.name },
    { header: t("admin.table.email"), key: "email", render: (row) => row.email },
    { header: t("admin.table.subject"), key: "subject", render: (row) => row.subject ?? "—" },
    {
      header: t("admin.table.createdAt"),
      key: "createdAt",
      render: (row) => formatDate(row.createdAt, i18n.language),
    },
    {
      header: t("common.status"),
      key: "status",
      render: (row) => (
        <select
          value={row.status}
          onChange={(e) => statusMutation.mutate({ id: row.id, status: e.target.value as MessageStatus })}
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
  ];

  return (
    <div>
      <AdminPageHeader title={t("admin.messages.title")} />
      {isLoading && <LoadingState />}
      {isError && <ErrorState onRetry={() => refetch()} />}
      {!isLoading && !isError && data && (
        <DataTable
          columns={columns}
          rows={data}
          onDelete={setDeleteTarget}
          renderExtraActions={(row) => (
            <button
              onClick={() => openMessage(row)}
              className="rounded-lg px-2 py-1 text-xs font-semibold text-space-800/60 hover:bg-space-800/5 hover:text-space-900"
            >
              {t("common.view")}
            </button>
          )}
        />
      )}

      <Modal open={!!viewTarget} onClose={() => setViewTarget(null)} title={viewTarget?.subject ?? t("admin.messages.title")}>
        {viewTarget && (
          <div className="flex flex-col gap-3 text-sm">
            <p>
              <span className="font-semibold text-space-900">{t("admin.table.name")}: </span>
              {viewTarget.name}
            </p>
            <p>
              <span className="font-semibold text-space-900">{t("admin.table.email")}: </span>
              {viewTarget.email}
            </p>
            {viewTarget.phone && (
              <p>
                <span className="font-semibold text-space-900">{t("admin.table.phone")}: </span>
                {viewTarget.phone}
              </p>
            )}
            <p className="whitespace-pre-line rounded-xl bg-space-800/4 p-4 text-space-800/80">
              {viewTarget.message}
            </p>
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
