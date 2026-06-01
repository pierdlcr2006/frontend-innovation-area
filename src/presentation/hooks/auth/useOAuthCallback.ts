import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '@infrastructure/store/useAuthStore';
import { container } from '@infrastructure/di/container';

/**
 * Hook de presentación del callback OAuth2: intercambia el `code` por una sesión
 * vía el caso de uso ExchangeOAuthCode y resuelve la navegación.
 */
export function useOAuthCallback(code: string | null) {
  const navigate = useNavigate();
  const setSession = useAuthStore((state) => state.setSession);

  useEffect(() => {
    let isActive = true;

    if (!code) {
      navigate('/login?error=oauth2_missing_code', { replace: true });
      return () => {
        isActive = false;
      };
    }

    container.auth.exchangeOAuthCode
      .execute(code)
      .then((response) => {
        if (!isActive) return;
        setSession(response);
        navigate('/dashboard', { replace: true });
      })
      .catch(() => {
        if (!isActive) return;
        navigate('/login?error=oauth2_exchange_failed', { replace: true });
      });

    return () => {
      isActive = false;
    };
  }, [code, navigate, setSession]);
}
