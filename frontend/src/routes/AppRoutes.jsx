import { Loader2 } from 'lucide-react';
import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import ProtectedRoute from '../components/features/auth/ProtectedRoute.jsx';
import PublicOnlyRoute from '../components/features/auth/PublicOnlyRoute.jsx';
import LandingPage from '../pages/LandingPage.jsx';

const DashboardLayout = lazy(() => import('../components/layout/DashboardLayout.jsx'));
const ApplicationsPage = lazy(() => import('../pages/ApplicationsPage.jsx'));
const CareerAssistantPage = lazy(() => import('../pages/CareerAssistantPage.jsx'));
const DashboardPage = lazy(() => import('../pages/DashboardPage.jsx'));
const JobDetectorPage = lazy(() => import('../pages/JobDetectorPage.jsx'));
const LoginPage = lazy(() => import('../pages/LoginPage.jsx'));
const NotificationsPage = lazy(() => import('../pages/NotificationsPage.jsx'));
const OfferVerifierPage = lazy(() => import('../pages/OfferVerifierPage.jsx'));
const RegisterPage = lazy(() => import('../pages/RegisterPage.jsx'));
const ResumeAnalyzerPage = lazy(() => import('../pages/ResumeAnalyzerPage.jsx'));
const SettingsPage = lazy(() => import('../pages/SettingsPage.jsx'));

function RouteFallback() {
  return (
    <div className="flex min-h-[50vh] items-center justify-center bg-transparent text-[#000000]">
      <div className="flex items-center gap-2 text-sm text-neutral-600">
        <Loader2 className="h-4 w-4 animate-spin text-[#000000]" />
        <span>Loading...</span>
      </div>
    </div>
  );
}

export default function AppRoutes() {
  return (
    <Suspense fallback={<RouteFallback />}>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route
          path="/login"
          element={
            <PublicOnlyRoute>
              <LoginPage />
            </PublicOnlyRoute>
          }
        />
        <Route
          path="/register"
          element={
            <PublicOnlyRoute>
              <RegisterPage />
            </PublicOnlyRoute>
          }
        />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <DashboardLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<DashboardPage />} />
          <Route path="job-detector" element={<JobDetectorPage />} />
          <Route path="resume-analyzer" element={<ResumeAnalyzerPage />} />
          <Route path="offer-verifier" element={<OfferVerifierPage />} />
          <Route path="applications" element={<ApplicationsPage />} />
          <Route path="career" element={<CareerAssistantPage />} />
          <Route path="notifications" element={<NotificationsPage />} />
          <Route path="settings" element={<SettingsPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
}
