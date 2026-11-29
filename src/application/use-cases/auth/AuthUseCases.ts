import type { CurrentUser } from '@domain/entities/user';
import type { AuthSessionResult, LoginOutcome, IAuthRepository } from '@application/ports/IAuthRepository';
import type { LoginCredentials, ForgotPasswordInput, ResetPasswordInput } from '@application/dtos';

// Caso de uso: autenticar con credenciales. Puede devolver una sesión o, si el
// backend exige segundo factor, un challenge MFA pendiente de verificación.
export class AuthenticateUser {
  private readonly authRepository: IAuthRepository;
  constructor(authRepository: IAuthRepository) {
    this.authRepository = authRepository;
  }
  execute(credentials: LoginCredentials): Promise<LoginOutcome> {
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

// Caso de uso: solicitar el correo de recuperación. La respuesta del backend es
// genérica para no revelar si el correo existe (anti-enumeración).
export class RequestPasswordReset {
  private readonly authRepository: IAuthRepository;
  constructor(authRepository: IAuthRepository) {
    this.authRepository = authRepository;
  }
  execute(input: ForgotPasswordInput): Promise<void> {
    return this.authRepository.forgotPassword(input);
  }
}

// Caso de uso: restablecer la contraseña con el token recibido por correo.
export class ResetPassword {
  private readonly authRepository: IAuthRepository;
  constructor(authRepository: IAuthRepository) {
    this.authRepository = authRepository;
  }
  execute(input: ResetPasswordInput): Promise<void> {
    return this.authRepository.resetPassword(input);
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
