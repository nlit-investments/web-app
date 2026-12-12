'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { toast } from 'sonner';

import { APP_CONSTANTS } from '@/config/constants';
import { env } from '@/config/env';
import { logger } from '@/lib/logger';
import { useTranslation } from '@/providers/i18n-provider';

export default function GoogleAuthCallbackPage() {
  const router = useRouter();
  const { t } = useTranslation();

  useEffect(() => {
    let cancelled = false;

    async function handleCallback() {
      try {
        // Check if this is a mobile app request by parsing the full URL
        const fullUrl = window.location.href;
        const url = new URL(fullUrl);
        
        // For mobile, params are in the hash fragment; for desktop, they could be in search or hash
        const hashParams = new URLSearchParams(url.hash.substring(1));
        const searchParams = url.searchParams;
        
        // Check if mobile app request via state parameter (check both search and hash)
        const state = searchParams.get('state') ?? hashParams.get('state');
        const isMobileApp = state === 'nlit-mobile';
        
        // Extract access_token (could be in hash or search)
        const accessToken = hashParams.get('access_token') ?? searchParams.get('access_token');

        if (!accessToken) {
          throw new Error('No access token found in callback');
        }

        if (isMobileApp) {
          // For mobile, also check for 'code' in both places
          const mobileRedirectUrl = `nlit://access_token=${encodeURIComponent(accessToken)}`;
          logger.info('Redirecting to mobile app', { url: mobileRedirectUrl });
          
          window.location.href = mobileRedirectUrl;
          return;
        }

        // Desktop flow - use access_token from hash
        const backendResponse = await fetch(`${env.NEXT_PUBLIC_API_BASE_URL}/auth/google`, {
          method: 'POST',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${accessToken}`,
          },
          body: JSON.stringify({}),
        });

        if (!backendResponse.ok) {
          const errorBody = await backendResponse.text();
          throw new Error(`Backend Google auth failed: ${backendResponse.status} ${errorBody}`);
        }

        const authData = await backendResponse.json();
        const tokens = {
          accessToken: authData.data?.accessToken ?? accessToken,
          refreshToken: authData.data?.refreshToken ?? '',
          expiresIn: authData.data?.expiresIn ?? 3600,
        };

        localStorage.setItem(APP_CONSTANTS.AUTH_CALLBACK_KEY, JSON.stringify({ user: authData.data?.user, tokens }));

        if (!cancelled) {
          toast.success(t('auth.googleSignInSuccessful'), {
            description: `${t('auth.welcomeBackMessage')}, ${authData.data?.user.name ?? authData.data?.user.email.split('@')[0]}!`,
          });
        }
      } catch (error) {
        logger.error('Google OAuth callback failed', error);

        localStorage.setItem(
          'google_auth_callback_error',
          JSON.stringify({
            error: error instanceof Error ? error.message : 'Unknown error',
          })
        );

        if (!cancelled) {
          toast.error(t('auth.googleSignInError'), {
            description: `${t('auth.googleSignInErrorDescription')}, Details: ${error instanceof Error ? error.message : 'Unknown error'}`,
          });
        }
      }
    }

    handleCallback();

    return () => {
      cancelled = true;
    };
  }, [router, t]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background p-4">
      <div className="space-y-4 text-center">
        <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-primary border-t-transparent" />
        <p className="text-sm text-muted-foreground">{t('auth.completingGoogleSignIn')}</p>
      </div>
    </div>
  );
}