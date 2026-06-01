import { apiRequest, getApiUrl } from '@infrastructure/api/httpClient';
import type { CurrentUser } from '@domain/entities/user';
import type { AuthSessionResult, IAuthRepository } from '@domain/repositories/IAuthRepository';
import type { LoginCredentials } from '@domain/repositories/inputs';

/**
 * Implementación HTTP del contrato IAuthRepository.
 * Es la única que conoce los endpoints y el cliente HTTP; la capa de
 * aplicación sólo depende de la interfaz de dominio.
 */
export class HttpAuthRepository implements IAuthRepository {
  login(credentials: LoginCredentials): Promise<AuthSessionResult> {
    return apiRequest<AuthSessionResult>('/v1/auth/login', {
      method: 'POST',
      body: credentials,
    });
  }

  refresh(refreshToken: string): Promise<AuthSessionResult> {
    return apiRequest<AuthSessionResult>('/v1/auth/refresh', {
      method: 'POST',
      body: { refreshToken },
    });
  }

  exchangeOAuth2Code(code: string): Promise<AuthSessionResult> {
    return apiRequest<AuthSessionResult>('/v1/auth/oauth2/exchange', {
      method: 'POST',
      body: { code },
    });
  }

  logout(refreshToken: string | null, accessToken: string): Promise<void> {
    return apiRequest<void>('/v1/auth/logout', {
      method: 'POST',
      accessToken,
      body: { refreshToken },
    });
  }

  getCurrentUser(accessToken: string): Promise<CurrentUser> {
    return apiRequest<CurrentUser>('/v1/auth/me', {
      method: 'GET',
      accessToken,
    });
  }

  getGoogleOAuthUrl(): string {
    return getApiUrl('/oauth2/authorization/google');
  }
}
