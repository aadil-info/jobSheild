import { Navigate, Route, Routes } from 'react-router-dom';
import AuthPlaceholderPage from '../pages/AuthPlaceholderPage.jsx';
import LandingPage from '../pages/LandingPage.jsx';

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<AuthPlaceholderPage mode="login" />} />
      <Route path="/register" element={<AuthPlaceholderPage mode="register" />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
