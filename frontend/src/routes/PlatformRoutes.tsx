import { Routes, Route, Navigate } from 'react-router-dom';
import { PlatformLayout } from '../ui/layout';
import { PlatformDashboardPage } from '../pages/platform/PlatformDashboardPage';
import { BusinessesPage } from '../pages/platform/BusinessesPage';
import { BusinessDetailPage } from '../pages/platform/BusinessDetailPage';

export function PlatformRoutes() {
  return (
    <Routes>
      <Route element={<PlatformLayout />}>
        <Route path="/platform/dashboard" element={<PlatformDashboardPage />} />
        <Route path="/platform/businesses" element={<BusinessesPage />} />
        <Route path="/platform/businesses/:id" element={<BusinessDetailPage />} />
      </Route>

      <Route path="/" element={<Navigate to="/platform/dashboard" replace />} />
      <Route path="*" element={<Navigate to="/platform/dashboard" replace />} />
    </Routes>
  );
}
