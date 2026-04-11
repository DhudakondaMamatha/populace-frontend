import { useEffect } from 'react';
import { useOnboardingStore, useNavigationStore, useAuthStore } from '../../stores';
import { PageLoading } from '../feedback/PageLoading';
import { OnboardingRoutes } from '../../routes/OnboardingRoutes';
import { OperationalRoutes } from '../../routes/OperationalRoutes';
import { PlatformRoutes } from '../../routes/PlatformRoutes';

export function ApplicationShell() {
  const { status, isLoading, error, isInitialized, fetchStatus } = useOnboardingStore();
  const { fetchNavigation } = useNavigationStore();
  const { user, isImpersonating } = useAuthStore();

  const isPlatformAdmin = user?.platformAdmin === true && !isImpersonating;

  useEffect(() => {
    if (user && !isPlatformAdmin) {
      fetchStatus();
    }
  }, [user, fetchStatus, isPlatformAdmin]);

  // Fetch navigation when onboarding is complete
  useEffect(() => {
    if (status?.isComplete && !isPlatformAdmin) {
      fetchNavigation();
    }
  }, [status?.isComplete, fetchNavigation, isPlatformAdmin]);

  // Platform admin gets their own routes (no onboarding)
  if (isPlatformAdmin) {
    return <PlatformRoutes />;
  }

  // Show loading only on initial load (when we don't have status yet)
  // During refresh, keep showing current content to avoid flash
  if (!isInitialized || (isLoading && !status)) {
    return <PageLoading />;
  }

  if (error) {
    return (
      <div style={{ padding: '2rem', textAlign: 'center' }}>
        <p>Failed to load application state.</p>
        <p style={{ color: '#888', fontSize: '0.875rem', marginBottom: '1rem' }}>{error}</p>
        <button onClick={fetchStatus}>Retry</button>
      </div>
    );
  }

  if (!status) {
    return <PageLoading />;
  }

  if (!status.isComplete) {
    return <OnboardingRoutes />;
  }

  return <OperationalRoutes />;
}
