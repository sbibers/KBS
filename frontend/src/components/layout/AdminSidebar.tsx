import { NavLink } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  LayoutDashboard,
  Info,
  Briefcase,
  FolderKanban,
  Newspaper,
  BadgeCheck,
  FileText,
  MessageSquareText,
  Mail,
  ImageIcon,
  Settings as SettingsIcon,
  ScrollText,
  LogOut,
  ExternalLink,
  KeyRound,
  ChartNoAxesCombined,
  ClipboardCheck,
  PackageOpen,
} from "lucide-react";
import { Logo } from "./Logo";
import { useAuth } from "@/context/AuthContext";
import { cn } from "@/utils/cn";

const items = [
  { to: "/admin", label: "admin.sidebar.dashboard", icon: LayoutDashboard, end: true },
  { to: "/admin/about", label: "publicNavbar.about", icon: Info },
  { to: "/admin/services", label: "publicNavbar.services", icon: Briefcase },
  { to: "/admin/projects", label: "publicNavbar.projects", icon: FolderKanban },
  { to: "/admin/news", label: "publicNavbar.news", icon: Newspaper },
  { to: "/admin/jobs", label: "publicNavbar.careers", icon: BadgeCheck },
  { to: "/admin/messages", label: "publicNavbar.contact", icon: Mail },
  { to: "/admin/service-requests", label: "admin.sidebar.serviceRequests", icon: MessageSquareText },
  { to: "/admin/applications", label: "admin.sidebar.applications", icon: FileText },
  { to: "/admin/media", label: "admin.sidebar.images", icon: ImageIcon },
  { to: "/admin/analytics", label: "admin.sidebar.analytics", icon: ChartNoAxesCombined },
  { to: "/admin/packages", label: "admin.sidebar.packages", icon: PackageOpen },
  { to: "/admin/price-assessment", label: "admin.sidebar.assessment", icon: ClipboardCheck },
  { to: "/admin/settings", label: "admin.sidebar.settings", icon: SettingsIcon },
  { to: "/admin/security", label: "admin.sidebar.security", icon: KeyRound },
  { to: "/admin/audit-logs", label: "admin.sidebar.auditLogs", icon: ScrollText },
];

export const AdminSidebar = ({ onNavigate }: { onNavigate?: () => void }) => {
  const { t } = useTranslation();
  const { logout, admin } = useAuth();

  return (
    <div className="flex h-full flex-col bg-space-900 text-white">
      <div className="px-5 py-6">
        <Logo />
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3">
        {items.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={onNavigate}
            className={({ isActive }) =>
              cn(
                "flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors",
                isActive ? "bg-green-500/15 text-green-400" : "text-white/70 hover:bg-white/5 hover:text-white"
              )
            }
          >
            <item.icon size={18} />
            {t(item.label)}
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-white/10 px-3 py-4">
        <a
          href="/"
          target="_blank"
          rel="noreferrer"
          className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-white/70 hover:bg-white/5 hover:text-white"
        >
          <ExternalLink size={18} />
          {t("admin.sidebar.viewSite")}
        </a>
        <div className="mt-2 flex items-center justify-between rounded-xl px-3.5 py-2">
          <span className="truncate text-xs text-white/50">{admin?.email}</span>
        </div>
        <button
          onClick={logout}
          className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-fawn-400 hover:bg-white/5"
        >
          <LogOut size={18} />
          {t("admin.sidebar.logout")}
        </button>
      </div>
    </div>
  );
};
