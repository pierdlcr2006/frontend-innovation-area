import { useEffect, useState } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuthStore } from '@infrastructure/store/useAuthStore';
import { useSessionRefresh, useSessionKeepAlive } from '../../hooks/auth/useSessionRefresh';
import { Loading } from '../ui/Spinner';

type RefreshStatus = 'idle' | 'refreshing' | 'failed';

export function AuthGuard() {
  const location = useLocation();
  const session = useAuthStore((state) => state.session);
  const isAccessTokenExpired = useAuthStore((state) => state.isAccessTokenExpired);
  const { refreshNow } = useSessionRefresh();
  const [status, setStatus] = useState<RefreshStatus>('idle');

  // (D) Mantener la sesión viva mientras la app esté abierta.
  useSessionKeepAlive(refreshNow);

  // ¿Hay sesión pero el access token ya expiró (dentro de la ventana de seguridad)?
  const needsRefresh = Boolean(session) && isAccessTokenExpired();

  // (C) En vez de expulsar al usuario, intentar refrescar la sesión primero.
  useEffect(() => {
    if (!needsRefresh) return undefined;
    let active = true;
    setStatus('refreshing');
    void refreshNow().then((ok) => {
      if (active) setStatus(ok ? 'idle' : 'failed');
    });
    return () => { active = false; };
  }, [needsRefresh, refreshNow]);

  // Sin sesión o refresco fallido → al login (conservando el destino).
  if (!session || status === 'failed') {
    return <Navigate to="/login" replace state={{ from: `${location.pathname}${location.search}` }} />;
  }

  // Token expirado y refresco en curso: esperar sin expulsar.
  if (needsRefresh || status === 'refreshing') {
    return <Loading fullscreen message="Restaurando sesión..." />;
  }

  return <Outlet />;
}
