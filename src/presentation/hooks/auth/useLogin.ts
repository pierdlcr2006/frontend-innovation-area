import { useCallback } from 'react';
import { useAuthStore } from '@infrastructure/store/useAuthStore';
import { container } from '@infrastructure/di/container';
import type { LoginCredentials } from '@application/dtos';
import type { AuthSessionResult, LoginOutcome } from '@application/ports/IAuthRepository';

/**
 * Hook de presentación: orquesta el login y el inicio del flujo OAuth de Google
 * a través de los casos de uso de aplicación, y persiste la sesión. La página
 * sólo gestiona su estado de UI (animaciones, errores de formulario).
 *
 * Si el backend exige segundo factor, `login` devuelve el challenge sin
 * persistir sesión; la página debe resolverlo con `verifyMfaChallenge`.
 */
export function useLogin() {
  const setSession = useAuthStore((state) => state.setSession);

  const login = useCallback(
    async (credentials: LoginCredentials): Promise<LoginOutcome> => {
      const outcome = await container.auth.authenticate.execute(credentials);
      // Sólo es challenge si mfaRequired es verdadero; un login normal puede
      // traer mfaRequired:false y aun así ser una sesión completa.
      if ('mfaRequired' in outcome && outcome.mfaRequired) {
        return outcome;
      }
      // Aquí es una sesión completa (mfaRequired ausente o false).
      setSession(outcome as AuthSessionResult);
      return outcome;
    },
    [setSession],
  );

  const verifyMfaChallenge = useCallback(
    async (challengeId: string, code: string) => {
      const session = await container.auth.mfaChallengeVerify.execute(challengeId, code);
      setSession(session);
      return session;
    },
    [setSession],
  );

  const startGoogleLogin = useCallback(() => {
    window.location.assign(container.auth.getGoogleOAuthUrl.execute());
  }, []);

  return { login, verifyMfaChallenge, startGoogleLogin };
}
