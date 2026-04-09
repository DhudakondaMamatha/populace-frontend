import { Routes, Route, Navigate } from 'react-router-dom';
import { SetupLayout } from '../components/layouts/SetupLayout';
import { SitesStep } from '../features/onboarding/steps/SitesStep';
import { RolesStep } from '../features/onboarding/steps/RolesStep';
import { StaffStep } from '../features/onboarding/steps/StaffStep';

/**
 * Onboarding routes in strict order:
 * 1. Sites
 * 2. Roles
 * 3. Staff (last step)
 */
export function OnboardingRoutes() {
  return (
    <Routes>
      <Route element={<SetupLayout />}>
        <Route path="/setup" element={<Navigate to="/setup/sites" replace />} />
        <Route path="/setup/sites" element={<SitesStep />} />
        <Route path="/setup/roles" element={<RolesStep />} />
        <Route path="/setup/staff" element={<StaffStep />} />
      </Route>

      {/* Redirect any other path to first setup step */}
      <Route path="*" element={<Navigate to="/setup/sites" replace />} />
    </Routes>
  );
}
