'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { toast } from 'sonner';

import { APP_CONSTANTS } from '@/config/constants';
import { logger } from '@/lib/logger';
import { useTranslation } from '@/providers/i18n-provider';
import { authService } from '@/services/auth.service';

export default function AppleAuthCallbackPage() {
  const router = useRouter();
  const { t } = useTranslation();

  useEffect(() => {
    let cancelled = false;

    async function handleCallback() {
      try {
        const url = new URL(window.location.href);
        const hashParams = new URLSearchParams(url.hash.substring(1));
        const searchParams = url.searchParams;
        const identityToken =
          hashParams.get('id_token') ?? searchParams.get('id_token');

        if (!identityToken) {
          throw new Error('No identity token found in callback');
        }

        const authSession = await authService.appleAuth(identityToken);
        const authData = {
          user: authSession.user,
          tokens: authSession.tokens,
        };

        if (!cancelled) {
          localStorage.setItem(
            APP_CONSTANTS.APPLE_AUTH_CALLBACK_KEY,
            JSON.stringify(authData),
          );

          const displayName =
            authSession.user.name ??
            authSession.user.email.split('@')[0] ??
            'User';

          toast.success(t('auth.appleSignInSuccessful'), {
            description: `${t('auth.welcomeBackMessage')}, ${displayName}!`,
          });
        }

        window.close();
      } catch (error) {
        logger.error('Apple OAuth callback failed', error);

        if (!cancelled) {
          localStorage.setItem(
            APP_CONSTANTS.APPLE_AUTH_CALLBACK_ERROR_KEY,
            JSON.stringify({
              error: error instanceof Error ? error.message : 'Unknown error',
            }),
          );

          toast.error(t('auth.appleSignInError'), {
            description: error instanceof Error ? error.message : t('auth.appleSignInErrorDescription'),
          });
        }

        setTimeout(() => {
          window.close();
          router.push('/login');
        }, 2000);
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
        <p className="text-sm text-muted-foreground">{t('auth.completingAppleSignIn')}</p>
      </div>
    </div>
  );
}
