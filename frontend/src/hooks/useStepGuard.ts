import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useOnboardingStore } from '../stores';

// Strict onboarding order: Sites -> Roles -> Staff
const STEP_ORDER = ['SITES', 'ROLES', 'STAFF'];

const STEP_PATHS: Record<string, string> = {
  SITES: '/setup/sites',
  ROLES: '/setup/roles',
  STAFF: '/setup/staff',
};

export function useStepGuard(currentStepCode: string) {
  const navigate = useNavigate();
  const { status } = useOnboardingStore();

  useEffect(() => {
    if (!status) return;

    const redirectPath = getRequiredRedirectPath(status, currentStepCode);
    if (redirectPath) {
      navigate(redirectPath, { replace: true });
    }
  }, [status, currentStepCode, navigate]);
}

interface OnboardingStatusForGuard {
  stages: { code: string; completed: boolean }[];
  isComplete: boolean;
}

function getRequiredRedirectPath(
  status: OnboardingStatusForGuard,
  currentStepCode: string
): string | null {
  // If onboarding is complete, no guard needed
  if (status.isComplete) {
    return null;
  }

  const currentStepIndex = STEP_ORDER.indexOf(currentStepCode);
  if (currentStepIndex === -1) {
    return null;
  }

  // First step is always allowed
  if (currentStepIndex === 0) {
    return null;
  }

  // Check all previous steps are completed
  for (let i = 0; i < currentStepIndex; i++) {
    const stepCode = STEP_ORDER[i];
    const stage = status.stages.find((s) => s.code === stepCode);
    if (!stage?.completed) {
      // Redirect to first incomplete step
      return STEP_PATHS[stepCode];
    }
  }

  return null;
}

export function getCurrentRequiredStep(status: OnboardingStatusForGuard | null): string {
  if (!status) {
    return STEP_PATHS.SITES;
  }

  if (status.isComplete) {
    return '/dashboard';
  }

  // Find first incomplete step using strict order
  if (!isStepComplete(status, 'SITES')) {
    return STEP_PATHS.SITES;
  }
  if (!isStepComplete(status, 'ROLES')) {
    return STEP_PATHS.ROLES;
  }
  if (!isStepComplete(status, 'STAFF')) {
    return STEP_PATHS.STAFF;
  }

  return '/dashboard';
}

export function useCurrentStepIndex(): number {
  const { status } = useOnboardingStore();

  if (!status) return 0;

  // Find first incomplete step
  for (let i = 0; i < STEP_ORDER.length; i++) {
    const stage = status.stages.find((s) => s.code === STEP_ORDER[i]);
    if (!stage?.completed) {
      return i;
    }
  }

  // All complete
  return STEP_ORDER.length;
}

export function getNextStepPath(currentStepCode: string): string | null {
  const currentIndex = STEP_ORDER.indexOf(currentStepCode);
  if (currentIndex === -1 || currentIndex >= STEP_ORDER.length - 1) {
    return '/dashboard';
  }
  return STEP_PATHS[STEP_ORDER[currentIndex + 1]];
}

export function getPreviousStepPath(currentStepCode: string): string | null {
  const currentIndex = STEP_ORDER.indexOf(currentStepCode);
  if (currentIndex <= 0) {
    return null;
  }
  return STEP_PATHS[STEP_ORDER[currentIndex - 1]];
}

export function isStepComplete(
  status: OnboardingStatusForGuard | null,
  stepCode: string
): boolean {
  if (!status) return false;
  const stage = status.stages.find((s) => s.code === stepCode);
  return stage?.completed ?? false;
}

export function getStepOrder(): string[] {
  return [...STEP_ORDER];
}

export function getStepPath(stepCode: string): string {
  return STEP_PATHS[stepCode] || '/setup';
}
