import type { CurrentUser } from '../entities/user';
import type { LoginCredentials } from './inputs';

// Sesión autenticada devuelta por el backend de auth.
export type AuthSessionResult = {
  accessToken: string;
  refreshToken: string;
  tokenType: string;
  expiresIn: number;
  user: CurrentUser;
};

export interface IAuthRepository {
  login(credentials: LoginCredentials): Promise<AuthSessionResult>;
  refresh(refreshToken: string): Promise<AuthSessionResult>;
  exchangeOAuth2Code(code: string): Promise<AuthSessionResult>;
  logout(refreshToken: string | null, accessToken: string): Promise<void>;
  getCurrentUser(accessToken: string): Promise<CurrentUser>;
  getGoogleOAuthUrl(): string;
}
