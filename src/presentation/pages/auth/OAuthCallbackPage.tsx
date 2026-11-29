import { useSearchParams } from 'react-router-dom';
import { ConcentricLoader } from '../../components/ui/ConcentricLoader';
import { useOAuthCallback } from '../../hooks/auth/useOAuthCallback';

export function OAuthCallbackPage() {
  const [searchParams] = useSearchParams();
  useOAuthCallback(searchParams.get('code'));

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-6 bg-[var(--color-brand-600)] font-[var(--font-display)]">
      <ConcentricLoader />
      <p className="text-center text-xs font-bold uppercase tracking-[0.3em] text-[var(--color-accent-400)]">
        Validando acceso institucional
      </p>
    </div>
  );
}
