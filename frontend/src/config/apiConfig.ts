/**
 * API Configuration
 */

export function getApiBaseUrl(): string {
  return '/api';
}

export function getBackendUrl(): string {
  return 'http://localhost:8002';
}

export function isDebugMode(): boolean {
  return true;
}

export function getAppName(): string {
  return 'Populace';
}

export function getAppVersion(): string {
  return '1.0.0';
}
