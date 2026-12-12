import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { APP_CONSTANTS } from '@/config/constants';
import { setAuthCookie, clearAuthCookie, clearRefreshTokenCookie } from '@/lib/auth-cookie';
import { AuthTokens, User } from '@/types';

interface AuthState {
  user: User | null;
  tokens: AuthTokens | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  setUser: (user: User | null) => void;
  setTokens: (tokens: AuthTokens | null) => void;
  setLoading: (isLoading: boolean) => void;
  login: (user: User, tokens: AuthTokens) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      tokens: null,
      isAuthenticated: false,
      isLoading: true,
      setUser: (user) => set({ user, isAuthenticated: !!user, isLoading: false }),
      setTokens: (tokens) => {
        if (tokens) {
          localStorage.setItem(APP_CONSTANTS.TOKEN_STORAGE_KEY, tokens.accessToken);
          if (tokens.refreshToken) {
            localStorage.setItem(APP_CONSTANTS.REFRESH_TOKEN_STORAGE_KEY, tokens.refreshToken);
          }
          setAuthCookie(tokens.accessToken, tokens.expiresIn);
        } else {
          localStorage.removeItem(APP_CONSTANTS.TOKEN_STORAGE_KEY);
          localStorage.removeItem(APP_CONSTANTS.REFRESH_TOKEN_STORAGE_KEY);
          clearAuthCookie();
          clearRefreshTokenCookie();
        }
        set({ tokens, isAuthenticated: tokens ? !!get().user : false, isLoading: false });
      },
      setLoading: (isLoading) => set({ isLoading }),
      login: (user, tokens) => {
        localStorage.setItem(APP_CONSTANTS.TOKEN_STORAGE_KEY, tokens.accessToken);
        if (tokens.refreshToken) {
          localStorage.setItem(APP_CONSTANTS.REFRESH_TOKEN_STORAGE_KEY, tokens.refreshToken);
        }
        setAuthCookie(tokens.accessToken, tokens.expiresIn);
        set({ user, tokens, isAuthenticated: true, isLoading: false });
      },
      logout: () => {
        localStorage.removeItem(APP_CONSTANTS.TOKEN_STORAGE_KEY);
        localStorage.removeItem(APP_CONSTANTS.REFRESH_TOKEN_STORAGE_KEY);
        clearAuthCookie();
        clearRefreshTokenCookie();
        set({ user: null, tokens: null, isAuthenticated: false, isLoading: false });
      },
    }),
    {
      name: APP_CONSTANTS.AUTH_STORAGE_KEY,
      partialize: (state) => ({ user: state.user, isAuthenticated: state.isAuthenticated, tokens: state.tokens }),
      onRehydrateStorage: () => (state, error) => {
        (state ?? useAuthStore.getState()).setLoading(false);
        void error;
      },
    }
  )
);
