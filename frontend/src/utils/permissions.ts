import { User, PermissionLevel } from '../models/auth.types';

/**
 * Check if user is a platform admin
 */
export function isPlatformAdmin(user: User | null): boolean {
  return user?.platformAdmin === true;
}

/**
 * Check if user has ADMIN permission level
 */
export function isAdmin(user: User | null): boolean {
  return user?.permissionLevel === 'ADMIN';
}

/**
 * Check if user has MANAGER permission level or above
 */
export function isManagerOrAbove(user: User | null): boolean {
  if (!user) return false;
  return user.permissionLevel === 'ADMIN'
    || user.permissionLevel === 'MANAGER';
}

/**
 * Check if user has EXECUTOR permission level or above
 */
export function isExecutorOrAbove(user: User | null): boolean {
  if (!user) return false;
  return user.permissionLevel === 'ADMIN'
    || user.permissionLevel === 'MANAGER'
    || user.permissionLevel === 'EXECUTOR';
}

/**
 * Check if user can manage staff
 */
export function canManageStaff(user: User | null): boolean {
  return isManagerOrAbove(user);
}

/**
 * Check if user can manage users
 */
export function canManageUsers(user: User | null): boolean {
  return isAdmin(user);
}

/**
 * Check if user can run allocations
 */
export function canRunAllocations(user: User | null): boolean {
  return isExecutorOrAbove(user);
}

/**
 * Format permission level for display
 */
export function formatPermissionLevel(level: PermissionLevel): string {
  const labels: Record<PermissionLevel, string> = {
    ADMIN: 'Administrator',
    MANAGER: 'Manager',
    EXECUTOR: 'Executor',
    VIEWER: 'Viewer',
  };
  return labels[level];
}

/**
 * Get permission level description
 */
export function getPermissionDescription(level: PermissionLevel): string {
  const descriptions: Record<PermissionLevel, string> = {
    ADMIN: 'Full access to all features including user management',
    MANAGER: 'Can manage staff, shifts, and run allocations',
    EXECUTOR: 'Can run allocations and view data',
    VIEWER: 'Read-only access to view data',
  };
  return descriptions[level];
}
