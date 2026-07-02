import { apiRequest, getApiUrl } from '@infrastructure/api/httpClient';
import { refreshSession } from '@infrastructure/api/sessionRefresh';
import { getAccessToken } from './session';
import { ApiClientError } from '@shared/errors';
import type { CurrentUser } from '@domain/entities/user';
import type { MfaStatus, MfaSetup, MfaActivation } from '@domain/entities/mfa';
import type {
  AuthSessionResult,
  LoginOutcome,
  IAuthRepository,
} from '@application/ports/IAuthRepository';
import type { LoginCredentials, ForgotPasswordInput, ResetPasswordInput } from '@application/dtos';

// Forma cruda del login: puede traer la sesión completa o, si el backend exige
// segundo factor, las marcas del challenge MFA.
type LoginWireResult = Partial<AuthSessionResult> & {
  mfaRequired?: boolean;
  mfaChallengeId?: string;
};

/**
 * Implementación HTTP del contrato IAuthRepository.
 * Es la única que conoce los endpoints y el cliente HTTP; la capa de
 * aplicación sólo depende de la interfaz de dominio.
 */
export class HttpAuthRepository implements IAuthRepository {
  async login(credentials: LoginCredentials): Promise<LoginOutcome> {
    const result = await apiRequest<LoginWireResult>('/v1/auth/login', {
      method: 'POST',
      body: credentials,
    });

    // Mapeo wire→dominio: distingue el challenge MFA de la sesión completa.
    if (result.mfaRequired && result.mfaChallengeId) {
      return { mfaRequired: true, mfaChallengeId: result.mfaChallengeId };
    }

    return result as AuthSessionResult;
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

  // ── Recuperación de contraseña ──
  // Endpoints públicos previos a la sesión: sin access token y sin refresco.

  forgotPassword(input: ForgotPasswordInput): Promise<void> {
    return apiRequest<void>('/v1/auth/password/forgot', {
      method: 'POST',
      skipAuthRefresh: true,
      body: input,
    });
  }

  resetPassword(input: ResetPasswordInput): Promise<void> {
    return apiRequest<void>('/v1/auth/password/reset', {
      method: 'POST',
      skipAuthRefresh: true,
      body: input,
    });
  }

  // ── MFA ──

  getMfaStatus(): Promise<MfaStatus> {
    return apiRequest<MfaStatus>('/v1/auth/mfa/status', {
      method: 'GET',
      accessToken: getAccessToken(),
    });
  }

  setupMfa(): Promise<MfaSetup> {
    return apiRequest<MfaSetup>('/v1/auth/mfa/setup', {
      method: 'POST',
      accessToken: getAccessToken(),
    });
  }

  verifyMfaSetup(code: string): Promise<MfaActivation> {
    return apiRequest<MfaActivation>('/v1/auth/mfa/setup/verify', {
      method: 'POST',
      accessToken: getAccessToken(),
      body: { code },
    });
  }

  regenerateRecoveryCodes(code: string): Promise<MfaActivation> {
    return apiRequest<MfaActivation>('/v1/auth/mfa/recovery-codes/regenerate', {
      method: 'POST',
      accessToken: getAccessToken(),
      body: { code },
    });
  }

  disableMfa(code: string): Promise<void> {
    return apiRequest<void>('/v1/auth/mfa/disable', {
      method: 'POST',
      accessToken: getAccessToken(),
      body: { code },
    });
  }

  // Verificación del challenge: ocurre antes de tener sesión, sin access token.
  verifyMfaChallenge(challengeId: string, code: string): Promise<AuthSessionResult> {
    return apiRequest<AuthSessionResult>('/v1/auth/mfa/challenge/verify', {
      method: 'POST',
      skipAuthRefresh: true,
      body: { challengeId, code },
    });
  }
}
