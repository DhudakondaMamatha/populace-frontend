import { apiClient } from './client';

// Request types
export interface InitiateRequest {
  email: string;
}

export interface VerifyRequest {
  email: string;
  otpCode: string;
}

export interface CompleteRequest {
  verificationToken: string;
  businessName: string;
  firstName: string;
  lastName: string;
  password: string;
  phone?: string;
  timezone?: string;
}

// Response types
export interface VerifyResponse {
  verificationToken: string;
}

export interface CompleteResponse {
  businessId: number;
  businessCode: string;
  businessName: string;
  email: string;
  message: string;
}

// API functions
export const signupApi = {
  async initiate(email: string): Promise<{ message: string }> {
    const response = await apiClient.post('/signup/initiate', { email });
    return response.data;
  },

  async verify(email: string, otpCode: string): Promise<VerifyResponse> {
    const response = await apiClient.post('/signup/verify', { email, otpCode });
    return response.data;
  },

  async complete(data: CompleteRequest): Promise<CompleteResponse> {
    const response = await apiClient.post('/signup/complete', data);
    return response.data;
  },

  async resend(email: string): Promise<{ message: string }> {
    const response = await apiClient.post('/signup/resend', { email });
    return response.data;
  },
};
