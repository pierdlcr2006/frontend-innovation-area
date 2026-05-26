import { apiRequest, getApiUrl } from '../../../lib/api';
import type { AuthResponse, CurrentUser, LoginCredentials } from '../types';

export function login(credentials: LoginCredentials): Promise<AuthResponse> {
  return apiRequest<AuthResponse>('/v1/auth/login', {
    method: 'POST',
    body: credentials,
  });
}

export function refresh(refreshToken: string): Promise<AuthResponse> {
  return apiRequest<AuthResponse>('/v1/auth/refresh', {
    method: 'POST',
    body: { refreshToken },
  });
}

export function exchangeOAuth2Code(code: string): Promise<AuthResponse> {
  return apiRequest<AuthResponse>('/v1/auth/oauth2/exchange', {
    method: 'POST',
    body: { code },
  });
}

export function logout(refreshToken: string | null, accessToken: string): Promise<void> {
  return apiRequest<void>('/v1/auth/logout', {
    method: 'POST',
    accessToken,
    body: { refreshToken },
  });
}

export function getCurrentUser(accessToken: string): Promise<CurrentUser> {
  return apiRequest<CurrentUser>('/v1/auth/me', {
    method: 'GET',
    accessToken,
  });
}

export function getGoogleOAuthUrl(): string {
  const url = new URL(getApiUrl('/oauth2/authorization/google'));
  url.searchParams.set('prompt', 'select_account');
  return url.toString();
}
