import { apiClient } from './client';

export interface StageStatus {
  code: string;
  name: string;
  displayOrder: number;
  completed: boolean;
  message: string;
}

export interface OnboardingStatus {
  isComplete: boolean;
  currentStageCode: string | null;
  stagesCompleted: number;
  stagesTotal: number;
  stages: StageStatus[];
}

export const onboardingApi = {
  async getStatus(): Promise<OnboardingStatus> {
    const response = await apiClient.get('/onboarding/status');
    return response.data;
  },

  async refreshStatus(): Promise<OnboardingStatus> {
    const response = await apiClient.post('/onboarding/refresh');
    return response.data;
  },
};
