export type CompensationType = 'hourly' | 'monthly';

export interface Compensation {
  id: number;
  staffId: number;
  roleId: number | null;
  roleName: string | null;
  hourlyRate: number;
  effectiveFrom: string;
  effectiveTo: string | null;
  compensationType: CompensationType;
  monthlySalary: number | null;
  isActive: boolean;
}

export interface CompensationCreateRequest {
  roleId?: number;
  hourlyRate: number;
  effectiveFrom: string;
  effectiveTo?: string;
  compensationType: CompensationType;
  monthlySalary?: number;
}

export interface CompensationUpdateRequest {
  hourlyRate?: number;
  effectiveFrom?: string;
  effectiveTo?: string;
  compensationType?: CompensationType;
  monthlySalary?: number;
}

export interface CompensationFieldError {
  field: string;
  message: string;
}

export interface CompensationValidationError {
  message: string;
  errors: CompensationFieldError[];
}
