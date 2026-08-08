import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { messagesApi, SERVICE_REQUEST_SUBJECT_PREFIX } from "@/api/messages.api";
import { servicesApi } from "@/api/services.api";
import type { ContactMessage, MessageStatus, Service } from "@/types/models";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { DataTable, type Column } from "@/components/admin/DataTable";
import { Badge } from "@/components/ui/Card";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Modal } from "@/components/ui/Modal";
import { LoadingState, ErrorState } from "@/components/ui/States";
import { useToast } from "@/context/ToastContext";
import { useSeo } from "@/hooks/useSeo";
import { formatDate, pick } from "@/utils/localized";
import { officialServices } from "@/content/officialContent";

const STATUSES: MessageStatus[] = ["NEW", "READ", "REPLIED"];

const displaySubject = (subject: string | null, language: string, services: Service[]) => {
  if (!subject?.startsWith(SERVICE_REQUEST_SUBJECT_PREFIX)) return subject;

  const storedValue = subject.slice(SERVICE_REQUEST_SUBJECT_PREFIX.length);
  const service = services.find((item) => item.id === Number(storedValue));
  return service ? pick(service.titleEn, service.titleAr, language) : storedValue;
};

interface AdminMessagesPageProps {
  requestOnly?: boolean;
}

export const AdminMessagesPage = ({ requestOnly = false }: AdminMessagesPageProps = {}) => {
  const { t, i18n } = useTranslation();
  const pageTitle = t(requestOnly ? "admin.serviceRequests.title" : "admin.messages.title");
  useSeo(pageTitle);
  const { show } = useToast();
  const queryClient = useQueryClient();
  const [deleteTarget, setDeleteTarget] = useState<ContactMessage | null>(null);
  const [viewTarget, setViewTarget] = useState<ContactMessage | null>(null);

  const { data, isLoading, isError, refetch } = useQuery({ queryKey: ["messages"], queryFn: messagesApi.list });
  const { data: servicesData } = useQuery({ queryKey: ["services"], queryFn: servicesApi.list });
  const services = servicesData && servicesData.length > 0 ? servicesData : officialServices;
  const isServiceRequest = (message: ContactMessage) =>
    message.subject?.startsWith(SERVICE_REQUEST_SUBJECT_PREFIX) ?? false;
  const messages = requestOnly
    ? data?.filter(isServiceRequest)
    : data?.filter((message) => !isServiceRequest(message));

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
    {
      header: t("admin.table.subject"),
      key: "subject",
      render: (row) => displaySubject(row.subject, i18n.language, services) ?? "—",
    },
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
      <AdminPageHeader title={pageTitle} />
      {isLoading && <LoadingState />}
      {isError && <ErrorState onRetry={() => refetch()} />}
      {!isLoading && !isError && messages && (
        <DataTable
          columns={columns}
          rows={messages}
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

      <Modal
        open={!!viewTarget}
        onClose={() => setViewTarget(null)}
        title={displaySubject(viewTarget?.subject ?? null, i18n.language, services) ?? pageTitle}
        maxWidth="max-w-2xl"
      >
        {viewTarget && (
          <div className="space-y-5 text-sm">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl bg-space-800/4 p-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-space-800/45">{t("admin.table.name")}</p>
                <p className="mt-1 font-semibold text-space-900">{viewTarget.name}</p>
              </div>
              <div className="rounded-xl bg-space-800/4 p-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-space-800/45">{t("admin.table.email")}</p>
                <a href={`mailto:${viewTarget.email}`} className="mt-1 block font-semibold text-green-700 hover:underline">
                  {viewTarget.email}
                </a>
              </div>
              <div className="rounded-xl bg-space-800/4 p-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-space-800/45">{t("admin.table.phone")}</p>
                {viewTarget.phone ? (
                  <a href={`tel:${viewTarget.phone}`} className="mt-1 block font-semibold text-space-900 hover:underline">
                    {viewTarget.phone}
                  </a>
                ) : (
                  <p className="mt-1 font-semibold text-space-900">—</p>
                )}
              </div>
              <div className="rounded-xl bg-space-800/4 p-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-space-800/45">{t("admin.table.createdAt")}</p>
                <p className="mt-1 font-semibold text-space-900">{formatDate(viewTarget.createdAt, i18n.language)}</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-space-800/10 p-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-space-800/45">{t("admin.table.subject")}</p>
                <p className="mt-1 font-semibold text-space-900">{displaySubject(viewTarget.subject, i18n.language, services) ?? "—"}</p>
              </div>
              <div className="flex items-center gap-2">
                {isServiceRequest(viewTarget) && <Badge tone="success">{t("admin.serviceRequests.title")}</Badge>}
                <Badge tone={viewTarget.status === "REPLIED" ? "success" : viewTarget.status === "READ" ? "gold" : "neutral"}>
                  {viewTarget.status}
                </Badge>
              </div>
            </div>

            <div className="rounded-2xl border border-space-800/10 bg-space-800/3 p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-space-800/45">{t("admin.table.message")}</p>
              <p className="mt-3 whitespace-pre-line leading-7 text-space-800/80">{viewTarget.message}</p>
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

export const AdminServiceRequestsPage = () => <AdminMessagesPage requestOnly />;
