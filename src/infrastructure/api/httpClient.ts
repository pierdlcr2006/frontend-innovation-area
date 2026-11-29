import { ApiClientError } from '@shared/errors';
export { ApiClientError } from '@shared/errors';
import env from '@infrastructure/config/env';
import { useAuthStore } from '@infrastructure/store/useAuthStore';
import { refreshSession } from '@infrastructure/api/sessionRefresh';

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
  /** Desactiva el refresco automático de sesión (para /auth/login, /auth/refresh, etc.). */
  skipAuthRefresh?: boolean;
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

async function requestApi(path: string, options: ApiRequestOptions): Promise<Response> {
  const { body, accessToken, headers, skipAuthRefresh = false, ...requestOptions } = options;

  // Solo intervienen refrescos en peticiones autenticadas (con accessToken).
  const isAuthenticatedRequest = Boolean(accessToken) && !skipAuthRefresh;

  // (B) Pre-emptivo: si la sesión sigue activa pero el access token está por
  // expirar (ventana de seguridad), refrescar ANTES de enviar para evitar el 401.
  let token = accessToken;
  if (isAuthenticatedRequest) {
    const store = useAuthStore.getState();
    if (store.session && store.isAccessTokenExpired()) {
      await refreshSession();
      token = useAuthStore.getState().session?.accessToken ?? token;
    }
  }

  const isMultipart = body instanceof FormData;
  const sendRequest = (authToken?: string | null) =>
    fetch(`${API_BASE_URL}${path}`, {
      ...requestOptions,
      headers: {
        Accept: 'application/json',
        ...(body && !isMultipart ? { 'Content-Type': 'application/json' } : {}),
        ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
        ...headers,
      },
      body: isMultipart ? body : body ? JSON.stringify(body) : undefined,
    });

  let response = await sendRequest(token);

  // (A) Reactivo: 401 con sesión activa → intentar refrescar (single-flight) y
  // reintentar la petición original UNA vez con el nuevo token. Solo si el
  // refresco falla se cierra la sesión.
  if (response.status === 401 && isAuthenticatedRequest && useAuthStore.getState().session) {
    const refreshed = await refreshSession();
    if (refreshed?.accessToken) {
      response = await sendRequest(refreshed.accessToken);
    } else {
      useAuthStore.getState().clearSession();
    }
  }

  if (!response.ok) {
    const errorPayload = await parseJson<ApiErrorEnvelope>(response);

    // 401 persistente tras el intento de refresco: limpiar la sesión. El
    // AuthGuard detecta la ausencia de sesión y redirige a /login.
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

  return response;
}

export async function apiRequest<T>(path: string, options: ApiRequestOptions = {}): Promise<T> {
  const response = await requestApi(path, options);
  if (response.status === 204) {
    return undefined as T;
  }

  const successPayload = await parseJson<ApiEnvelope<T>>(response);
  return successPayload?.data as T;
}

export async function apiBlobRequest(path: string, options: ApiRequestOptions): Promise<Blob> {
  const response = await requestApi(path, options);
  return response.blob();
}

export async function apiDownloadRequest(path: string, options: ApiRequestOptions, fallback: string): Promise<File> {
  const response = await requestApi(path, options);
  const disposition = response.headers.get('Content-Disposition');
  const encoded = disposition?.match(/filename\*=UTF-8''([^;]+)/i)?.[1];
  const name = encoded ? decodeURIComponent(encoded) : fallback;
  const blob = await response.blob();
  return new File([blob], name.replace(/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}-/i, ''), { type: blob.type });
}

export function getApiUrl(path: string): string {
  return `${API_BASE_URL}${path}`;
}
