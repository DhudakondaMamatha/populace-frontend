export type EmploymentType = 'permanent' | 'contract';
export type EmploymentStatus = 'active' | 'on_leave' | 'terminated' | 'suspended';

/** Skill level for staff role assignments. Used in allocation ranking (L3 > L2 > L1). */
export type SkillLevel = 'L1' | 'L2' | 'L3';

/** @deprecated Use SkillLevel instead */
export type ProficiencyLevel = 'trainee' | 'competent' | 'expert';
/** @deprecated Use SkillLevel instead */
export type CompetenceLevel = 'L1' | 'L2' | 'L3';

/**
 * Summary DTO for role with ID, name, and skill level.
 * Enables inline editing with role ID lookup.
 */
export interface RoleSummary {
  id: number;
  name: string;
  /** Skill level: L1, L2, or L3 */
  skillLevel: SkillLevel;
  /** @deprecated Use skillLevel instead */
  proficiencyLevel?: ProficiencyLevel;
  /** Whether this is a primary role for the staff member */
  primary?: boolean;
}

/**
 * Summary DTO for site with ID and name.
 * Enables inline editing with site ID lookup.
 */
export interface SiteSummary {
  id: number;
  name: string;
  primary?: boolean;
}

export interface Staff {
  id: number;
  employeeCode: string | null;
  firstName: string;
  lastName: string;
  email: string | null;
  phone: string | null;
  secondaryPhone: string | null;
  employmentStatus: string;
  employmentType: string;
  hireDate: string | null;
  terminationDate: string | null;
  // Roles now include skill level (L1/L2/L3) per role
  roles: RoleSummary[];
  sites: SiteSummary[];
  /** @deprecated Skill levels are now per-role in roles[].skillLevel */
  competenceLevels: string[];
  // Version for optimistic locking
  version: number;
  // Personal constraint fields (from employment contract)
  minHoursPerDay: number;
  maxHoursPerDay: number;
  minHoursPerMonth: number | null;
  maxHoursPerMonth: number;
  minDaysOffPerWeek: number;
  minHoursPerWeek: number | null;
  maxHoursPerWeek: number | null;
  maxSitesPerDay: number;
  // Mandatory leave enforcement fields
  mustGoOnLeaveAfterDays: number | null;
  accruesOneDayLeaveAfterDays: number | null;
  lastWorkedDate: string | null;
  consecutiveWorkDays: number | null;
  accruedMandatoryLeaveDays: number | null;
  // Allocation readiness indicator
  allocationReadiness: string | null;
}

// Helper functions for backward compatibility
export function getRoleNames(staff: Staff): string[] {
  return staff.roles?.map(r => r.name) || [];
}

export function getSiteNames(staff: Staff): string[] {
  return staff.sites?.map(s => s.name) || [];
}

export function getRoleIds(staff: Staff): number[] {
  return staff.roles?.map(r => r.id) || [];
}

export function getSiteIds(staff: Staff): number[] {
  return staff.sites?.map(s => s.id) || [];
}

/**
 * @deprecated Use UnifiedStaffCreateRequest instead
 */
export interface StaffCreateRequest {
  firstName: string;
  lastName: string;
  email?: string;
  phone?: string;
  employeeCode?: string;
  employmentType?: string;
  roleIds?: number[];
  siteIds?: number[];
}

/**
 * Unified staff creation request that supports the complete data model.
 * This matches bulk upload capability for single staff creation.
 */
export interface UnifiedStaffCreateRequest {
  // Core identity fields
  firstName: string;
  lastName: string;
  email?: string;
  phone?: string;
  employeeCode?: string;
  employmentType: string;

  // Multi-select assignments (IDs)
  /** @deprecated Use roleAssignments for per-role skill levels */
  roleIds?: number[];
  siteIds?: number[];

  /** @deprecated Skill levels are now per-role via roleAssignments */
  competenceLevels?: CompetenceLevel[];

  // Role assignments with per-role skill levels (preferred over roleIds)
  roleAssignments?: RoleAssignment[];

  // Compensation fields
  compensationType?: 'hourly' | 'monthly';
  hourlyRate?: number;
  monthlySalary?: number;

  // Work rule parameters
  minHoursPerDay?: number;
  maxHoursPerDay?: number;
  minHoursPerWeek?: number;
  maxHoursPerWeek?: number;
  minHoursPerMonth?: number;
  maxHoursPerMonth?: number;
  minDaysOffPerWeek?: number;
  maxSitesPerDay?: number;
  // Mandatory leave enforcement
  mustGoOnLeaveAfterDays?: number;
  accruesOneDayLeaveAfterDays?: number;
}

export interface StaffUpdateRequest {
  firstName?: string;
  lastName?: string;
  email?: string;
  phone?: string;
  employeeCode?: string;
  employmentType?: string;
  // Personal constraint fields
  minHoursPerDay?: number;
  maxHoursPerDay?: number;
  minHoursPerWeek?: number;
  maxHoursPerWeek?: number;
  minHoursPerMonth?: number;
  maxHoursPerMonth?: number;
  minDaysOffPerWeek?: number;
  maxSitesPerDay?: number;
  // Mandatory leave enforcement fields
  mustGoOnLeaveAfterDays?: number;
  accruesOneDayLeaveAfterDays?: number;
}

export interface WorkParameters {
  id: number | null;
  minHoursPerDay: number | null;
  maxHoursPerDay: number | null;
  minHoursPerWeek: number | null;
  maxHoursPerWeek: number | null;
  minDaysOffPerWeek: number | null;
  minHoursPerMonth: number | null;
  maxHoursPerMonth: number | null;
  maxSitesPerDay: number | null;
  effectiveFrom: string | null;
  effectiveTo: string | null;
  isOverride: boolean;
}

export interface WorkParametersUpdateRequest {
  minHoursPerDay?: number;
  maxHoursPerDay?: number;
  minHoursPerWeek?: number;
  maxHoursPerWeek?: number;
  minDaysOffPerWeek?: number;
  minHoursPerMonth?: number;
  maxHoursPerMonth?: number;
  maxSitesPerDay?: number;
  effectiveFrom?: string;
  effectiveTo?: string;
  mustGoOnLeaveAfterDays?: number;
  accruesOneDayLeaveAfterDays?: number;
}

export interface LeaveTypeBalance {
  leaveTypeId: number;
  leaveTypeName: string;
  accrualRule: string;
  earned: number;
  used: number;
  balance: number;
  isPaid: boolean;
}

export interface LeaveSummary {
  year: number;
  totalHoursWorked: number;
  leaveBalances: LeaveTypeBalance[];
}

// Bulk Upload Types
export interface BulkUploadError {
  row: number;
  column: string | null;
  value: string | null;
  errorCode: string;
  message: string;
}

export interface CreatedStaffSummary {
  id: number;
  employeeCode: string | null;
  name: string;
}

export interface BulkUploadResponse {
  success: boolean;
  totalRows: number;
  validRows: number | null;
  createdCount: number | null;
  errorCount: number | null;
  errors: BulkUploadError[];
  createdStaff: CreatedStaffSummary[];
}

// Staff Role Types
export interface StaffRole {
  id: number;
  roleId: number;
  roleName: string;
  /** Skill level: L1, L2, or L3 */
  skillLevel: SkillLevel;
  /** @deprecated Use skillLevel instead */
  proficiencyLevel?: string;
  primary: boolean;
  /** @deprecated Skill levels are now per-role via skillLevel */
  competenceLevel?: CompetenceLevel | null;
  active: boolean;
  minBreakMinutes: number | null;
  maxBreakMinutes: number | null;
  maxBreakDurationMinutes: number | null;
  minWorkMinutesBeforeBreak: number | null;
  maxContinuousWorkMinutes: number | null;
  effectiveMinBreakMinutes: number | null;
  effectiveMaxBreakMinutes: number | null;
  effectiveMaxBreakDurationMinutes: number | null;
  effectiveMinWorkMinutesBeforeBreak: number | null;
  effectiveMaxContinuousWorkMinutes: number | null;
  hasBreakOverride: boolean;
}

/**
 * Role assignment with per-role skill level.
 * Skill level is used in allocation ranking (L3 > L2 > L1).
 */
export interface RoleAssignment {
  roleId: number;
  skillLevel?: SkillLevel;
  proficiencyLevel?: ProficiencyLevel;
  isPrimary?: boolean;
}

export interface BreakRulesUpdateRequest {
  minBreakMinutes?: number | null;
  maxBreakMinutes?: number | null;
  maxBreakDurationMinutes?: number | null;
  minWorkMinutesBeforeBreak?: number | null;
  maxContinuousWorkMinutes?: number | null;
}

/**
 * Unified staff upsert request that supports both create and update operations.
 * If id is null/undefined, a new staff member is created.
 * If id is present, the existing staff is updated.
 */
export interface UnifiedStaffUpsertRequest {
  // ID and Version for upsert/optimistic locking
  id?: number | null;
  version?: number;

  // Core identity fields
  firstName: string;
  lastName: string;
  email?: string;
  phone?: string;
  employeeCode?: string;
  employmentType: string;
  employmentStatus?: string;

  // Assignments
  /** @deprecated Use roleAssignments for per-role competence levels */
  roleIds?: number[];
  siteIds?: number[];
  /** @deprecated Use roleAssignments with per-role competence levels instead */
  competenceLevels?: CompetenceLevel[];
  roleAssignments?: RoleAssignment[];

  // Compensation fields
  compensationType?: 'hourly' | 'monthly';
  hourlyRate?: number;
  monthlySalary?: number;

  // Work rule parameters
  minHoursPerDay?: number;
  maxHoursPerDay?: number;
  minHoursPerWeek?: number;
  maxHoursPerWeek?: number;
  minHoursPerMonth?: number;
  maxHoursPerMonth?: number;
  minDaysOffPerWeek?: number;
  maxSitesPerDay?: number;
  // Mandatory leave enforcement
  mustGoOnLeaveAfterDays?: number;
  accruesOneDayLeaveAfterDays?: number;
}

/**
 * Response for bulk upsert operations.
 */
export interface BulkUpsertResponse {
  totalCount: number;
  successCount: number;
  errorCount: number;
  results: UpsertResult[];
}

export interface UpsertResult {
  index: number;
  success: boolean;
  staffId: number | null;
  staffName: string | null;
  errors: ValidationError[];
}

export interface ValidationError {
  field: string | null;
  message: string;
  code: string;
}

/**
 * Validation result from the server-side validation endpoint.
 */
export interface ValidationResult {
  valid: boolean;
  errors: ValidationError[];
}
