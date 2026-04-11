export type UserType = 'admin' | 'manager' | 'staff';

export type PermissionLevel = 'ADMIN' | 'MANAGER' | 'EXECUTOR' | 'VIEWER';

export interface User {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  userType: UserType;
  permissionLevel: PermissionLevel | null;
  businessId: number | null;
  businessName: string | null;
  platformAdmin: boolean;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  user: User;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
}
