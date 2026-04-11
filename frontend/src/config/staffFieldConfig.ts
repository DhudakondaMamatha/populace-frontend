/**
 * Staff field configuration — frontend mirror of the backend StaffFieldContract enum.
 * Single source of truth for field metadata used by StaffFormModal and BulkUploadModal.
 *
 * Keep in sync with: backend/.../contract/StaffFieldContract.java
 * The backend exposes GET /api/staff/configuration-contract for runtime verification.
 */

export type FieldCategory = 'identity' | 'role_assignment' | 'compensation' | 'work_parameters' | 'mandatory_leave';
export type FieldDataType = 'STRING' | 'DECIMAL' | 'INTEGER' | 'LONG' | 'ENUM';

export interface StaffFieldDefinition {
  csvHeader: string;
  apiField: string;
  category: FieldCategory;
  dataType: FieldDataType;
  required: boolean;
  usedInAllocation: boolean;
  validValues?: string[];
  label: string;
}

export const STAFF_FIELD_CONFIG: StaffFieldDefinition[] = [
  // ===== IDENTITY =====
  { csvHeader: 'employee_code', apiField: 'employeeCode', category: 'identity', dataType: 'STRING', required: false, usedInAllocation: false, label: 'Employee Code' },
  { csvHeader: 'first_name', apiField: 'firstName', category: 'identity', dataType: 'STRING', required: true, usedInAllocation: false, label: 'First Name' },
  { csvHeader: 'last_name', apiField: 'lastName', category: 'identity', dataType: 'STRING', required: true, usedInAllocation: false, label: 'Last Name' },
  { csvHeader: 'email', apiField: 'email', category: 'identity', dataType: 'STRING', required: false, usedInAllocation: false, label: 'Email' },
  { csvHeader: 'phone', apiField: 'phone', category: 'identity', dataType: 'STRING', required: false, usedInAllocation: false, label: 'Phone' },
  { csvHeader: 'employment_type', apiField: 'employmentType', category: 'identity', dataType: 'ENUM', required: true, usedInAllocation: true, validValues: ['permanent', 'contract'], label: 'Employment Type' },

  // ===== ROLE_ASSIGNMENT =====
  { csvHeader: 'roles', apiField: 'roleIds', category: 'role_assignment', dataType: 'STRING', required: false, usedInAllocation: true, label: 'Roles' },
  { csvHeader: 'sites', apiField: 'siteIds', category: 'role_assignment', dataType: 'STRING', required: false, usedInAllocation: true, label: 'Sites' },
  { csvHeader: 'competence_levels', apiField: 'competenceLevels', category: 'role_assignment', dataType: 'STRING', required: false, usedInAllocation: true, label: 'Competence Levels' },
  { csvHeader: 'primary_role', apiField: 'primaryRole', category: 'role_assignment', dataType: 'STRING', required: false, usedInAllocation: true, label: 'Primary Role' },

  // ===== COMPENSATION =====
  { csvHeader: 'compensation_type', apiField: 'compensationType', category: 'compensation', dataType: 'ENUM', required: false, usedInAllocation: false, validValues: ['hourly', 'monthly'], label: 'Compensation Type' },
  { csvHeader: 'hourly_rate', apiField: 'hourlyRate', category: 'compensation', dataType: 'DECIMAL', required: false, usedInAllocation: true, label: 'Hourly Rate' },
  { csvHeader: 'monthly_salary', apiField: 'monthlySalary', category: 'compensation', dataType: 'DECIMAL', required: false, usedInAllocation: false, label: 'Monthly Salary' },

  // ===== WORK_PARAMETERS =====
  { csvHeader: 'min_hours_per_day', apiField: 'minHoursPerDay', category: 'work_parameters', dataType: 'DECIMAL', required: false, usedInAllocation: true, label: 'Min Hours/Day' },
  { csvHeader: 'max_hours_per_day', apiField: 'maxHoursPerDay', category: 'work_parameters', dataType: 'DECIMAL', required: false, usedInAllocation: true, label: 'Max Hours/Day' },
  { csvHeader: 'min_hours_per_week', apiField: 'minHoursPerWeek', category: 'work_parameters', dataType: 'DECIMAL', required: false, usedInAllocation: true, label: 'Min Hours/Week' },
  { csvHeader: 'max_hours_per_week', apiField: 'maxHoursPerWeek', category: 'work_parameters', dataType: 'DECIMAL', required: false, usedInAllocation: true, label: 'Max Hours/Week' },
  { csvHeader: 'min_hours_per_month', apiField: 'minHoursPerMonth', category: 'work_parameters', dataType: 'DECIMAL', required: false, usedInAllocation: true, label: 'Min Hours/Month' },
  { csvHeader: 'max_hours_per_month', apiField: 'maxHoursPerMonth', category: 'work_parameters', dataType: 'DECIMAL', required: false, usedInAllocation: true, label: 'Max Hours/Month' },
  { csvHeader: 'min_days_off_per_week', apiField: 'minDaysOffPerWeek', category: 'work_parameters', dataType: 'INTEGER', required: false, usedInAllocation: true, label: 'Min Days Off/Week' },
  { csvHeader: 'max_sites_per_day', apiField: 'maxSitesPerDay', category: 'work_parameters', dataType: 'INTEGER', required: false, usedInAllocation: true, label: 'Max Sites/Day' },

  // ===== MANDATORY_LEAVE =====
  { csvHeader: 'must_go_on_leave_after_days', apiField: 'mustGoOnLeaveAfterDays', category: 'mandatory_leave', dataType: 'INTEGER', required: false, usedInAllocation: true, label: 'Must Take Leave After (days)' },
  { csvHeader: 'accrues_one_day_leave_after_days', apiField: 'accruesOneDayLeaveAfterDays', category: 'mandatory_leave', dataType: 'INTEGER', required: false, usedInAllocation: true, label: 'Accrues 1 Day Leave After (days)' },
];

// ===== Derived helpers =====

/** All CSV headers in declaration order. */
export const ALL_CSV_HEADERS = STAFF_FIELD_CONFIG.map(f => f.csvHeader);

/** CSV headers for required fields. */
export const REQUIRED_CSV_HEADERS = STAFF_FIELD_CONFIG.filter(f => f.required).map(f => f.csvHeader);

/** Fields by category. */
export function fieldsByCategory(category: FieldCategory): StaffFieldDefinition[] {
  return STAFF_FIELD_CONFIG.filter(f => f.category === category);
}

/** Fields consumed by the allocation engine. */
export function allocationFields(): StaffFieldDefinition[] {
  return STAFF_FIELD_CONFIG.filter(f => f.usedInAllocation);
}

/** Lookup a field definition by its API field name. */
export function fieldByApiName(apiField: string): StaffFieldDefinition | undefined {
  return STAFF_FIELD_CONFIG.find(f => f.apiField === apiField);
}

/** Check if a field is required for creation. */
export function isFieldRequired(apiField: string): boolean {
  return STAFF_FIELD_CONFIG.find(f => f.apiField === apiField)?.required ?? false;
}

/** Get the display label for a field. */
export function getFieldLabel(apiField: string): string {
  return STAFF_FIELD_CONFIG.find(f => f.apiField === apiField)?.label ?? apiField;
}
