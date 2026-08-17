import { Routes, Route } from 'react-router-dom';
import PublicLayout from '../layouts/PublicLayout';
import DashboardLayout from '../layouts/DashboardLayout';
import ModeratorLayout from '../layouts/ModeratorLayout';
import AdminLayout from '../layouts/AdminLayout';
import ProtectedRoute from './ProtectedRoute';

import HomePage from '../pages/HomePage';
import SearchResultPage from '../pages/SearchResultPage';
import ReportFormPage from '../pages/ReportFormPage';
import LoginPage from '../pages/LoginPage';
import RegisterPage from '../pages/RegisterPage';
import VerifyEmailPage from '../pages/VerifyEmailPage';
import ForgotPasswordPage from '../pages/ForgotPasswordPage';
import ResetPasswordPage from '../pages/ResetPasswordPage';
import NotFoundPage from '../pages/NotFoundPage';

import DashboardHomePage from '../pages/DashboardHomePage';
import MyReportsPage from '../pages/MyReportsPage';
import SavedSearchesPage from '../pages/SavedSearchesPage';
import SearchHistoryPage from '../pages/SearchHistoryPage';
import NotificationsPage from '../pages/NotificationsPage';
import DisputesPage from '../pages/DisputesPage';
import ProfilePage from '../pages/ProfilePage';
import SecurityPage from '../pages/SecurityPage';

import ModerationQueuePage from '../pages/moderator/ModerationQueuePage';
import ReportReviewPage from '../pages/moderator/ReportReviewPage';
import ModeratorDisputesPage from '../pages/moderator/ModeratorDisputesPage';

import AdminDashboardPage from '../pages/admin/AdminDashboardPage';
import AdminUsersPage from '../pages/admin/AdminUsersPage';
import AdminReportsPage from '../pages/admin/AdminReportsPage';
import AdminIdentifiersPage from '../pages/admin/AdminIdentifiersPage';
import AdminCategoriesPage from '../pages/admin/AdminCategoriesPage';

import AdminSecurityPage from '../pages/admin/AdminSecurityPage';
import AdminAuditLogsPage from '../pages/admin/AdminAuditLogsPage';
import AdminSettingsPage from '../pages/admin/AdminSettingsPage';

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/search" element={<SearchResultPage />} />
        <Route path="/report" element={<ReportFormPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/verify-email" element={<VerifyEmailPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />

        <Route element={<ProtectedRoute />}>
          <Route element={<DashboardLayout />}>
            <Route path="/dashboard" element={<DashboardHomePage />} />
            <Route path="/dashboard/reports" element={<MyReportsPage />} />
            <Route path="/dashboard/saved" element={<SavedSearchesPage />} />
            <Route path="/dashboard/history" element={<SearchHistoryPage />} />
            <Route path="/dashboard/notifications" element={<NotificationsPage />} />
            <Route path="/dashboard/disputes" element={<DisputesPage />} />
            <Route path="/dashboard/profile" element={<ProfilePage />} />
            <Route path="/dashboard/security" element={<SecurityPage />} />
          </Route>

          <Route element={<ModeratorLayout />}>
            <Route path="/moderator" element={<ModerationQueuePage />} />
            <Route path="/moderator/reports/:id" element={<ReportReviewPage />} />
            <Route path="/moderator/disputes" element={<ModeratorDisputesPage />} />
          </Route>

          <Route element={<AdminLayout />}>
            <Route path="/admin" element={<AdminDashboardPage />} />
            <Route path="/admin/users" element={<AdminUsersPage />} />
            <Route path="/admin/reports" element={<AdminReportsPage />} />
            <Route path="/admin/identifiers" element={<AdminIdentifiersPage />} />
            <Route path="/admin/categories" element={<AdminCategoriesPage />} />
            <Route path="/admin/security" element={<AdminSecurityPage />} />
            <Route path="/admin/audit-logs" element={<AdminAuditLogsPage />} />
            <Route path="/admin/settings" element={<AdminSettingsPage />} />
          </Route>
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}