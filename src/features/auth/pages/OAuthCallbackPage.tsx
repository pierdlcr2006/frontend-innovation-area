import { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { OctagonLoader } from '../../../components/animations/OctagonLoader';
import * as authApi from '../api/authApi';
import { useAuthStore } from '../../../store/useAuthStore';

export function OAuthCallbackPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const code = searchParams.get('code');
  const setSession = useAuthStore((state) => state.setSession);

  useEffect(() => {
    let isActive = true;

    if (!code) {
      navigate('/login?error=oauth2_missing_code', { replace: true });
      return () => {
        isActive = false;
      };
    }

    authApi
      .exchangeOAuth2Code(code)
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

  return (
    <div className="min-h-screen bg-[var(--color-dark-panel-from)] font-[var(--font-display)] text-[var(--text-inverse)]">
      <OctagonLoader />
      <div className="relative z-[120] flex min-h-screen items-end justify-center p-8">
        <p className="text-center text-xs font-bold uppercase tracking-[0.3em] text-[var(--color-accent-400)]">
          Validando acceso institucional
        </p>
      </div>
    </div>
  );
}
