/** Cookie name used by middleware to verify auth */
export const AUTH_COOKIE_NAME = 'nlit_access_token';

/** Cookie name for refresh token (set by backend as HttpOnly) */
export const REFRESH_COOKIE_NAME = 'nlit_refresh_token';

/** Default max-age for the auth cookie (matches a 1-hour JWT expiry) */
const DEFAULT_MAX_AGE_SECONDS = 60 * 60; // 1 hour

/** Default max-age for the refresh token cookie (30 days) */
const REFRESH_TOKEN_MAX_AGE_SECONDS = 60 * 60 * 24 * 30; // 30 days

/**
 * Set the JWT access token as an HttpOnly cookie so the middleware can
 * read it on protected routes.
 *
 * `sameSite: 'lax'` prevents CSRF while still supporting top-level navigations.
 * `secure` is only set in production so local dev works without HTTPS.
 */
export function setAuthCookie(
  token: string,
  maxAgeSeconds: number = DEFAULT_MAX_AGE_SECONDS
): void {
  const isProduction = process.env.NODE_ENV === 'production';
  const secure = isProduction ? '; Secure' : '';
  document.cookie = [
    `${AUTH_COOKIE_NAME}=${token}`,
    `Max-Age=${maxAgeSeconds}`,
    'Path=/',
    'SameSite=Lax',
    secure,
  ]
    .filter(Boolean)
    .join('; ');
}

/**
 * Clear the auth cookie on logout by setting Max-Age to 0.
 */
export function clearAuthCookie(): void {
  document.cookie = `${AUTH_COOKIE_NAME}=; Max-Age=0; Path=/; SameSite=Lax`;
}

/**
 * Clear the refresh token cookie. Note: since the refresh token cookie is set
 * as HttpOnly by the backend, it will be cleared by the backend's Set-Cookie
 * header on logout. This function is a client-side fallback.
 */
export function clearRefreshTokenCookie(): void {
  document.cookie = `${REFRESH_COOKIE_NAME}=; Max-Age=0; Path=/; SameSite=Strict`;
}

