import type { CurrentUser } from '@domain/entities/user';
import type { AuthSessionResult, IAuthRepository } from '@application/ports/IAuthRepository';
import type { LoginCredentials } from '@application/dtos';

// Caso de uso: autenticar con credenciales.
export class AuthenticateUser {
  private readonly authRepository: IAuthRepository;
  constructor(authRepository: IAuthRepository) {
    this.authRepository = authRepository;
  }
  execute(credentials: LoginCredentials): Promise<AuthSessionResult> {
    return this.authRepository.login(credentials);
  }
}

// Caso de uso: refrescar la sesión (rotar refresh token y emitir nuevo access).
export class RefreshSession {
  private readonly authRepository: IAuthRepository;
  constructor(authRepository: IAuthRepository) {
    this.authRepository = authRepository;
  }
  execute(refreshToken: string): Promise<AuthSessionResult> {
    return this.authRepository.refresh(refreshToken);
  }
}

// Caso de uso: intercambiar el código OAuth2 por una sesión.
export class ExchangeOAuthCode {
  private readonly authRepository: IAuthRepository;
  constructor(authRepository: IAuthRepository) {
    this.authRepository = authRepository;
  }
  execute(code: string): Promise<AuthSessionResult> {
    return this.authRepository.exchangeOAuth2Code(code);
  }
}

// Caso de uso: cerrar sesión en el backend.
export class LogoutUser {
  private readonly authRepository: IAuthRepository;
  constructor(authRepository: IAuthRepository) {
    this.authRepository = authRepository;
  }
  execute(refreshToken: string | null, accessToken: string): Promise<void> {
    return this.authRepository.logout(refreshToken, accessToken);
  }
}

// Caso de uso: obtener el usuario autenticado actual.
export class GetCurrentUser {
  private readonly authRepository: IAuthRepository;
  constructor(authRepository: IAuthRepository) {
    this.authRepository = authRepository;
  }
  execute(accessToken: string): Promise<CurrentUser> {
    return this.authRepository.getCurrentUser(accessToken);
  }
}

// Caso de uso (sin I/O): URL de inicio de sesión con Google.
export class GetGoogleOAuthUrl {
  private readonly authRepository: IAuthRepository;
  constructor(authRepository: IAuthRepository) {
    this.authRepository = authRepository;
  }
  execute(): string {
    return this.authRepository.getGoogleOAuthUrl();
  }
}
