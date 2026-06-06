import { useCallback, useEffect } from 'react';
import { container } from '@infrastructure/di/container';
import { useAuthStore } from '@infrastructure/store/useAuthStore';

// Margen antes de la expiración para refrescar de forma proactiva (60s).
const REFRESH_LEAD_MS = 60_000;

/**
 * Expone `refreshNow`: refresca la sesión (vía caso de uso del container) y
 * actualiza el store. Si falla, cierra la sesión. Comparte el single-flight del
 * coordinador de infraestructura, así que es seguro llamarlo desde varios sitios.
 */
export function useSessionRefresh() {
  const setSession = useAuthStore((state) => state.setSession);
  const clearSession = useAuthStore((state) => state.clearSession);

  const refreshNow = useCallback(async (): Promise<boolean> => {
    const session = useAuthStore.getState().session;
    if (!session?.refreshToken) {
      return false;
    }
    try {
      const result = await container.auth.refresh.execute(session.refreshToken);
      setSession(result);
      return true;
    } catch {
      clearSession();
      return false;
    }
  }, [setSession, clearSession]);

  return { refreshNow };
}

/**
 * (D) Mantiene la sesión viva mientras la app está abierta: programa un refresco
 * ~60s antes de que expire el access token y reintenta al recuperar foco / volver
 * online si el token ya está por expirar. Al refrescar, el store cambia y el
 * efecto reprograma el siguiente refresco automáticamente.
 */
export function useSessionKeepAlive(refreshNow: () => Promise<boolean>) {
  const session = useAuthStore((state) => state.session);
  const expiresAt = session?.expiresAt ?? null;

  useEffect(() => {
    if (!expiresAt) return undefined;
    const delay = Math.max(expiresAt - Date.now() - REFRESH_LEAD_MS, 1_000);
    const timer = window.setTimeout(() => { void refreshNow(); }, delay);
    return () => window.clearTimeout(timer);
  }, [expiresAt, refreshNow]);

  useEffect(() => {
    if (!expiresAt) return undefined;
    const onRegainFocus = () => {
      if (document.visibilityState === 'hidden') return;
      const store = useAuthStore.getState();
      if (store.session && store.isAccessTokenExpired()) {
        void refreshNow();
      }
    };
    window.addEventListener('visibilitychange', onRegainFocus);
    window.addEventListener('focus', onRegainFocus);
    window.addEventListener('online', onRegainFocus);
    return () => {
      window.removeEventListener('visibilitychange', onRegainFocus);
      window.removeEventListener('focus', onRegainFocus);
      window.removeEventListener('online', onRegainFocus);
    };
  }, [expiresAt, refreshNow]);
}
