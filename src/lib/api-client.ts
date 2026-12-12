import axios, { AxiosError, AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios';

import { APP_CONSTANTS } from '@/config/constants';
import { env } from '@/config/env';
import { useAuthStore } from '@/stores/auth-store';

import { logger } from './logger';

export class ApiError extends Error {
  statusCode: number;
  data?: unknown;

  constructor(message: string, statusCode: number, data?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.statusCode = statusCode;
    this.data = data;
  }
}

type ErrorPayload = {
  message?: unknown;
  detail?: unknown;
  title?: unknown;
  error?: unknown;
  data?: unknown;
};

function isFatalRefreshFailure(error: unknown): boolean {
  const statusCode =
    error instanceof ApiError
      ? error.statusCode
      : error instanceof AxiosError
        ? error.response?.status
        : undefined;

  return statusCode === 400 || statusCode === 401 || statusCode === 403;
}

function asNonEmptyString(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim() ? value.trim() : undefined;
}

function formatErrorDetails(details: unknown): string | undefined {
  if (!details || typeof details !== 'object' || Array.isArray(details)) {
    return undefined;
  }

  const entries = Object.entries(details as Record<string, unknown>)
    .map(([field, value]) => {
      if (Array.isArray(value)) {
        return `${field}: ${value.join(', ')}`;
      }
      if (typeof value === 'string' && value.trim()) {
        return `${field}: ${value}`;
      }
      return null;
    })
    .filter((entry): entry is string => Boolean(entry));

  return entries.length ? entries.join('; ') : undefined;
}

function extractApiErrorMessage(error: AxiosError<ErrorPayload>): string {
  const payload = error.response?.data;
  const statusCode = error.response?.status;

  const message =
    asNonEmptyString(payload?.message) ||
    asNonEmptyString(payload?.detail) ||
    asNonEmptyString(payload?.title) ||
    asNonEmptyString(payload?.error);

  const details = formatErrorDetails(payload?.data);
  const combined = [message, details].filter(Boolean).join(' — ');

  if (combined) {
    return combined;
  }

  if (statusCode) {
    return `Request failed with status ${statusCode}`;
  }

  return error.message || 'An unexpected error occurred';
}

let isRefreshing = false;
let refreshSubscribers: ((token: string | null) => void)[] = [];

function subscribeTokenRefresh(callback: (token: string | null) => void): void {
  refreshSubscribers.push(callback);
}

function onTokenRefreshed(token: string | null): void {
  refreshSubscribers.forEach((callback) => callback(token));
  refreshSubscribers = [];
}

function withAuthorization(
  config: AxiosRequestConfig,
  token: string
): AxiosRequestConfig {
  return {
    ...config,
    headers: {
      ...(config.headers ?? {}),
      Authorization: `Bearer ${token}`,
    } as AxiosRequestConfig['headers'],
  };
}

function createApiClient(): AxiosInstance {
  const instance = axios.create({
    baseURL: env.NEXT_PUBLIC_API_BASE_URL || '/api',
    timeout: 15000,
    withCredentials: true,
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
  });

  // Request interceptor
  instance.interceptors.request.use(
    (config) => {
      if (typeof window !== 'undefined') {
        const token = localStorage.getItem(APP_CONSTANTS.TOKEN_STORAGE_KEY);
        if (token && config.headers) {
          config.headers.Authorization = `Bearer ${token}`;
        }
      }
      return config;
    },
    (error) => Promise.reject(error)
  );

  // Response interceptor
  instance.interceptors.response.use(
    (response: AxiosResponse) => response,
    async (error: AxiosError<ErrorPayload>) => {
      const statusCode = error.response?.status || 500;
      const message = extractApiErrorMessage(error);

      logger.error(`API Error [${statusCode}]: ${message}`, error);

      const requestUrl = error.config?.url ?? '';
      const isAuthRequest = [
        '/auth/login',
        '/auth/refresh',
        '/auth/google',
        '/auth/apple',
        '/auth/logout',
      ].some((path) => requestUrl.includes(path));

      if (statusCode === 401 && typeof window !== 'undefined' && !isAuthRequest) {
        if (!isRefreshing) {
          isRefreshing = true;
          try {
            const storedRefreshToken =
              localStorage.getItem(APP_CONSTANTS.REFRESH_TOKEN_STORAGE_KEY) ||
              useAuthStore.getState().tokens?.refreshToken;
            const refreshConfig: AxiosRequestConfig = {
              withCredentials: true,
            };
            if (storedRefreshToken) {
              refreshConfig.headers = {
                Authorization: `Bearer ${storedRefreshToken}`,
              };
            }

            const refreshResponse = await axios.post<{
              data?: {
                accessToken?: string;
                refreshToken?: string;
                tokenType?: string;
                expiresIn?: number;
              };
            }>(`${env.NEXT_PUBLIC_API_BASE_URL}/auth/refresh`, {}, refreshConfig);
            const data = refreshResponse.data?.data;
            const newAccessToken = data?.accessToken;

            if (!newAccessToken) {
              throw new ApiError('Failed to refresh token', 502);
            }

            const currentTokens = useAuthStore.getState().tokens;
            useAuthStore.getState().setTokens({
              accessToken: newAccessToken,
              refreshToken:
                data.refreshToken ?? currentTokens?.refreshToken ?? storedRefreshToken,
              tokenType: data.tokenType ?? currentTokens?.tokenType ?? 'Bearer',
              expiresIn: data.expiresIn ?? currentTokens?.expiresIn ?? 3600,
            });
            onTokenRefreshed(newAccessToken);

            if (error.config) {
              return instance.request(withAuthorization(error.config, newAccessToken));
            }

            throw new ApiError('Failed to refresh token', 502);
          } catch (refreshError) {
            if (!isFatalRefreshFailure(refreshError)) {
              onTokenRefreshed(null);
              throw refreshError;
            }

            onTokenRefreshed(null);
            useAuthStore.getState().logout();
            if (window.location.pathname !== '/login') {
              window.location.href = '/login';
            }
          } finally {
            isRefreshing = false;
          }
        } else {
          // Queue the request while a refresh is already in progress
          return new Promise<AxiosResponse>((resolve, reject) => {
            subscribeTokenRefresh((token) => {
              if (token && error.config) {
                resolve(instance.request(withAuthorization(error.config, token)));
              } else {
                reject(error);
              }
            });
          });
        }

        return Promise.reject(error);
      }

      return Promise.reject(new ApiError(message, statusCode, error.response?.data));
    }
  );

  return instance;
}

export const apiClient = createApiClient();

export const http = {
  get: <T>(url: string, config?: AxiosRequestConfig) =>
    apiClient.get<T>(url, config).then((res) => res.data),
  post: <T>(url: string, data?: unknown, config?: AxiosRequestConfig) =>
    apiClient.post<T>(url, data, config).then((res) => res.data),
  put: <T>(url: string, data?: unknown, config?: AxiosRequestConfig) =>
    apiClient.put<T>(url, data, config).then((res) => res.data),
  patch: <T>(url: string, data?: unknown, config?: AxiosRequestConfig) =>
    apiClient.patch<T>(url, data, config).then((res) => res.data),
  delete: <T>(url: string, config?: AxiosRequestConfig) =>
    apiClient.delete<T>(url, config).then((res) => res.data),
};
