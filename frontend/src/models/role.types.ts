// Role entity - simplified to metadata only
// Constraint fields have been moved to Staff (personal) and Business (system)
// See V3__role_simplification.sql migration

export interface Role {
  id: number;
  name: string;
  code: string | null;
  description: string | null;
  color: string | null;
  defaultRole: boolean;
  active: boolean;
}

export interface RoleCreateRequest {
  name: string;
  code?: string;
  description?: string;
  color?: string;
  defaultRole?: boolean;
}

export interface RoleUpdateRequest {
  name?: string;
  code?: string;
  description?: string;
  color?: string;
  defaultRole?: boolean;
}

// Legacy interface for backward compatibility during migration
// Will be removed in v2.0
export interface RoleLegacy extends Role {
  // These fields are deprecated and will return null
  minHoursPerDay: null;
  maxHoursPerDay: null;
  minHoursPerMonth: null;
  maxHoursPerMonth: null;
  minBreakMinutes: null;
  maxBreakMinutes: null;
  maxBreakDurationMinutes: null;
  permanentMonthlyHours: null;
  temporaryMaxHours: null;
  minDaysOffPerWeek: null;
  maxSitesPerDay: null;
  minDaysAtSiteBeforeMove: null;
  minWorkBeforeBreakMinutes: null;
  maxContinuousWorkMinutes: null;
  minBreakDurationMinutes: null;
}
