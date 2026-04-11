import { ReactNode } from 'react';
import { useAuthStore } from '../../stores/auth.store';
import { isAdmin } from '../../utils/permissions';

interface PermissionGateProps {
  children: ReactNode;
  requiredRole?: 'ADMIN' | 'MANAGER' | 'STAFF';
}

/**
 * Hides children from users who don't have required permission
 * Default: requires ADMIN role
 */
export function PermissionGate({
  children,
  requiredRole = 'ADMIN'
}: PermissionGateProps) {
  const { user } = useAuthStore();

  if (requiredRole === 'ADMIN' && !isAdmin(user)) {
    return null;
  }

  return <>{children}</>;
}
