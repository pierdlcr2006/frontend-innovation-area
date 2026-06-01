import { useCallback } from 'react';
import { useAuthStore } from '@infrastructure/store/useAuthStore';
import { container } from '@infrastructure/di/container';
import type { LoginCredentials } from '@application/dtos';

/**
 * Hook de presentación: orquesta el login y el inicio del flujo OAuth de Google
 * a través de los casos de uso de aplicación, y persiste la sesión. La página
 * sólo gestiona su estado de UI (animaciones, errores de formulario).
 */
export function useLogin() {
  const setSession = useAuthStore((state) => state.setSession);

  const login = useCallback(
    async (credentials: LoginCredentials) => {
      const response = await container.auth.authenticate.execute(credentials);
      setSession(response);
      return response;
    },
    [setSession],
  );

  const startGoogleLogin = useCallback(() => {
    window.location.assign(container.auth.getGoogleOAuthUrl.execute());
  }, []);

  return { login, startGoogleLogin };
}
