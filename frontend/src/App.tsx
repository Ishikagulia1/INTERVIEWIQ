import { Navigate, Route, Routes } from 'react-router-dom';
import { AuthLayout } from '@/components/layout/AuthLayout';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { ProtectedRoute, GuestRoute, AdminRoute } from '@/routes/ProtectedRoute';
import Login from '@/pages/auth/Login';
import Signup from '@/pages/auth/Signup';
import ForgotPassword from '@/pages/auth/ForgotPassword';
import ResetPassword from '@/pages/auth/ResetPassword';
import VerifyEmail from '@/pages/auth/VerifyEmail';
import Dashboard from '@/pages/dashboard/Dashboard';
import CompaniesList from '@/pages/companies/CompaniesList';
import CompanyDetail from '@/pages/companies/CompanyDetail';
import StartInterview from '@/pages/interview/StartInterview';
import InterviewSession from '@/pages/interview/InterviewSession';
import InterviewSummary from '@/pages/interview/InterviewSummary';
import InterviewHistory from '@/pages/interview/InterviewHistory';
import ResumeUpload from '@/pages/resume/ResumeUpload';
import Analytics from '@/pages/analytics/Analytics';
import Leaderboard from '@/pages/analytics/Leaderboard';
import Profile from '@/pages/profile/Profile';
import Settings from '@/pages/profile/Settings';
import AdminDashboard from '@/pages/admin/AdminDashboard';
import ManageUsers from '@/pages/admin/ManageUsers';
import ManageQuestions from '@/pages/admin/ManageQuestions';
import ManageCompanies from '@/pages/admin/ManageCompanies';
import { AdminLayout } from '@/components/layout/AdminLayout';
import NotFound from '@/pages/errors/NotFound';

function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/dashboard" replace />} />

      {/* Guest-only auth routes */}
      <Route element={<GuestRoute />}>
        <Route element={<AuthLayout />}>
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
        </Route>
      </Route>

      {/* Auth routes accessible whether logged in or not */}
      <Route element={<AuthLayout />}>
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/verify-email" element={<VerifyEmail />} />
      </Route>

      {/* Protected app routes */}
      <Route element={<ProtectedRoute />}>
        <Route element={<DashboardLayout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/companies" element={<CompaniesList />} />
          <Route path="/companies/:slug" element={<CompanyDetail />} />
          <Route path="/interviews" element={<InterviewHistory />} />
          <Route path="/interviews/new" element={<StartInterview />} />
          <Route path="/interviews/:id/session" element={<InterviewSession />} />
          <Route path="/interviews/:id/summary" element={<InterviewSummary />} />
          <Route path="/resume" element={<ResumeUpload />} />
          <Route path="/analytics" element={<Analytics />} />
          <Route path="/leaderboard" element={<Leaderboard />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/settings" element={<Settings />} />

          <Route element={<AdminRoute />}>
            <Route path="/admin" element={<AdminLayout />}>
              <Route index element={<AdminDashboard />} />
              <Route path="users" element={<ManageUsers />} />
              <Route path="questions" element={<ManageQuestions />} />
              <Route path="companies" element={<ManageCompanies />} />
            </Route>
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default App;
