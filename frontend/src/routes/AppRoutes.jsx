import { Loader2 } from 'lucide-react';
import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import GuestRoute from '../components/features/auth/GuestRoute.jsx';
import ProtectedRoute from '../components/features/auth/ProtectedRoute.jsx';
import LandingPage from '../pages/LandingPage.jsx';

const DashboardLayout = lazy(() => import('../components/layout/DashboardLayout.jsx'));
const ApplicationsPage = lazy(() => import('../pages/ApplicationsPage.jsx'));
const CareerAssistantPage = lazy(() => import('../pages/CareerAssistantPage.jsx'));
const DashboardPage = lazy(() => import('../pages/DashboardPage.jsx'));
const JobDetectorPage = lazy(() => import('../pages/JobDetectorPage.jsx'));
const LoginPage = lazy(() => import('../pages/LoginPage.jsx'));
const NotificationsPage = lazy(() => import('../pages/NotificationsPage.jsx'));
const OfferVerifierPage = lazy(() => import('../pages/OfferVerifierPage.jsx'));
const ProfilePage = lazy(() => import('../pages/ProfilePage.jsx'));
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
            <GuestRoute>
              <LoginPage />
            </GuestRoute>
          }
        />
        <Route
          path="/register"
          element={
            <GuestRoute>
              <RegisterPage />
            </GuestRoute>
          }
        />
        <Route
          element={
            <ProtectedRoute>
              <DashboardLayout />
            </ProtectedRoute>
          }
        >
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/job-detector" element={<JobDetectorPage />} />
          <Route path="/resume-analyzer" element={<ResumeAnalyzerPage />} />
          <Route path="/offer-letter" element={<OfferVerifierPage />} />
          <Route path="/applications" element={<ApplicationsPage />} />
          <Route path="/career-assistant" element={<CareerAssistantPage />} />
          <Route path="/notifications" element={<NotificationsPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/settings" element={<SettingsPage />} />

          <Route path="/dashboard/job-detector" element={<Navigate to="/job-detector" replace />} />
          <Route path="/dashboard/resume-analyzer" element={<Navigate to="/resume-analyzer" replace />} />
          <Route path="/dashboard/offer-verifier" element={<Navigate to="/offer-letter" replace />} />
          <Route path="/dashboard/applications" element={<Navigate to="/applications" replace />} />
          <Route path="/dashboard/career" element={<Navigate to="/career-assistant" replace />} />
          <Route path="/dashboard/notifications" element={<Navigate to="/notifications" replace />} />
          <Route path="/dashboard/settings" element={<Navigate to="/settings" replace />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
}
