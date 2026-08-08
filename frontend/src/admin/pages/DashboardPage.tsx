import { useTranslation } from "react-i18next";
import { useQuery } from "@tanstack/react-query";
import { Briefcase, FolderKanban, Newspaper, BadgeCheck, FileText, Mail } from "lucide-react";
import { servicesApi } from "@/api/services.api";
import { projectsApi } from "@/api/projects.api";
import { newsApi } from "@/api/news.api";
import { jobsApi } from "@/api/jobs.api";
import { applicationsApi } from "@/api/applications.api";
import { messagesApi, SERVICE_REQUEST_SUBJECT_PREFIX } from "@/api/messages.api";
import { auditLogsApi } from "@/api/auditLogs.api";
import { useAuth } from "@/context/AuthContext";
import { Card } from "@/components/ui/Card";
import { StaggerGroup, StaggerChild } from "@/components/animation/FadeIn";
import { useSeo } from "@/hooks/useSeo";
import { formatDate } from "@/utils/localized";

export const DashboardPage = () => {
  const { t, i18n } = useTranslation();
  useSeo(t("admin.dashboard.title"));
  const { admin } = useAuth();

  const services = useQuery({ queryKey: ["services"], queryFn: servicesApi.list });
  const projects = useQuery({ queryKey: ["projects"], queryFn: projectsApi.list });
  const news = useQuery({ queryKey: ["news"], queryFn: newsApi.list });
  const jobs = useQuery({ queryKey: ["jobs"], queryFn: jobsApi.list });
  const applications = useQuery({ queryKey: ["applications"], queryFn: applicationsApi.list });
  const messages = useQuery({ queryKey: ["messages"], queryFn: messagesApi.list });
  const auditLogs = useQuery({ queryKey: ["audit-logs", 1], queryFn: () => auditLogsApi.list(1, 8) });

  const stats = [
    { key: "servicesCount", value: services.data?.length, icon: Briefcase, tone: "text-green-600 bg-green-50" },
    { key: "projectsCount", value: projects.data?.length, icon: FolderKanban, tone: "text-fawn-700 bg-fawn-50" },
    { key: "newsCount", value: news.data?.length, icon: Newspaper, tone: "text-space-800 bg-space-800/8" },
    {
      key: "jobsCount",
      value: jobs.data?.filter((j) => j.status === "OPEN").length,
      icon: BadgeCheck,
      tone: "text-green-600 bg-green-50",
    },
    { key: "applicationsCount", value: applications.data?.length, icon: FileText, tone: "text-fawn-700 bg-fawn-50" },
    {
      key: "messagesCount",
      value: messages.data?.filter((message) => !message.subject?.startsWith(SERVICE_REQUEST_SUBJECT_PREFIX)).length,
      icon: Mail,
      tone: "text-space-800 bg-space-800/8",
    },
  ] as const;

  return (
    <div>
      <h1 className="text-2xl font-extrabold text-space-900">{t("admin.dashboard.title")}</h1>
      <p className="mt-1 text-space-800/55">
        {t("admin.dashboard.welcome")}, {admin?.email}
      </p>

      <StaggerGroup className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
        {stats.map((stat) => (
          <StaggerChild key={stat.key}>
            <Card className="p-5">
              <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${stat.tone}`}>
                <stat.icon size={18} />
              </div>
              <p className="mt-4 text-2xl font-extrabold text-space-900">{stat.value ?? "–"}</p>
              <p className="mt-1 text-xs font-medium text-space-800/50">{t(`admin.dashboard.${stat.key}`)}</p>
            </Card>
          </StaggerChild>
        ))}
      </StaggerGroup>

      <div className="mt-10">
        <h2 className="text-lg font-bold text-space-900">{t("admin.dashboard.recentActivity")}</h2>
        <Card className="mt-4 divide-y divide-space-800/6">
          {auditLogs.data?.data.length === 0 && (
            <p className="p-6 text-sm text-space-800/50">{t("admin.table.noRecords")}</p>
          )}
          {auditLogs.data?.data.map((log) => (
            <div key={log.id} className="flex items-center justify-between gap-4 px-5 py-3.5 text-sm">
              <div>
                <span className="font-semibold text-space-900">{log.admin?.name ?? "—"}</span>
                <span className="text-space-800/55">
                  {" "}
                  {log.action.toLowerCase()} {log.tableName.toLowerCase()} #{log.recordId}
                </span>
              </div>
              <span className="shrink-0 text-xs text-space-800/40">{formatDate(log.createdAt, i18n.language)}</span>
            </div>
          ))}
        </Card>
      </div>
    </div>
  );
};
