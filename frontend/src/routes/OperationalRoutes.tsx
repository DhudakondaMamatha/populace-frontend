import { Routes, Route, Navigate } from 'react-router-dom';
import { AppLayout } from '../ui/layout';
import {
  DashboardPage,
  SitesPage,
  SiteOperatingHoursPage,
  RolesPage,
  StaffPage,
  ShiftsPage,
  AllocationPage,
  AllocationRunsPage,
  SchedulePage,
  ReportsPage,
  BusinessSettingsPage,
  UsersPage,
  LeavePage,
} from '../pages';

export function OperationalRoutes() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/sites" element={<SitesPage />} />
        <Route path="/sites/:siteId/operating-hours" element={<SiteOperatingHoursPage />} />
        <Route path="/roles" element={<RolesPage />} />
        <Route path="/staff" element={<StaffPage />} />
        <Route path="/shifts" element={<ShiftsPage />} />
        <Route path="/allocation" element={<AllocationPage />} />
        <Route path="/allocation-runs" element={<AllocationRunsPage />} />
        <Route path="/schedule" element={<SchedulePage />} />
        <Route path="/reports" element={<ReportsPage />} />
        <Route path="/settings" element={<BusinessSettingsPage />} />
        <Route path="/leave" element={<LeavePage />} />
        <Route path="/users" element={<UsersPage />} />
      </Route>

      {/* Redirect setup paths to dashboard after onboarding */}
      <Route path="/setup/*" element={<Navigate to="/dashboard" replace />} />

      {/* Catch-all */}
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}
