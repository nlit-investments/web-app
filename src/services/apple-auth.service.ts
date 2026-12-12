'use client';

import { env } from '@/config/env';
import { logger } from '@/lib/logger';

type AppleJwtPayload = {
  sub: string;
  email?: string;
  email_verified?: boolean | string;
  is_private_email?: boolean | string;
  nonce?: string;
  iss?: string;
  aud?: string;
  exp?: number;
  iat?: number;
};

type AppleAuthorizationResponse = {
  authorization: {
    code: string;
    id_token: string;
    state: string;
  };
  user?: {
    name?: {
      firstName?: string;
      lastName?: string;
    };
    email?: string;
  };
};

export type AppleUser = {
  id: string;
  email: string | null;
  name: string | null;
  givenName: string | null;
  familyName: string | null;
  identityToken: string;
  authorizationCode: string;
};

declare global {
  interface Window {
    AppleID?: {
      auth: {
        init: (config: {
          clientId: string;
          scope: string;
          redirectURI: string;
          state: string;
          nonce?: string;
          usePopup: boolean;
        }) => void;
        signIn: () => Promise<AppleAuthorizationResponse>;
      };
    };
  }
}

let appleInitialized = false;
let initializationPromise: Promise<void> | null = null;

function generateRandomString(length = 32): string {
  const characters =
    'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';

  const randomValues = new Uint8Array(length);
  crypto.getRandomValues(randomValues);

  return Array.from(randomValues)
    .map((value) => characters[value % characters.length])
    .join('');
}

function decodeJwtPayload(token: string): AppleJwtPayload | null {
  try {
    const parts = token.split('.');

    if (parts.length !== 3) {
      return null;
    }

    const base64Payload = parts[1];

    const base64 = base64Payload
      .replace(/-/g, '+')
      .replace(/_/g, '/');

    const pad = base64.length % 4;
    const padded = pad
      ? base64 + '='.repeat(4 - pad)
      : base64;

    const json = atob(padded);

    return JSON.parse(json) as AppleJwtPayload;
  } catch (error) {
    logger.error('Failed to decode Apple identity token', error);
    return null;
  }
}

function loadAppleScript(): Promise<void> {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined') {
      reject(
        new Error('Apple Sign In can only be used in the browser'),
      );
      return;
    }

    if (window.AppleID?.auth) {
      resolve();
      return;
    }

    const existingScript = document.querySelector(
      'script[data-apple-signin-sdk="true"]',
    ) as HTMLScriptElement | null;

    if (existingScript) {
      const handleLoad = () => {
        cleanup();

        if (window.AppleID?.auth) {
          resolve();
        } else {
          reject(
            new Error(
              'Apple script loaded but AppleID.auth is not available',
            ),
          );
        }
      };

      const handleError = () => {
        cleanup();
        reject(
          new Error('Failed to load Apple Sign In script'),
        );
      };

      const cleanup = () => {
        existingScript.removeEventListener('load', handleLoad);
        existingScript.removeEventListener('error', handleError);
      };

      existingScript.addEventListener('load', handleLoad);
      existingScript.addEventListener('error', handleError);

      return;
    }

    const script = document.createElement('script');

    script.src =
      'https://appleid.cdn-apple.com/appleauth/static/jsapi/appleid/1/en_US/appleid.auth.js';

    script.async = true;
    script.defer = true;
    script.setAttribute('data-apple-signin-sdk', 'true');

    script.onload = () => {
      if (window.AppleID?.auth) {
        resolve();
      } else {
        reject(
          new Error(
            'Apple script loaded but AppleID.auth is not available',
          ),
        );
      }
    };

    script.onerror = (event) => {
      logger.error(
        'Failed to load Apple Sign In script',
        event,
      );

      reject(
        new Error(
          'Failed to load Apple Sign In script. Check network, CSP, browser extensions, or Apple CDN availability.',
        ),
      );
    };

    document.head.appendChild(script);
  });
}

export async function initAppleSignIn(): Promise<void> {
  if (typeof window === 'undefined') {
    throw new Error(
      'Apple Sign In can only be used in the browser',
    );
  }

  if (appleInitialized && window.AppleID?.auth) {
    return;
  }

  if (initializationPromise) {
    return initializationPromise;
  }

  initializationPromise = (async () => {
    const clientId = env.NEXT_PUBLIC_APPLE_CLIENT_ID;

    if (!clientId) {
      throw new Error(
        'NEXT_PUBLIC_APPLE_CLIENT_ID is not configured',
      );
    }

    const redirectURI =
      `${env.NEXT_PUBLIC_APP_URL}/auth/apple/callback`;

    try {
      await loadAppleScript();

      if (!window.AppleID?.auth) {
        throw new Error(
          'AppleID.auth is not available after loading the Apple SDK',
        );
      }

      /*
       * We generate state and nonce for each authentication attempt.
       *
       * AppleID.auth.init() is called here so the SDK is configured,
       * while signInWithApple() regenerates state/nonce before
       * starting the actual authentication request.
       */
      const state = generateRandomString(32);
      const nonce = generateRandomString(32);

      sessionStorage.setItem('apple_auth_state', state);
      sessionStorage.setItem('apple_auth_nonce', nonce);

      window.AppleID.auth.init({
        clientId,
        scope: 'name email',
        redirectURI,
        state,
        nonce,
        usePopup: true,
      });

      appleInitialized = true;

      logger.info(
        'Apple Sign In initialized successfully',
      );
    } catch (error) {
      appleInitialized = false;

      logger.error(
        'Apple Sign In initialization failed',
        error,
      );

      throw error;
    } finally {
      initializationPromise = null;
    }
  })();

  return initializationPromise;
}

export async function signInWithApple(): Promise<AppleUser> {
  if (typeof window === 'undefined') {
    throw new Error(
      'Apple Sign In can only be used in the browser',
    );
  }

  /*
   * Always make sure the Apple SDK is loaded and initialized.
   */
  await initAppleSignIn();

  if (!window.AppleID?.auth) {
    throw new Error(
      'Apple Sign In is not initialized',
    );
  }

  /*
   * Generate a fresh state and nonce for this authentication attempt.
   */
  const state = generateRandomString(32);
  const nonce = generateRandomString(32);

  sessionStorage.setItem('apple_auth_state', state);
  sessionStorage.setItem('apple_auth_nonce', nonce);

  /*
   * AppleID.auth.init() needs to be called again because
   * state/nonce belong to this specific authentication attempt.
   */
  const clientId = env.NEXT_PUBLIC_APPLE_CLIENT_ID;

  if (!clientId) {
    throw new Error(
      'NEXT_PUBLIC_APPLE_CLIENT_ID is not configured',
    );
  }

  const redirectURI =
    `${env.NEXT_PUBLIC_APP_URL}/auth/apple/callback`;

  window.AppleID.auth.init({
    clientId,
    scope: 'name email',
    redirectURI,
    state,
    nonce,
    usePopup: true,
  });

  const response = await window.AppleID.auth.signIn();

  if (!response?.authorization) {
    throw new Error(
      'Apple authorization response is missing',
    );
  }

  const {
    id_token: identityToken,
    code: authorizationCode,
    state: returnedState,
  } = response.authorization;

  if (!identityToken) {
    throw new Error(
      'Apple identity token is missing',
    );
  }

  if (!authorizationCode) {
    throw new Error(
      'Apple authorization code is missing',
    );
  }

  /*
   * Verify state on the client.
   *
   * IMPORTANT:
   * The backend should also validate the OAuth state/session
   * where applicable. Client-side validation alone is not a
   * security boundary.
   */
  const savedState =
    sessionStorage.getItem('apple_auth_state');

  if (!savedState || savedState !== returnedState) {
    sessionStorage.removeItem('apple_auth_state');
    sessionStorage.removeItem('apple_auth_nonce');

    throw new Error(
      'Invalid Apple authentication state',
    );
  }

  /*
   * Decode only for extracting basic information.
   *
   * IMPORTANT:
   * Decoding a JWT does NOT verify it.
   *
   * Your backend must verify the identityToken signature,
   * issuer, audience, expiration, nonce, etc.
   */
  const payload = decodeJwtPayload(identityToken);

  if (!payload) {
    throw new Error(
      'Failed to decode Apple identity token',
    );
  }

  if (!payload.sub) {
    throw new Error(
      'Apple identity token does not contain a user ID',
    );
  }

  /*
   * Apple may return the user's name separately in the
   * authorization response. It should not be expected inside
   * the identity token.
   */
  const givenName =
    response.user?.name?.firstName ?? null;

  const familyName =
    response.user?.name?.lastName ?? null;

  const name =
    givenName || familyName
      ? [givenName, familyName]
          .filter(Boolean)
          .join(' ')
      : null;

  const email =
    response.user?.email ??
    payload.email ??
    null;

  /*
   * The authorization response may contain the user profile
   * only during the first authorization.
   *
   * Therefore your backend should persist the email/name
   * when Apple provides them for the first time.
   */
  const user: AppleUser = {
    id: payload.sub,
    email,
    name,
    givenName,
    familyName,
    identityToken,
    authorizationCode,
  };

  /*
   * These values are no longer needed after the attempt.
   */
  sessionStorage.removeItem('apple_auth_state');
  sessionStorage.removeItem('apple_auth_nonce');

  return user;
}