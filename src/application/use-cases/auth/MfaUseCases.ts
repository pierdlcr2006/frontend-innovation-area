import type { MfaStatus, MfaSetup, MfaActivation } from '@domain/entities/mfa';
import type { AuthSessionResult, IAuthRepository } from '@application/ports/IAuthRepository';

// Caso de uso: consultar el estado MFA del usuario autenticado.
export class GetMfaStatus {
  private readonly authRepository: IAuthRepository;
  constructor(authRepository: IAuthRepository) {
    this.authRepository = authRepository;
  }
  execute(): Promise<MfaStatus> {
    return this.authRepository.getMfaStatus();
  }
}

// Caso de uso: iniciar la configuración TOTP (secreto + URI otpauth).
export class SetupMfa {
  private readonly authRepository: IAuthRepository;
  constructor(authRepository: IAuthRepository) {
    this.authRepository = authRepository;
  }
  execute(): Promise<MfaSetup> {
    return this.authRepository.setupMfa();
  }
}

// Caso de uso: verificar el código de configuración y activar MFA.
export class VerifyMfaSetup {
  private readonly authRepository: IAuthRepository;
  constructor(authRepository: IAuthRepository) {
    this.authRepository = authRepository;
  }
  execute(code: string): Promise<MfaActivation> {
    return this.authRepository.verifyMfaSetup(code);
  }
}

// Caso de uso: regenerar los códigos de recuperación tras validar un TOTP.
export class RegenerateRecoveryCodes {
  private readonly authRepository: IAuthRepository;
  constructor(authRepository: IAuthRepository) {
    this.authRepository = authRepository;
  }
  execute(code: string): Promise<MfaActivation> {
    return this.authRepository.regenerateRecoveryCodes(code);
  }
}

// Caso de uso: desactivar MFA tras validar un TOTP vigente.
export class DisableMfa {
  private readonly authRepository: IAuthRepository;
  constructor(authRepository: IAuthRepository) {
    this.authRepository = authRepository;
  }
  execute(code: string): Promise<void> {
    return this.authRepository.disableMfa(code);
  }
}

// Caso de uso: resolver el challenge MFA del login y emitir la sesión.
export class VerifyMfaChallenge {
  private readonly authRepository: IAuthRepository;
  constructor(authRepository: IAuthRepository) {
    this.authRepository = authRepository;
  }
  execute(challengeId: string, code: string): Promise<AuthSessionResult> {
    return this.authRepository.verifyMfaChallenge(challengeId, code);
  }
}
