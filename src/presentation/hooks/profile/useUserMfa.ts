import { useCallback, useEffect, useState } from 'react';
import { ApiClientError } from '@shared/errors';
import { translateApiError } from '@shared/errorMessages';
import { useAuthStore } from '@infrastructure/store/useAuthStore';
import { container } from '@infrastructure/di/container';
import type { MfaStatus, MfaSetup, MfaActivation } from '@domain';

type MfaState = {
  status: MfaStatus | null;
  isLoading: boolean;
  isSaving: boolean;
  error: string | null;
};

// Un código TOTP/recuperación inválido suele responder 400/401/422; evitamos el
// mensaje genérico de "sesión expirada" y damos contexto al usuario.
function getMfaError(error: unknown): string {
  if (error instanceof ApiClientError && [400, 401, 422].includes(error.status)) {
    return 'El código no es válido o expiró. Intenta nuevamente.';
  }
  return translateApiError(error, 'No pudimos completar la operación. Intenta de nuevo.');
}

/**
 * Hook de presentación: orquesta la gestión de MFA del usuario autenticado
 * (estado, activación, regeneración de códigos y desactivación) a través de los
 * casos de uso de aplicación. La UI sólo renderiza estado y dispara acciones.
 */
export function useUserMfa() {
  const accessToken = useAuthStore((state) => state.session?.accessToken ?? null);

  const [state, setState] = useState<MfaState>({
    status: null,
    isLoading: true,
    isSaving: false,
    error: null,
  });

  const loadStatus = useCallback((signal?: AbortSignal) => {
    if (!accessToken) {
      setState((current) => ({ ...current, isLoading: false, error: 'Sesión no disponible.' }));
      return Promise.resolve();
    }

    setState((current) => ({ ...current, isLoading: true, error: null }));

    return container.auth.mfaStatus.execute()
      .then((status) => setState((current) => ({ ...current, status, isLoading: false })))
      .catch((error) => {
        if (signal?.aborted) return;
        setState((current) => ({ ...current, isLoading: false, error: getMfaError(error) }));
      });
  }, [accessToken]);

  useEffect(() => {
    const controller = new AbortController();
    void loadStatus(controller.signal);
    return () => controller.abort();
  }, [loadStatus]);

  const setupMfa = useCallback(async (): Promise<MfaSetup> => {
    setState((current) => ({ ...current, error: null }));
    try {
      return await container.auth.mfaSetup.execute();
    } catch (error) {
      setState((current) => ({ ...current, error: getMfaError(error) }));
      throw error;
    }
  }, []);

  const verifyMfaSetup = useCallback(async (code: string): Promise<MfaActivation> => {
    setState((current) => ({ ...current, isSaving: true, error: null }));
    try {
      const activation = await container.auth.mfaVerifySetup.execute(code);
      await loadStatus();
      setState((current) => ({ ...current, isSaving: false }));
      return activation;
    } catch (error) {
      setState((current) => ({ ...current, isSaving: false, error: getMfaError(error) }));
      throw error;
    }
  }, [loadStatus]);

  const regenerateRecoveryCodes = useCallback(async (code: string): Promise<MfaActivation> => {
    setState((current) => ({ ...current, isSaving: true, error: null }));
    try {
      const activation = await container.auth.mfaRegenerateCodes.execute(code);
      setState((current) => ({ ...current, isSaving: false }));
      return activation;
    } catch (error) {
      setState((current) => ({ ...current, isSaving: false, error: getMfaError(error) }));
      throw error;
    }
  }, []);

  const disableMfa = useCallback(async (code: string): Promise<void> => {
    setState((current) => ({ ...current, isSaving: true, error: null }));
    try {
      await container.auth.mfaDisable.execute(code);
      await loadStatus();
      setState((current) => ({ ...current, isSaving: false }));
    } catch (error) {
      setState((current) => ({ ...current, isSaving: false, error: getMfaError(error) }));
      throw error;
    }
  }, [loadStatus]);

  const clearError = useCallback(() => {
    setState((current) => ({ ...current, error: null }));
  }, []);

  return {
    status: state.status,
    isLoading: state.isLoading,
    isSaving: state.isSaving,
    error: state.error,
    setupMfa,
    verifyMfaSetup,
    regenerateRecoveryCodes,
    disableMfa,
    reload: loadStatus,
    clearError,
  };
}
