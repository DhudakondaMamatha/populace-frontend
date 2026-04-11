export interface Site {
  id: number;
  name: string;
  code: string | null;
  address: string | null;
  city: string | null;
  state: string | null;
  postalCode: string | null;
  country: string | null;
  contactName: string | null;
  contactEmail: string | null;
  contactPhone: string | null;
  active: boolean;
  // Scheduling Engine Fields
  enforceSameRoleBreakExclusivity: boolean;
}

export interface SiteCreateRequest {
  name: string;
  code?: string;
  address?: string;
  city?: string;
  state?: string;
  postalCode?: string;
  country?: string;
  contactName?: string;
  contactEmail?: string;
  contactPhone?: string;
  // Scheduling Engine Fields
  enforceSameRoleBreakExclusivity?: boolean;
}
