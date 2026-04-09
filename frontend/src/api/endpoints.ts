// Centralized endpoint definitions
// Prevents magic strings scattered across codebase

export const ENDPOINTS = {
  // Auth
  AUTH: {
    LOGIN: '/auth/login',
    REGISTER: '/auth/register',
    ME: '/auth/me',
  },

  // Sites
  SITES: {
    BASE: '/sites',
    BY_ID: (id: number | string) => `/sites/${id}`,
  },

  // Roles
  ROLES: {
    BASE: '/roles',
    BY_ID: (id: number | string) => `/roles/${id}`,
  },

  // Role Combos
  ROLE_COMBOS: {
    BASE: '/role-combos',
    BY_ID: (id: number | string) => `/role-combos/${id}`,
  },

  // Staff
  STAFF: {
    BASE: '/staff',
    BY_ID: (id: number | string) => `/staff/${id}`,
    WEEKLY_SUMMARY: (id: number | string) => `/staff/${id}/weekly-summary`,
    ROLES: (id: number | string) => `/staff/${id}/roles`,
    SITES: (id: number | string) => `/staff/${id}/sites`,
  },

  // Schedule
  SCHEDULE: {
    BASE: '/schedule',
    ALLOCATIONS: '/schedule/allocations',
  },

  // Shifts
  SHIFTS: {
    BASE: '/shifts',
    BULK: '/shifts/bulk',
    BULK_UPDATE: '/shifts/bulk-update',
    BY_ID: (id: number | string) => `/shifts/${id}`,
    UNFILLED: '/shifts/unfilled',
  },

  // Shift Templates
  SHIFT_TEMPLATES: {
    BASE: '/shift-templates',
    FOR_SITE: (siteId: number | string) => `/shift-templates/site/${siteId}`,
    BY_ID: (id: number | string) => `/shift-templates/${id}`,
    GENERATE: (id: number | string) => `/shift-templates/${id}/generate`,
  },

  // Allocation
  ALLOCATION: {
    RUN: '/allocations/run',
    RUNS: '/allocations/runs',
    PRECHECK: '/allocations/precheck',
    REALLOCATE_ALL: '/allocations/reallocate-all',
    BY_ID: (id: number | string) => `/allocations/runs/${id}`,
    ELIGIBLE_STAFF: (shiftId: number | string) => `/allocations/shifts/${shiftId}/eligible-staff`,
    ELIGIBILITY: '/allocations/eligibility',
    CREATE: (shiftId: number | string) => `/allocations/shifts/${shiftId}/allocations`,
    REMOVE: (shiftId: number | string, blockId: number | string) => `/allocations/shifts/${shiftId}/allocations/${blockId}`,
    SHIFT_ALLOCATIONS: (shiftId: number | string) => `/allocations/shifts/${shiftId}/allocations`,
    REALLOCATE: (shiftId: number | string) => `/allocations/shifts/${shiftId}/reallocate`,
  },

  // Leave
  LEAVE: {
    REQUESTS: '/leave/requests',
    BY_ID: (id: number | string) => `/leave/requests/${id}`,
    BY_STAFF: (staffId: number | string) => `/leave/requests/staff/${staffId}`,
    APPROVE: (id: number | string) => `/leave/requests/${id}/approve`,
    REJECT: (id: number | string) => `/leave/requests/${id}/reject`,
    CANCEL: (id: number | string) => `/leave/requests/${id}/cancel`,
    TYPES: '/leave/types',
  },

  // Compensation
  COMPENSATION: {
    BY_STAFF: (staffId: number | string) => `/staff/${staffId}/compensation`,
    BY_ID: (id: number | string) => `/compensation/${id}`,
    CURRENT: (staffId: number | string) => `/staff/${staffId}/compensation/current`,
  },

  // Dashboard
  DASHBOARD: {
    SUMMARY: '/dashboard/summary',
  },

  // Reports
  REPORTS: {
    ALLOCATION_SUMMARY: '/reports/allocation-summary',
    STAFF_HOURS: '/reports/staff-hours',
  },

  // Business Settings
  BUSINESS: {
    SETTINGS: '/business/settings',
    ALLOCATION_RULES: '/business/allocation-rules',
  },

  // Users
  USERS: {
    BASE: '/users',
    BY_ID: (id: number | string) => `/users/${id}`,
    PERMISSION: (id: number | string) => `/users/${id}/permission`,
  },

  // TimeBlocks
  TIME_BLOCKS: {
    BASE: '/time-blocks',
    BY_SHIFT: (shiftId: number | string) => `/time-blocks/shift/${shiftId}`,
    BY_STAFF: (staffId: number | string) => `/time-blocks/staff/${staffId}`,
    BY_STAFF_DATE: (staffId: number | string, date: string) => `/time-blocks/staff/${staffId}/date/${date}`,
  },

  // Allocation Runs
  ALLOCATION_RUNS: {
    BASE: '/allocations/runs',
    BY_ID: (id: number | string) => `/allocations/runs/${id}`,
  },

  // Platform Admin
  PLATFORM: {
    BUSINESSES: '/platform/businesses',
    BUSINESS_BY_ID: (id: number | string) => `/platform/businesses/${id}`,
    BUSINESS_SUBSCRIPTION: (id: number | string) => `/platform/businesses/${id}/subscription`,
    BUSINESS_STATUS: (id: number | string) => `/platform/businesses/${id}/status`,
    BUSINESS_USERS: (id: number | string) => `/platform/businesses/${id}/users`,
    IMPERSONATE: (businessId: number | string) => `/platform/impersonate/${businessId}`,
    ANALYTICS: '/platform/analytics',
  },
} as const;
