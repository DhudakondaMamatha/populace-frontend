// Base types used across the application

export interface BaseEntity {
  id: number;
  createdAt: string; // UTC ISO string
  updatedAt: string; // UTC ISO string
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}

export interface SelectOption {
  value: string | number;
  label: string;
}
