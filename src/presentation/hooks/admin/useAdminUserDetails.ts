import { useCallback, useState } from 'react';
import { useAuthStore } from '@infrastructure/store/useAuthStore';
import { container } from '@infrastructure/di/container';
import type { UserDetail } from '@domain';

/**
 * Encapsula la consulta y caché del detalle de un usuario para el overlay de
 * AdminTable. El componente sólo dispara `viewDetail` / `closeDetail` y consume
 * el estado; ninguna llamada a la API vive ya en la presentación.
 */
export function useAdminUserDetails() {
  const accessToken = useAuthStore((state) => state.session?.accessToken ?? null);
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [userDetails, setUserDetails] = useState<Record<string, UserDetail>>({});
  const [loadingUserId, setLoadingUserId] = useState<string | null>(null);
  const [detailError, setDetailError] = useState<string | null>(null);

  const viewDetail = useCallback(
    async (user: { id: string }) => {
      setSelectedUserId(user.id);
      setDetailError(null);

      if (userDetails[user.id]) return;

      if (!accessToken) {
        setDetailError('Sesión no disponible para consultar el detalle del usuario.');
        return;
      }

      setLoadingUserId(user.id);
      try {
        const detailData = await container.users.getDetail.execute(user.id);
        setUserDetails((prev) => ({ ...prev, [user.id]: detailData }));
      } catch (error) {
        setDetailError(error instanceof Error ? error.message : 'No se pudo cargar el detalle del usuario.');
      } finally {
        setLoadingUserId(null);
      }
    },
    [accessToken, userDetails],
  );

  const closeDetail = useCallback(() => {
    setSelectedUserId(null);
    setDetailError(null);
  }, []);

  const details = selectedUserId ? userDetails[selectedUserId] ?? null : null;
  const isDetailLoading = selectedUserId ? loadingUserId === selectedUserId : false;

  return {
    selectedUserId,
    details,
    isDetailLoading,
    detailError,
    viewDetail,
    closeDetail,
  };
}
