import { ApiClientError } from '@shared/errors';
export { ApiClientError } from '@shared/errors';
import env from '@infrastructure/config/env';
import { useAuthStore } from '@infrastructure/store/useAuthStore';

type ApiEnvelope<T> = {
  success: boolean;
  data: T;
};

type ApiErrorEnvelope = {
  status?: number;
  code?: string;
  message?: string;
  path?: string;
};

type ApiRequestOptions = Omit<RequestInit, 'body'> & {
  body?: unknown;
  accessToken?: string | null;
};


const API_BASE_URL = env.API_URL.replace(/\/$/, '');

async function parseJson<T>(response: Response): Promise<T | null> {
  const text = await response.text();

  if (!text) {
    return null;
  }

  try {
    return JSON.parse(text) as T;
  } catch {
    return null;
  }
}

export async function apiRequest<T>(path: string, options: ApiRequestOptions = {}): Promise<T> {
  const { body, accessToken, headers, ...requestOptions } = options;
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...requestOptions,
    headers: {
      Accept: 'application/json',
      ...(body ? { 'Content-Type': 'application/json' } : {}),
      ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
      ...headers,
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  const payload = await parseJson<ApiEnvelope<T> | ApiErrorEnvelope>(response);

  if (!response.ok) {
    const errorPayload = payload as ApiErrorEnvelope | null;

    // Token expirado / no autorizado: limpiar la sesión. El AuthGuard detecta la
    // ausencia de sesión y redirige a /login (sin mostrar datos de relleno).
    if (response.status === 401 && useAuthStore.getState().session) {
      useAuthStore.getState().clearSession();
    }

    throw new ApiClientError(
      errorPayload?.message ?? 'No pudimos completar la solicitud.',
      response.status,
      errorPayload?.code,
      errorPayload?.path
    );
  }

  if (response.status === 204) {
    return undefined as T;
  }

  const successPayload = payload as ApiEnvelope<T> | null;
  return successPayload?.data as T;
}

export function getApiUrl(path: string): string {
  return `${API_BASE_URL}${path}`;
}
