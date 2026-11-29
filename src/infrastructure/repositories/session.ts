import { useAuthStore } from '@infrastructure/store/useAuthStore';

/**
 * Lee el access token de la sesión activa. Detalle de infraestructura: los
 * repositorios concretos lo usan para autenticar las peticiones sin que el
 * token forme parte del contrato de dominio.
 */
export function getAccessToken(): string | null {
  return useAuthStore.getState().session?.accessToken ?? null;
}
