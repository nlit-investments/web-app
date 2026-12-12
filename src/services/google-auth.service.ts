'use client';

import { env } from '@/config/env';
import { logger } from '@/lib/logger';

// TypeScript declaration for Google Identity Services
declare global {
  interface Window {
    google: {
      accounts: {
        id: {
          initialize: (config: any) => void;
          prompt: (callback?: (response: any) => void) => void;
          renderButton: (element: HTMLElement, options: any) => void;
        };
      };
    };
  }
}

export interface GoogleCredential {
  client_id: string;
  credential: string;
  select_by: string;
  header: { alg: string; typ: string; kid: string };
  payload: {
    iss: string;
    nbf: number;
    aud: string;
    sub: string;
    email: string;
    email_verified: boolean;
    azp: string;
    name: string;
    picture: string;
    given_name: string;
    family_name: string;
    iat: number;
    exp: number;
    jti: string;
  };
}

export type GoogleUser = {
  id?: string;
  email?: string;
  name?: string;
  picture?: string;
  givenName?: string;
  familyName?: string;
  credential: string;
};

type GoogleCallback = (error: Error | null, response: GoogleCredential | null) => void;

let googleInstance: any = null;

function loadGoogleScript(): Promise<any> {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined') {
      reject(new Error('Google script can only be loaded in the browser'));
      return;
    }

    if (window.google && window.google.accounts && window.google.accounts.id) {
      resolve(window.google.accounts.id);
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.onload = () => {
      if (window.google && window.google.accounts && window.google.accounts.id) {
        resolve(window.google.accounts.id);
      } else {
        reject(new Error('Google script loaded but google.accounts.id is not available'));
      }
    };
    script.onerror = () => reject(new Error('Failed to load Google script'));
    document.head.appendChild(script);
  });
}

export async function initGoogleSignIn(callback: GoogleCallback): Promise<void> {
  if (!env.NEXT_PUBLIC_GOOGLE_CLIENT_ID) {
    const error = new Error('NEXT_PUBLIC_GOOGLE_CLIENT_ID is not configured');
    callback(error, null);
    return;
  }

  try {
    const google = await loadGoogleScript();
    googleInstance = google;

    google.initialize({
      client_id: env.NEXT_PUBLIC_GOOGLE_CLIENT_ID,
      callback: (response: GoogleCredential) => {
        callback(null, response);
      },
    });

    logger.info('Google sign-in initialized successfully');
  } catch (error) {
    logger.error('Failed to initialize Google sign-in', error);
    callback(error instanceof Error ? error : new Error(String(error)), null);
  }
}

export function promptGoogleSignIn(): void {
  if (!googleInstance) {
    logger.error('Google sign-in not initialized');
    return;
  }

  googleInstance.prompt();
}

export function renderGoogleButton(
  element: HTMLElement | null,
  callback: GoogleCallback,
  options?: Record<string, unknown>
): void {
  if (!element) {
    logger.error('Google button container element not found');
    return;
  }

  if (!googleInstance) {
    logger.error('Google sign-in not initialized');
    return;
  }

  googleInstance.renderButton(element, {
    theme: 'outline',
    size: 'large',
    ...options,
  } as any);
}

// Legacy functions for backward compatibility with GoogleSignInButton
export function buildGoogleOAuthUrl(): string {
  const clientId = env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
  if (!clientId) {
    throw new Error('NEXT_PUBLIC_GOOGLE_CLIENT_ID is not configured');
  }

  const redirectUri = `${env.NEXT_PUBLIC_APP_URL}/auth/google/callback/`;
  const scope = 'openid profile email';

  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: 'token',
    scope,
    prompt: 'select_account',
  });

  return `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
}

export function openGoogleSignInWindow(isMobileApp = false): Window | null {
  const width = 500;
  const height = 600;
  const left = (window.screen.width - width) / 2;
  const top = (window.screen.height - height) / 2;

  const url = buildGoogleOAuthUrl();

  logger.info('Opening Google sign-in window', { url, width, height });

  const popup = window.open(
    url,
    'googleSignIn',
    `width=${width},height=${height},left=${left},top=${top},resizable=yes,scrollbars=yes,status=yes`
  );

  if (!popup) {
    logger.error('Failed to open Google sign-in window. Popup may be blocked.');
  }

  return popup;
}