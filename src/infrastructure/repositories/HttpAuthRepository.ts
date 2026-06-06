import { apiRequest, getApiUrl } from '@infrastructure/api/httpClient';
import { refreshSession } from '@infrastructure/api/sessionRefresh';
import { ApiClientError } from '@shared/errors';
import type { CurrentUser } from '@domain/entities/user';
import type { AuthSessionResult, IAuthRepository } from '@application/ports/IAuthRepository';
import type { LoginCredentials } from '@application/dtos';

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

  async refresh(refreshToken: string): Promise<AuthSessionResult> {
    // Delegado al coordinador single-flight para compartir una única petición de
    // refresco con el interceptor del httpClient (evita rotaciones en paralelo).
    const session = await refreshSession(refreshToken);
    if (!session) {
      throw new ApiClientError('No se pudo refrescar la sesión.', 401);
    }
    return session;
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
      skipAuthRefresh: true,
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
