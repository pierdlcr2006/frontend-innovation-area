import { useEffect, useState } from 'react';
import { container } from '@infrastructure/di/container';
import type { PublicUserProfile } from '@domain';

// Perfil público de un integrante (SCRUM-102): solo datos no sensibles.
export function usePublicProfile(userId: string | null) {
  const [profile, setProfile] = useState<PublicUserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setProfile(null);
    setError(null);
    if (!userId) return undefined;
    const controller = new AbortController();
    setIsLoading(true);
    container.users.publicProfile.execute(userId, controller.signal)
      .then((data) => { if (!controller.signal.aborted) setProfile(data); })
      .catch(() => { if (!controller.signal.aborted) setError('No se pudo cargar el perfil.'); })
      .finally(() => { if (!controller.signal.aborted) setIsLoading(false); });
    return () => controller.abort();
  }, [userId]);

  return { profile, isLoading, error };
}
