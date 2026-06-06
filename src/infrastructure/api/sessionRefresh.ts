import env from '@infrastructure/config/env';
import { useAuthStore } from '@infrastructure/store/useAuthStore';
import type { AuthSessionResult } from '@application/ports/IAuthRepository';

/**
 * Coordinador de refresco de sesión (single-flight).
 *
 * Único lugar que ejecuta `POST /v1/auth/refresh`. Garantiza que, aunque varias
 * partes lo pidan a la vez (interceptor del httpClient, AuthGuard, temporizador),
 * solo haya UNA petición de refresco en vuelo; las demás esperan su resultado.
 * Esto es crítico porque el refresh token rota: dos refrescos paralelos usarían
 * el mismo token rotado y el segundo fallaría, cerrando la sesión.
 *
 * Usa `fetch` crudo a propósito (no `apiRequest`) para no entrar en recursión
 * con el refresco pre-emptivo/reactivo del propio `httpClient`.
 */

const API_BASE_URL = env.API_URL.replace(/\/$/, '');

let inFlight: Promise<AuthSessionResult | null> | null = null;

async function doRefresh(refreshToken: string): Promise<AuthSessionResult | null> {
  try {
    const response = await fetch(`${API_BASE_URL}/v1/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ refreshToken }),
    });

    if (!response.ok) {
      return null;
    }

    const text = await response.text();
    const payload = text ? (JSON.parse(text) as { data?: AuthSessionResult }) : null;
    const data = payload?.data ?? null;

    if (!data?.accessToken || !data?.refreshToken) {
      return null;
    }

    // Persiste la nueva sesión (access + refresh rotados + expiresAt recalculado)
    // en un solo lugar, para que todos los consumidores queden consistentes.
    useAuthStore.getState().setSession(data);
    return data;
  } catch {
    // Error de red: no se cierra la sesión aquí (puede ser transitorio); el
    // consumidor decide. Devolver null indica "no se pudo refrescar ahora".
    return null;
  }
}

/**
 * Refresca la sesión usando el refresh token de la sesión activa (o el provisto).
 * Devuelve la nueva sesión o `null` si no fue posible. Comparte una sola petición
 * en vuelo entre todas las llamadas concurrentes.
 */
export function refreshSession(refreshToken?: string): Promise<AuthSessionResult | null> {
  if (inFlight) {
    return inFlight;
  }

  const token = refreshToken ?? useAuthStore.getState().session?.refreshToken ?? null;
  if (!token) {
    return Promise.resolve(null);
  }

  inFlight = doRefresh(token).finally(() => {
    inFlight = null;
  });
  return inFlight;
}
