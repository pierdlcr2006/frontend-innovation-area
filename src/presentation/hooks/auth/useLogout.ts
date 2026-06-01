import { useCallback } from 'react';
import { useAuthStore } from '@infrastructure/store/useAuthStore';
import { container } from '@infrastructure/di/container';

/**
 * Hook de presentación: limpia la sesión local y notifica al backend vía el
 * caso de uso LogoutUser. La presentación (Topbar) sólo dispara `logout`.
 */
export function useLogout() {
  const session = useAuthStore((state) => state.session);
  const clearSession = useAuthStore((state) => state.clearSession);

  return useCallback(() => {
    const activeSession = session;
    clearSession();

    if (activeSession) {
      void container.auth.logout
        .execute(activeSession.refreshToken, activeSession.accessToken)
        .catch(() => undefined);
    }
  }, [session, clearSession]);
}
