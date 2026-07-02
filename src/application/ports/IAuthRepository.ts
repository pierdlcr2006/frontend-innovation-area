import type { CurrentUser } from '@domain/entities/user';
import type { MfaStatus, MfaSetup, MfaActivation } from '@domain/entities/mfa';
import type { LoginCredentials, ForgotPasswordInput, ResetPasswordInput } from '@application/dtos';

// Sesión autenticada devuelta por el backend de auth.
export type AuthSessionResult = {
  accessToken: string;
  refreshToken: string;
  tokenType: string;
  expiresIn: number;
  user: CurrentUser;
};

// El backend exige un segundo factor: el login no emite sesión todavía, sino un
// challenge que se resuelve con un código TOTP o de recuperación.
export type MfaChallengeResult = {
  mfaRequired: true;
  mfaChallengeId: string;
};

// Resultado del login: o bien una sesión completa, o bien un challenge MFA.
export type LoginOutcome = AuthSessionResult | MfaChallengeResult;

export interface IAuthRepository {
  login(credentials: LoginCredentials): Promise<LoginOutcome>;
  refresh(refreshToken: string): Promise<AuthSessionResult>;
  exchangeOAuth2Code(code: string): Promise<AuthSessionResult>;
  logout(refreshToken: string | null, accessToken: string): Promise<void>;
  getCurrentUser(accessToken: string): Promise<CurrentUser>;
  getGoogleOAuthUrl(): string;

  // ── Recuperación de contraseña (público, sin sesión) ──
  forgotPassword(input: ForgotPasswordInput): Promise<void>;
  resetPassword(input: ResetPasswordInput): Promise<void>;

  // ── MFA ──
  getMfaStatus(): Promise<MfaStatus>;
  setupMfa(): Promise<MfaSetup>;
  verifyMfaSetup(code: string): Promise<MfaActivation>;
  regenerateRecoveryCodes(code: string): Promise<MfaActivation>;
  disableMfa(code: string): Promise<void>;
  verifyMfaChallenge(challengeId: string, code: string): Promise<AuthSessionResult>;
}
