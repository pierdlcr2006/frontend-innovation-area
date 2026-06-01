import { useSearchParams } from 'react-router-dom';
import { OctagonLoader } from '../../components/animations/OctagonLoader';
import { useOAuthCallback } from '../../hooks/auth/useOAuthCallback';

export function OAuthCallbackPage() {
  const [searchParams] = useSearchParams();
  useOAuthCallback(searchParams.get('code'));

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
