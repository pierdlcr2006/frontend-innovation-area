/* src/features/profile/hooks/useUserProfile.ts */
import { useCallback, useEffect, useState } from 'react';
import { ApiClientError } from '@shared/errors';
import { useAuthStore } from '@infrastructure/store/useAuthStore';
import { container } from '@infrastructure/di/container';
import type { UserProfile } from '@domain';
import type { UpdateProfilePayload } from '@application/dtos';

type ProfileState = {
  profile: UserProfile | null;
  isLoading: boolean;
  isSaving: boolean;
  error: string | null;
  success: boolean;
};

function getErrorMessage(error: unknown): string {
  if (error instanceof ApiClientError) return error.message;
  if (error instanceof Error) return error.message;
  return 'No pudimos completar la operación.';
}

export function useUserProfile() {
  const accessToken = useAuthStore((state) => state.session?.accessToken ?? null);
  const sessionUser = useAuthStore((state) => state.session?.user ?? null);
  const updateUserStore = useAuthStore((state) => state.updateUser);

  const [state, setState] = useState<ProfileState>({
    profile: null,
    isLoading: true,
    isSaving: false,
    error: null,
    success: false,
  });

  const loadProfile = useCallback((signal?: AbortSignal) => {
    if (!accessToken) {
      setState((current) => ({ ...current, isLoading: false, error: 'Sesión no disponible.' }));
      return Promise.resolve();
    }

    setState((current) => ({ ...current, isLoading: true, error: null, success: false }));

    return container.profile.getProfile.execute()
      .then((profile) => setState((current) => ({ ...current, profile, isLoading: false })))
      .catch((error) => {
        if (signal?.aborted) return;
        setState((current) => ({ ...current, isLoading: false, error: getErrorMessage(error) }));
      });
  }, [accessToken]);

  useEffect(() => {
    const controller = new AbortController();
    void loadProfile(controller.signal);
    return () => controller.abort();
  }, [loadProfile]);

  const updateProfile = useCallback(async (payload: UpdateProfilePayload) => {
    if (!accessToken) {
      setState((current) => ({ ...current, error: 'Sesión no disponible.' }));
      return;
    }

    setState((current) => ({ ...current, isSaving: true, error: null, success: false }));
    try {
      const updatedProfile = await container.profile.updateProfile.execute(payload);
      setState((current) => ({ ...current, profile: updatedProfile, isSaving: false, success: true }));

      // Sincronizar cambios en el Auth Store local
      if (sessionUser) {
        updateUserStore({
          ...sessionUser,
          fullName: updatedProfile.fullName,
        });
      }
      return updatedProfile;
    } catch (error) {
      setState((current) => ({ ...current, isSaving: false, error: getErrorMessage(error) }));
      throw error;
    }
  }, [accessToken, sessionUser, updateUserStore]);

  const clearSuccess = useCallback(() => {
    setState((current) => ({ ...current, success: false }));
  }, []);

  const clearError = useCallback(() => {
    setState((current) => ({ ...current, error: null }));
  }, []);

  return {
    profile: state.profile,
    isLoading: state.isLoading,
    isSaving: state.isSaving,
    error: state.error,
    success: state.success,
    updateProfile,
    reload: loadProfile,
    clearSuccess,
    clearError,
  };
}
