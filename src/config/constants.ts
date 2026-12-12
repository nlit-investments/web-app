export const APP_CONSTANTS = {
  TOKEN_STORAGE_KEY: 'nlit_auth_token',
  USER_STORAGE_KEY: 'nlit_user_data',
  THEME_STORAGE_KEY: 'nlit_theme',
  AUTH_STORAGE_KEY: 'auth-storage',
  AUTH_CALLBACK_KEY: 'google_auth_callback',
  AUTH_CALLBACK_ERROR_KEY: 'google_auth_callback_error',
  REFRESH_TOKEN_STORAGE_KEY: 'nlit_refresh_token_storage',
  APPLE_AUTH_CALLBACK_KEY: 'apple_auth_callback',
  APPLE_AUTH_CALLBACK_ERROR_KEY: 'apple_auth_callback_error',
  DEFAULT_PAGE_SIZE: 10,
  MAX_PAGE_SIZE: 100,
  QUERY_RETRY_COUNT: 2,
  STALE_TIME_MS: 1000 * 60 * 5, // 5 minutes
  CACHE_TIME_MS: 1000 * 60 * 30, // 30 minutes
} as const;

export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  INTERNAL_SERVER_ERROR: 500,
} as const;
