export interface RoleCombo {
  id: number;
  name: string;
  color: string | null;
  active: boolean;
  roles: RoleComboRole[];
}

export interface RoleComboRole {
  roleId: number;
  roleName: string;
  roleColor: string | null;
}

export interface RoleComboCreateRequest {
  name: string;
  color?: string;
  roleIds: number[];
}
