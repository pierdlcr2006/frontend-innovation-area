import { useCallback, useEffect, useState } from 'react';
import type { ApplicantAccessRequest } from '@domain';
import { container } from '@infrastructure/di/container';
import { useAuthStore } from '@infrastructure/store/useAuthStore';
import { translateApiError } from '@shared/errorMessages';

export function useApplicantAccess() {
  const [request, setRequest] = useState<ApplicantAccessRequest | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState<string>();
  const userId = useAuthStore((state) => state.session?.user.id);

  const check = useCallback(async (signal?: AbortSignal) => {
    try {
      const result = await container.applicantAccess.getMine.execute(signal);
      if (signal?.aborted) return;
      const session = useAuthStore.getState().session;
      if (result?.approvedAt && session?.user.id === userId && session) {
        const user = await container.auth.getCurrentUser.execute(session.accessToken);
        if (!signal?.aborted && useAuthStore.getState().session?.user.id === userId) {
          useAuthStore.getState().updateUser(user);
        }
      }
      if (!signal?.aborted) {
        setRequest(result);
        setError(undefined);
      }
    } catch (cause) {
      if (!signal?.aborted) setError(translateApiError(cause, 'No se pudo consultar tu solicitud.'));
    } finally {
      if (!signal?.aborted) setIsLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    const controller = new AbortController();
    void check(controller.signal);
    return () => controller.abort();
  }, [check]);

  const pending = Boolean(request && !request.approvedAt && !request.rejectedAt);
  useEffect(() => {
    if (!pending) return;
    const controller = new AbortController();
    const refresh = () => {
      if (document.visibilityState === 'visible') void check(controller.signal);
    };
    const timer = window.setInterval(refresh, 15_000);
    window.addEventListener('focus', refresh);
    return () => {
      controller.abort();
      window.clearInterval(timer);
      window.removeEventListener('focus', refresh);
    };
  }, [check, pending]);

  async function send() {
    if (isSending || (request && !request.rejectedAt)) return;
    setIsSending(true);
    setError(undefined);
    try {
      setRequest(await container.applicantAccess.request.execute());
    } catch (cause) {
      setError(translateApiError(cause, 'No se pudo enviar la solicitud.'));
    } finally {
      setIsSending(false);
    }
  }

  return { request, isLoading, isSending, error, send, check };
}
