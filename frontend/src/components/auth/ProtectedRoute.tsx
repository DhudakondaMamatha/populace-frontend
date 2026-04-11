import { Navigate } from 'react-router-dom';
import { useAuthStore } from '../../stores';
import { PageLoading } from '../feedback/PageLoading';
import { ReactNode, useEffect, useState } from 'react';

interface ProtectedRouteProps {
  children: ReactNode;
}

export function ProtectedRoute({ children }: ProtectedRouteProps) {
  const { isAuthenticated, isLoading, hasHydrated, checkAuth } = useAuthStore();
  const [authCheckComplete, setAuthCheckComplete] = useState(false);

  useEffect(() => {
    if (hasHydrated && !authCheckComplete) {
      checkAuth().finally(() => {
        setAuthCheckComplete(true);
      });
    }
  }, [hasHydrated, authCheckComplete, checkAuth]);

  if (!hasHydrated || !authCheckComplete) {
    return <PageLoading />;
  }

  if (isLoading) {
    return <PageLoading />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
}
