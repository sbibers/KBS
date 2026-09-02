import { lazy, Suspense } from "react";
import { Navigate, Routes, Route } from "react-router-dom";
import { PublicLayout } from "@/layouts/PublicLayout";
import { AdminLayout } from "@/layouts/AdminLayout";
import { LoadingState } from "@/components/ui/States";
import { AnalyticsTracker } from "@/components/analytics/AnalyticsTracker";

import { HomePage } from "@/pages/public/HomePage";

const ServicesPage = lazy(() => import("@/pages/public/ServicesPage").then((m) => ({ default: m.ServicesPage })));
const AboutPage = lazy(() => import("@/pages/public/AboutPage").then((m) => ({ default: m.AboutPage })));
const ServiceDetailPage = lazy(() =>
  import("@/pages/public/ServiceDetailPage").then((m) => ({ default: m.ServiceDetailPage }))
);
const ProjectsPage = lazy(() => import("@/pages/public/ProjectsPage").then((m) => ({ default: m.ProjectsPage })));
const ProjectDetailPage = lazy(() =>
  import("@/pages/public/ProjectDetailPage").then((m) => ({ default: m.ProjectDetailPage }))
);
const NewsPage = lazy(() => import("@/pages/public/NewsPage").then((m) => ({ default: m.NewsPage })));
const NewsDetailPage = lazy(() =>
  import("@/pages/public/NewsDetailPage").then((m) => ({ default: m.NewsDetailPage }))
);
const CareersPage = lazy(() => import("@/pages/public/CareersPage").then((m) => ({ default: m.CareersPage })));
const ApplicationFormPage = lazy(() =>
  import("@/pages/public/ApplicationFormPage").then((m) => ({ default: m.ApplicationFormPage }))
);
const ContactPage = lazy(() => import("@/pages/public/ContactPage").then((m) => ({ default: m.ContactPage })));
const PriceAssessmentPage = lazy(() => import("@/pages/public/PriceAssessmentPage").then((m) => ({ default: m.PriceAssessmentPage })));
const PackagesPage = lazy(() => import("@/pages/public/PackagesPage").then((m) => ({ default: m.PackagesPage })));
const NotFoundPage = lazy(() => import("@/pages/NotFoundPage").then((m) => ({ default: m.NotFoundPage })));

const LoginPage = lazy(() => import("@/admin/pages/LoginPage").then((m) => ({ default: m.LoginPage })));
const DashboardPage = lazy(() => import("@/admin/pages/DashboardPage").then((m) => ({ default: m.DashboardPage })));
const AdminServicesPage = lazy(() => import("@/admin/pages/ServicesPage").then((m) => ({ default: m.AdminServicesPage })));
const AdminProjectsPage = lazy(() => import("@/admin/pages/ProjectsPage").then((m) => ({ default: m.AdminProjectsPage })));
const AdminNewsPage = lazy(() => import("@/admin/pages/NewsPage").then((m) => ({ default: m.AdminNewsPage })));
const AdminAboutPage = lazy(() => import("@/admin/pages/AboutPage").then((m) => ({ default: m.AdminAboutPage })));
const AdminJobsPage = lazy(() => import("@/admin/pages/JobsPage").then((m) => ({ default: m.AdminJobsPage })));
const AdminApplicationsPage = lazy(() =>
  import("@/admin/pages/ApplicationsPage").then((m) => ({ default: m.AdminApplicationsPage }))
);
const AdminMessagesPage = lazy(() => import("@/admin/pages/MessagesPage").then((m) => ({ default: m.AdminMessagesPage })));
const AdminServiceRequestsPage = lazy(() =>
  import("@/admin/pages/MessagesPage").then((m) => ({ default: m.AdminServiceRequestsPage }))
);
const AdminImagesPage = lazy(() => import("@/admin/pages/ImagesPage").then((m) => ({ default: m.AdminImagesPage })));
const AnalyticsPage = lazy(() => import("@/admin/pages/AnalyticsPage").then((m) => ({ default: m.AnalyticsPage })));
const AdminSettingsPage = lazy(() => import("@/admin/pages/SettingsPage").then((m) => ({ default: m.AdminSettingsPage })));
const AdminSecurityPage = lazy(() => import("@/admin/pages/SecurityPage").then((m) => ({ default: m.SecurityPage })));
const AdminAuditLogsPage = lazy(() =>
  import("@/admin/pages/AuditLogsPage").then((m) => ({ default: m.AdminAuditLogsPage }))
);
const AdminAssessmentPage = lazy(() => import("@/admin/pages/AssessmentPage").then((m) => ({ default: m.AdminAssessmentPage })));
const AdminPackagesPage = lazy(() => import("@/admin/pages/PackagesPage").then((m) => ({ default: m.AdminPackagesPage })));

function App() {
  return (
    <>
      <AnalyticsTracker />
      <Routes>
      <Route element={<PublicLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/services" element={<ServicesPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/services/:id" element={<ServiceDetailPage />} />
        <Route path="/projects" element={<ProjectsPage />} />
        <Route path="/projects/:id" element={<ProjectDetailPage />} />
        <Route path="/news" element={<NewsPage />} />
        <Route path="/news/:id" element={<NewsDetailPage />} />
        <Route path="/careers" element={<CareersPage />} />
        <Route path="/careers/:id/apply" element={<ApplicationFormPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/price-assessment" element={<PriceAssessmentPage />} />
        <Route path="/packages" element={<PackagesPage />} />
        <Route path="/pricing" element={<Navigate to="/packages" replace />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>

      <Route
        path="/admin/login"
        element={
          <Suspense fallback={<LoadingState />}>
            <LoginPage />
          </Suspense>
        }
      />

      <Route
        path="/admin"
        element={
          <Suspense fallback={<LoadingState />}>
            <AdminLayout />
          </Suspense>
        }
      >
        <Route index element={<DashboardPage />} />
        <Route path="services" element={<AdminServicesPage />} />
        <Route path="projects" element={<AdminProjectsPage />} />
        <Route path="news" element={<AdminNewsPage />} />
        <Route path="about" element={<AdminAboutPage />} />
        <Route path="jobs" element={<AdminJobsPage />} />
        <Route path="applications" element={<AdminApplicationsPage />} />
        <Route path="service-requests" element={<AdminServiceRequestsPage />} />
        <Route path="messages" element={<AdminMessagesPage />} />
        <Route path="media" element={<AdminImagesPage />} />
        <Route path="images" element={<Navigate to="/admin/media" replace />} />
        <Route path="analytics" element={<AnalyticsPage />} />
        <Route path="settings" element={<AdminSettingsPage />} />
        <Route path="security" element={<AdminSecurityPage />} />
        <Route path="audit-logs" element={<AdminAuditLogsPage />} />
        <Route path="price-assessment" element={<AdminAssessmentPage />} />
        <Route path="packages" element={<AdminPackagesPage />} />
      </Route>
      </Routes>
    </>
  );
}

export default App;
