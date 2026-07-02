import { useCallback } from 'react';
import { container } from '@infrastructure/di/container';

/**
 * Hook de presentación: orquesta el flujo de recuperación de contraseña a través
 * de los casos de uso de aplicación. No persiste sesión: el restablecimiento
 * revoca las sesiones activas, por lo que el usuario debe volver a iniciar sesión.
 *
 * - `requestReset`: solicita el correo con el enlace. La respuesta del backend es
 *   genérica (anti-enumeración), así que la UI muestra siempre la misma confirmación.
 * - `resetPassword`: valida el token del correo y actualiza la contraseña.
 */
export function usePasswordRecovery() {
  const requestReset = useCallback(
    (email: string): Promise<void> => container.auth.passwordForgot.execute({ email }),
    [],
  );

  const resetPassword = useCallback(
    (token: string, newPassword: string): Promise<void> =>
      container.auth.passwordReset.execute({ token, newPassword }),
    [],
  );

  return { requestReset, resetPassword };
}
