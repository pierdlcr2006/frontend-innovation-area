import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { CurrentUser } from '@domain/entities/user';
import type { AuthSessionResult as AuthResponse } from '@application/ports/IAuthRepository';

type AuthSession = AuthResponse & {
  expiresAt: number;
};

type AuthStatus = 'anonymous' | 'authenticated';

interface AuthState {
  session: AuthSession | null;
  status: AuthStatus;
  setSession: (response: AuthResponse) => void;
  clearSession: () => void;
  updateUser: (user: CurrentUser) => void;
  getAuthorizationHeader: () => string | null;
  isAccessTokenExpired: () => boolean;
}

const TOKEN_EXPIRY_SAFETY_WINDOW_MS = 30_000;

function buildSession(response: AuthResponse): AuthSession {
  return {
    ...response,
    expiresAt: Date.now() + response.expiresIn * 1000,
  };
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      session: null,
      status: 'anonymous',
      setSession: (response) => set({ session: buildSession(response), status: 'authenticated' }),
      clearSession: () => set({ session: null, status: 'anonymous' }),
      updateUser: (user) => {
        const { session } = get();

        if (!session) {
          return;
        }

        set({ session: { ...session, user } });
      },
      getAuthorizationHeader: () => {
        const { session } = get();

        if (!session) {
          return null;
        }

        return `${session.tokenType} ${session.accessToken}`;
      },
      isAccessTokenExpired: () => {
        const { session } = get();

        if (!session) {
          return true;
        }

        return Date.now() >= session.expiresAt - TOKEN_EXPIRY_SAFETY_WINDOW_MS;
      },
    }),
    {
      name: 'cdi-auth-session',
      storage: createJSONStorage(() => sessionStorage),
      partialize: (state) => ({ session: state.session }),
      merge: (persistedState, currentState) => {
        const persisted = persistedState as Pick<AuthState, 'session'> | undefined;

        const session = persisted?.session ?? null;
        const hasRetiredRole = session?.user.roles.some((code) => code === 'SUPER_ADMIN' || code === 'INNOVATION_COORDINATOR');
        return {
          ...currentState,
          session: session && hasRetiredRole ? { ...session, expiresAt: 0 } : session,
          status: persisted?.session ? 'authenticated' : 'anonymous',
        };
      },
    }
  )
);
