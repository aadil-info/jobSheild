import { Navigate, Route, Routes } from 'react-router-dom';
import ProtectedRoute from '../components/features/auth/ProtectedRoute.jsx';
import PublicOnlyRoute from '../components/features/auth/PublicOnlyRoute.jsx';
import DashboardLayout from '../components/layout/DashboardLayout.jsx';
import ApplicationsPage from '../pages/ApplicationsPage.jsx';
import CareerAssistantPage from '../pages/CareerAssistantPage.jsx';
import DashboardPage from '../pages/DashboardPage.jsx';
import JobDetectorPage from '../pages/JobDetectorPage.jsx';
import LandingPage from '../pages/LandingPage.jsx';
import LoginPage from '../pages/LoginPage.jsx';
import NotificationsPage from '../pages/NotificationsPage.jsx';
import OfferVerifierPage from '../pages/OfferVerifierPage.jsx';
import RegisterPage from '../pages/RegisterPage.jsx';
import ResumeAnalyzerPage from '../pages/ResumeAnalyzerPage.jsx';
import SettingsPage from '../pages/SettingsPage.jsx';

export default function AppRoutes() {
  return (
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
  );
}
