import { ReactNode } from 'react';
import { useAuthStore } from '../../stores/auth.store';
import { isAdmin } from '../../utils/permissions';

interface AdminOnlyProps {
  children: ReactNode;
  fallback?: ReactNode;
}

/**
 * Only renders children for ADMIN users
 * Optionally renders fallback for non-admin users
 */
export function AdminOnly({ children, fallback = null }: AdminOnlyProps) {
  const { user } = useAuthStore();

  if (!isAdmin(user)) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
}
