import axios, { AxiosError, AxiosInstance } from 'axios';
import { getApiBaseUrl } from '../config/apiConfig';

function createClient(): AxiosInstance {
  const client = axios.create({
    baseURL: getApiBaseUrl(),
    timeout: 30000, // 30 second timeout to prevent hanging requests
    headers: {
      'Content-Type': 'application/json',
    },
  });

  // Request interceptor: attach auth token
  client.interceptors.request.use((config) => {
    const token = localStorage.getItem('auth_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  });

  // Response interceptor: handle auth and onboarding errors
  client.interceptors.response.use(
    (response) => response,
    (error: AxiosError<{ error?: string }>) => {
      if (error.response?.status === 401) {
        localStorage.removeItem('auth_token');
        window.location.href = '/login';
      }

      if (error.response?.status === 403 &&
          error.response?.data?.error === 'ONBOARDING_INCOMPLETE') {
        window.location.href = '/setup';
      }

      return Promise.reject(error);
    }
  );

  return client;
}

export const apiClient = createClient();

// Typed response wrapper
export interface ApiResponse<T> {
  data: T;
  message?: string;
}

export interface ApiError {
  message: string;
  code?: string;
  details?: Record<string, string>;
}

export function isApiError(error: unknown): error is AxiosError<ApiError> {
  return axios.isAxiosError(error);
}
