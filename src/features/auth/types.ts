// Barrel legado de tipos auth → identidad y credenciales viven en dominio.
import type { CurrentUser } from '@domain/entities/user';
export type { CurrentUser } from '@domain/entities/user';
export type { LoginCredentials } from '@domain/repositories/inputs';

// AuthResponse: respuesta de sesión (wire). Migra a infrastructure en fase posterior.
export type AuthResponse = {
  accessToken: string;
  refreshToken: string;
  tokenType: string;
  expiresIn: number;
  user: CurrentUser;
};
