import { apiClient } from './client';
import { ENDPOINTS } from './endpoints';

export interface BusinessSummary {
  id: number;
  name: string;
  email: string;
  subscriptionTier: string;
  subscriptionStatus: string;
  userCount: number;
  staffCount: number;
  siteCount: number;
  active: boolean;
  createdAt: string;
}

export interface BusinessDetail extends BusinessSummary {
  phone: string | null;
  address: string | null;
  city: string | null;
  state: string | null;
  postalCode: string | null;
  country: string | null;
  industry: string | null;
  contactName: string | null;
  contactEmail: string | null;
  contactPhone: string | null;
  trialEndsAt: string | null;
  billingEmail: string | null;
  timezone: string;
  businessCode: string | null;
}

export interface SubscriptionUpdateRequest {
  tier?: string;
  status?: string;
}

export interface BusinessStatusRequest {
  active: boolean;
}

export interface ImpersonationResponse {
  token: string;
  businessId: number;
  businessName: string;
}

export interface PlatformAnalytics {
  totalBusinesses: number;
  activeBusinesses: number;
  totalUsers: number;
  totalStaff: number;
  businessesByTier: Record<string, number>;
  businessesByStatus: Record<string, number>;
}

export interface BusinessUser {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  userType: string;
  permissionLevel: string;
  businessId: number;
  businessName: string;
  platformAdmin: boolean;
}

export const platformApi = {
  async getBusinesses(): Promise<BusinessSummary[]> {
    const response = await apiClient.get<BusinessSummary[]>(ENDPOINTS.PLATFORM.BUSINESSES);
    return response.data;
  },

  async getBusinessDetail(id: number): Promise<BusinessDetail> {
    const response = await apiClient.get<BusinessDetail>(ENDPOINTS.PLATFORM.BUSINESS_BY_ID(id));
    return response.data;
  },

  async updateSubscription(id: number, data: SubscriptionUpdateRequest): Promise<BusinessDetail> {
    const response = await apiClient.put<BusinessDetail>(ENDPOINTS.PLATFORM.BUSINESS_SUBSCRIPTION(id), data);
    return response.data;
  },

  async updateBusinessStatus(id: number, data: BusinessStatusRequest): Promise<BusinessDetail> {
    const response = await apiClient.put<BusinessDetail>(ENDPOINTS.PLATFORM.BUSINESS_STATUS(id), data);
    return response.data;
  },

  async getBusinessUsers(id: number): Promise<BusinessUser[]> {
    const response = await apiClient.get<BusinessUser[]>(ENDPOINTS.PLATFORM.BUSINESS_USERS(id));
    return response.data;
  },

  async impersonate(businessId: number): Promise<ImpersonationResponse> {
    const response = await apiClient.post<ImpersonationResponse>(ENDPOINTS.PLATFORM.IMPERSONATE(businessId));
    return response.data;
  },

  async getAnalytics(): Promise<PlatformAnalytics> {
    const response = await apiClient.get<PlatformAnalytics>(ENDPOINTS.PLATFORM.ANALYTICS);
    return response.data;
  },
};
