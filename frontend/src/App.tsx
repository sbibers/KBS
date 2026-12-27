import { lazy, Suspense } from "react";
import { Routes, Route } from "react-router-dom";
import { PublicLayout } from "@/layouts/PublicLayout";
import { AdminLayout } from "@/layouts/AdminLayout";
import { LoadingState } from "@/components/ui/States";
import { AnalyticsTracker } from "@/components/analytics/AnalyticsTracker";
import { LocalizedRedirect } from "@/components/routing/LocalizedRedirect";

import { HomePage } from "@/pages/public/HomePage";

const ServicesPage = lazy(() => import("@/pages/public/ServicesPage").then((m) => ({ default: m.ServicesPage })));
const AboutPage = lazy(() => import("@/pages/public/AboutPage").then((m) => ({ default: m.AboutPage })));
const ServiceDetailPage = lazy(() =>
  import("@/pages/public/ServiceDetailPage").then((m) => ({ default: m.ServiceDetailPage }))
);
const TrainingPage = lazy(() => import("@/pages/public/TrainingPage").then((m) => ({ default: m.TrainingPage })));
const CareersPage = lazy(() => import("@/pages/public/CareersPage").then((m) => ({ default: m.CareersPage })));
const ApplicationFormPage = lazy(() =>
  import("@/pages/public/ApplicationFormPage").then((m) => ({ default: m.ApplicationFormPage }))
);
const ContactPage = lazy(() => import("@/pages/public/ContactPage").then((m) => ({ default: m.ContactPage })));
const PriceAssessmentPage = lazy(() => import("@/pages/public/PriceAssessmentPage").then((m) => ({ default: m.PriceAssessmentPage })));
const PackagesPage = lazy(() => import("@/pages/public/PackagesPage").then((m) => ({ default: m.PackagesPage })));
const PrivacyPolicyPage = lazy(() =>
  import("@/pages/public/PrivacyPolicyPage").then((m) => ({ default: m.PrivacyPolicyPage }))
);
const NotFoundPage = lazy(() => import("@/pages/NotFoundPage").then((m) => ({ default: m.NotFoundPage })));

const LoginPage = lazy(() => import("@/admin/pages/LoginPage").then((m) => ({ default: m.LoginPage })));
const DashboardPage = lazy(() => import("@/admin/pages/DashboardPage").then((m) => ({ default: m.DashboardPage })));
const AdminServicesPage = lazy(() => import("@/admin/pages/ServicesPage").then((m) => ({ default: m.AdminServicesPage })));
const AdminAboutPage = lazy(() => import("@/admin/pages/AboutPage").then((m) => ({ default: m.AdminAboutPage })));
const AdminJobsPage = lazy(() => import("@/admin/pages/JobsPage").then((m) => ({ default: m.AdminJobsPage })));
const AdminApplicationsPage = lazy(() =>
  import("@/admin/pages/ApplicationsPage").then((m) => ({ default: m.AdminApplicationsPage }))
);
const AdminTrainingPage = lazy(() => import("@/admin/pages/TrainingPage").then((m) => ({ default: m.AdminTrainingPage })));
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

/** The public site, mounted once for English ("/") and once for Arabic ("/ar"). */
const publicRoutes = (base: "/" | "/ar") => (
  <Route path={base} key={base}>
    <Route index element={<HomePage />} />
    <Route path="about" element={<AboutPage />} />
    <Route path="services" element={<ServicesPage />} />
    <Route path="services/:slug" element={<ServiceDetailPage />} />
    <Route path="training" element={<TrainingPage />} />
    <Route path="careers" element={<CareersPage />} />
    <Route path="careers/:id/apply" element={<ApplicationFormPage />} />
    <Route path="contact" element={<ContactPage />} />
    <Route path="price-assessment" element={<PriceAssessmentPage />} />
    <Route path="packages" element={<PackagesPage />} />
    <Route path="pricing" element={<LocalizedRedirect to="/packages" />} />
    <Route path="privacy-policy" element={<PrivacyPolicyPage />} />
    <Route path="*" element={<NotFoundPage />} />
  </Route>
);

function App() {
  return (
    <>
      <AnalyticsTracker />
      <Routes>
      <Route element={<PublicLayout />}>
        {publicRoutes("/")}
        {publicRoutes("/ar")}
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
        <Route path="about" element={<AdminAboutPage />} />
        <Route path="jobs" element={<AdminJobsPage />} />
        <Route path="applications" element={<AdminApplicationsPage />} />
        <Route path="training" element={<AdminTrainingPage />} />
        <Route path="service-requests" element={<AdminServiceRequestsPage />} />
        <Route path="messages" element={<AdminMessagesPage />} />
        <Route path="media" element={<AdminImagesPage />} />
        <Route path="images" element={<LocalizedRedirect to="/admin/media" localize={false} />} />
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
