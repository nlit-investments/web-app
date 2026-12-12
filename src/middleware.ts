import { NextResponse } from 'next/server';

import { AUTH_COOKIE_NAME, REFRESH_COOKIE_NAME } from './lib/auth-cookie';

import type { NextRequest } from 'next/server';

/** Routes that require a valid JWT to access */
const PROTECTED_PREFIXES = ['/dashboard', '/plans', '/orders'];

/** Routes that should redirect authenticated users away (e.g. to dashboard) */
const AUTH_PREFIXES = ['/login', '/register'];

/**
 * Lightweight JWT validation for the Edge runtime.
 *
 * This does NOT verify the cryptographic signature (that requires Node.js
 * crypto which is unavailable in Edge). It checks:
 *  - The token is structurally valid (3 base64url segments)
 *  - The `exp` claim has not passed
 *
 * Full signature verification should be done inside API route handlers or
 * a dedicated auth service that runs in the Node.js runtime.
 */
function isTokenValid(token: string): boolean {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return false;

    // Decode payload (second segment)
    const payload = JSON.parse(
      Buffer.from(parts[1], 'base64url').toString('utf8')
    );

    // Check expiry
    if (typeof payload.exp === 'number') {
      const nowSeconds = Math.floor(Date.now() / 1000);
      if (payload.exp < nowSeconds) return false;
    }

    return true;
  } catch {
    return false;
  }
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const isProtected = PROTECTED_PREFIXES.some((prefix) =>
    pathname.startsWith(prefix)
  );
  const isAuthRoute = AUTH_PREFIXES.some((prefix) =>
    pathname.startsWith(prefix)
  );

  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;
  const refreshToken = request.cookies.get(REFRESH_COOKIE_NAME)?.value;

  // With short-lived access tokens + refresh token rotation, we consider the
  // user authenticated if either the access token is valid OR a refresh token
  // cookie exists. The frontend axios interceptor will use the refresh cookie
  // to obtain a new access token automatically.
  const authenticated = (!!token && isTokenValid(token)) || !!refreshToken;

  // Redirect unauthenticated users away from protected routes
  if (isProtected && !authenticated) {
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('from', pathname);
    return NextResponse.redirect(loginUrl);
  }

  // Redirect already-authenticated users away from auth pages
  if (isAuthRoute && authenticated) {
    return NextResponse.redirect(new URL('/plans', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths EXCEPT:
     * - _next/static (static files)
     * - _next/image (image optimisation)
     * - favicon.ico
     * - public files (svg, png, jpg, etc.)
     * - API routes (they handle their own auth)
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$|api/).*)',
  ],
};

