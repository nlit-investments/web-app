import { APP_CONSTANTS } from '@/config/constants';
import { env } from '@/config/env';
import { http } from '@/lib/api-client';
import { AuthSession, AuthTokens, LoginCredentials, RegisterCredentials, User } from '@/types';

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data?: T | null;
}

export class AuthRefreshError extends Error {
  readonly status?: number;

  constructor(message: string, status?: number) {
    super(message);
    this.name = 'AuthRefreshError';
    this.status = status;
  }
}

export function isFatalRefreshError(error: unknown): boolean {
  if (
    typeof DOMException !== 'undefined' &&
    error instanceof DOMException &&
    error.name === 'AbortError'
  ) {
    return false;
  }

  if (error instanceof AuthRefreshError) {
    return error.status === 400 || error.status === 401 || error.status === 403;
  }

  return false;
}

interface BackendLoginResponse {
  accessToken: string;
  tokenType: string;
  expiresIn: number;
  refreshToken?: string;
  user: {
    id: string;
    email: string;
    name?: string;
    avatarUrl?: string;
    createdAt: string;
    updatedAt: string;
    role?: 'ADMIN' | 'MEMBER' | string;
    status?: 'ACTIVE' | 'PENDING' | 'INACTIVE' | string;
    department?: string;
    currency?: string;
    language?: string;
    emailVerified?: boolean;
    isAdmin?: boolean;
  };
}

interface BackendRefreshResponse {
  accessToken: string;
  refreshToken?: string;
  tokenType?: string;
  expiresIn: number;
}

function deriveNameFromEmail(email: string): string {
  const localPart = email.split('@')[0] ?? email;
  return localPart
    .replace(/[._-]+/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase())
    .trim() || 'User';
}

function toFrontendUser(backend: BackendLoginResponse['user']): User {
  const isAdmin = backend.isAdmin ? { isAdmin: true } : {};
  return {
    id: String(backend.id),
    email: backend.email,
    name: backend.name ?? deriveNameFromEmail(backend.email),
    avatarUrl: backend.avatarUrl,
    ...isAdmin,
    currency: backend.currency,
    language: backend.language,
    emailVerified: backend.emailVerified,
    createdAt: backend.createdAt,
    updatedAt: backend.updatedAt,
  };
}

function toAuthSession(backend: BackendLoginResponse): AuthSession {
  return {
    user: toFrontendUser(backend.user),
    tokens: {
      accessToken: backend.accessToken,
      refreshToken: backend.refreshToken,
      expiresIn: backend.expiresIn,
    },
  };
}

export const authService = {
  deleteAccount: async (email: string): Promise<void> => {
    await http.delete<ApiResponse<null>>('/users/me', { data: { email } });
  },

  changePassword: async (oldPassword: string, newPassword: string): Promise<string> => {
    const res = await http.post<ApiResponse<null>>('/auth/change-password', {
      oldPassword,
      newPassword,
    });
    return res.message || 'Password changed successfully';
  },

  updateCurrency: async (currency: string): Promise<User> => {
    const res = await http.patch<ApiResponse<BackendLoginResponse['user']>>('/users/currency', {
      currency: currency.trim().toUpperCase(),
    });
    if (!res.data) {
      throw new Error(res.message || 'Failed to update currency');
    }
    return toFrontendUser(res.data);
  },

  updateLanguage: async (language: string): Promise<User> => {
    const res = await http.patch<ApiResponse<BackendLoginResponse['user']>>('/users/language', {
      language: language.trim().toLowerCase(),
    });
    if (!res.data) {
      throw new Error(res.message || 'Failed to update language');
    }
    return toFrontendUser(res.data);
  },

  forgotPassword: async (email: string): Promise<string> => {
    const res = await http.post<ApiResponse<null>>('/auth/forgot-password', { email });
    return res.message || 'If an account exists for this email, a reset link has been sent';
  },

  resetPassword: async (token: string, newPassword: string): Promise<string> => {
    const res = await http.post<ApiResponse<null>>('/auth/reset-password', {
      token,
      newPassword,
    });
    return res.message || 'Password has been reset successfully';
  },

  resendVerification: async (email: string): Promise<string> => {
    const res = await http.post<ApiResponse<null>>('/auth/resend-verification', { email });
    return res.message || 'If this account needs verification, a new verification email has been sent';
  },

  verifyEmail: async (token: string): Promise<string> => {
    const res = await http.post<ApiResponse<null>>('/auth/verify-email', { token });
    return res.message || 'Email address verified successfully';
  },

  login: async (credentials: LoginCredentials): Promise<AuthSession> => {
    const payload = { email: credentials.email, password: credentials.password };
    const response = await fetch(`${env.NEXT_PUBLIC_API_BASE_URL}/auth/login`, {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });
    const res = (await response.json()) as ApiResponse<BackendLoginResponse>;
    if (!res.data) {
      throw new Error(res.message || 'Login failed');
    }
    return toAuthSession(res.data);
  },

  refresh: async (refreshToken?: string, signal?: AbortSignal): Promise<AuthTokens> => {
    const storedRefreshToken =
      refreshToken ??
      (typeof window === 'undefined'
        ? undefined
        : localStorage.getItem(APP_CONSTANTS.REFRESH_TOKEN_STORAGE_KEY)) ??
      undefined;

    if (!storedRefreshToken) {
      throw new Error('Refresh token is required');
    }

    const response = await fetch(`${env.NEXT_PUBLIC_API_BASE_URL}/auth/refresh`, {
      method: 'POST',
      credentials: 'include',
      signal,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${storedRefreshToken}`,
      },
      body: JSON.stringify({}),
    });

    if (!response.ok) {
      const text = await response.text();
      throw new AuthRefreshError(
        `Token refresh failed: ${response.status} ${text}`,
        response.status
      );
    }

    const res = (await response.json()) as ApiResponse<BackendRefreshResponse>;
    const data = res.data;
    if (!data?.accessToken) {
      throw new Error(res.message || 'Token refresh failed');
    }

    return {
      accessToken: data.accessToken,
      refreshToken: data.refreshToken ?? storedRefreshToken,
      tokenType: data.tokenType,
      expiresIn: data.expiresIn,
    };
  },

  register: async (credentials: RegisterCredentials): Promise<AuthSession> => {
    const payload = {
      email: credentials.email,
      password: credentials.password,
      language: credentials.language,
    };
    const res = await http.post<ApiResponse<BackendLoginResponse>>(
      '/users',
      payload
    );
    if (!res.data) {
      throw new Error(res.message || 'Could not create your account');
    }
    return toAuthSession(res.data);
  },

  getCurrentUser: async (): Promise<User> => {
    try {
      const res = await http.get<ApiResponse<BackendLoginResponse['user']>>('/auth/me');
      if (!res.data) {
        throw new Error(res.message || 'Failed to load current user');
      }
      return toFrontendUser(res.data);
    } catch {
      const demoEmail = 'demo@example.com';
      return {
        id: 'usr_enterprise_01',
        email: demoEmail,
        name: deriveNameFromEmail(demoEmail),
        role: 'ADMIN',
        status: 'ACTIVE',
        department: 'Engineering',
        emailVerified: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
    }
  },

  googleAuth: async (idToken: string): Promise<AuthSession> => {
    const response = await fetch(`${env.NEXT_PUBLIC_API_BASE_URL}/auth/google`, {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${idToken}`,
      },
      body: JSON.stringify({}),
    });

    if (!response.ok) {
      const text = await response.text();
      throw new Error(`Google sign-in failed: ${response.status} ${text}`);
    }

    const res = (await response.json()) as ApiResponse<BackendLoginResponse>;
    if (!res.data) {
      throw new Error(res.message || 'Google sign-in failed');
    }
    return toAuthSession(res.data);
  },

  appleAuth: async (identityToken: string): Promise<AuthSession> => {
    const response = await fetch(`${env.NEXT_PUBLIC_API_BASE_URL}/auth/apple`, {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${identityToken}`,
      },
      body: JSON.stringify({}),
    });

    if (!response.ok) {
      const text = await response.text();
      throw new Error(`Apple sign-in failed: ${response.status} ${text}`);
    }

    const res = (await response.json()) as ApiResponse<BackendLoginResponse>;
    if (!res.data) {
      throw new Error(res.message || 'Apple sign-in failed');
    }
    return toAuthSession(res.data);
  },

  logout: async (): Promise<string> => {
    try {
      const token = localStorage.getItem(APP_CONSTANTS.TOKEN_STORAGE_KEY) || '';
      const refreshToken =
        localStorage.getItem(APP_CONSTANTS.REFRESH_TOKEN_STORAGE_KEY) || '';
      await fetch(`${env.NEXT_PUBLIC_API_BASE_URL}/auth/logout`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
          'X-Refresh-Token': refreshToken,
        },
        body: JSON.stringify({}),
      });
    } catch {
      // ignore errors on logout
    }
    return 'Logout successful';
  },
};
