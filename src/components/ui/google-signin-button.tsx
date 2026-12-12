'use client';

import { useRouter } from 'next/navigation';
import * as React from 'react';
import { toast } from 'sonner';

import { GoogleIcon } from '@/components/icons/google-icon';
import { APP_CONSTANTS } from '@/config/constants';
import { logger } from '@/lib/logger';
import { useTranslation } from '@/providers/i18n-provider';
import { openGoogleSignInWindow } from '@/services/google-auth.service';
import { useAuthStore } from '@/stores/auth-store';

export function GoogleSignInButton({ onSuccess }: { onSuccess?: () => void | Promise<void> }) {
  const router = useRouter();
  const login = useAuthStore((state) => state.login);
  const { t } = useTranslation();
  const [isLoading, setIsLoading] = React.useState(false);

  const handleGoogleSignIn = React.useCallback(() => {
    localStorage.removeItem(APP_CONSTANTS.AUTH_CALLBACK_KEY);
    localStorage.removeItem(APP_CONSTANTS.AUTH_CALLBACK_ERROR_KEY);
    setIsLoading(true);

    const popup = openGoogleSignInWindow();

    if (!popup) {
      setIsLoading(false);
      toast.error(t('auth.googleSignInError'), {
        description: 'Please allow popups for this site to sign in with Google.',
      });
      return;
    }

    const pollTimer = window.setInterval(() => {
      try {
        const raw = localStorage.getItem(APP_CONSTANTS.AUTH_CALLBACK_KEY);
        const errorRaw = localStorage.getItem(APP_CONSTANTS.AUTH_CALLBACK_ERROR_KEY);

        if (raw) {
          window.clearInterval(pollTimer);
          localStorage.removeItem(APP_CONSTANTS.AUTH_CALLBACK_KEY);
          localStorage.removeItem(APP_CONSTANTS.AUTH_CALLBACK_ERROR_KEY);

          const authData = JSON.parse(raw);
          const { user, tokens } = authData;

          const displayName = user.name ?? user.email.split('@')[0];
          toast.success(t('auth.googleSignInSuccessful'), {
            description: `${t('auth.welcomeBackMessage')}, ${displayName}!`,
          });

          login(user, tokens);
          popup.close();

          if (onSuccess) {
            onSuccess();
          } else {
            router.push('/plans');
            router.refresh();
          }
        } else if (errorRaw) {
          window.clearInterval(pollTimer);
          localStorage.removeItem(APP_CONSTANTS.AUTH_CALLBACK_KEY);
          localStorage.removeItem(APP_CONSTANTS.AUTH_CALLBACK_ERROR_KEY);

          const { error } = JSON.parse(errorRaw);
          toast.error(t('auth.googleSignInError'), {
            description: error || t('auth.googleSignInErrorDescription'),
          });
        }
      } catch (error) {
        logger.error('Failed to process Google sign-in callback', error);
      } finally {
        setIsLoading(false);
      }
    }, 300);

    const onPopupClosed = () => {
      window.clearInterval(pollTimer);
      localStorage.removeItem(APP_CONSTANTS.AUTH_CALLBACK_KEY);
      localStorage.removeItem(APP_CONSTANTS.AUTH_CALLBACK_ERROR_KEY);
      setIsLoading(false);
    };

    popup.addEventListener('beforeunload', onPopupClosed);

    const existingCheck = window.setInterval(() => {
      if (popup.closed) {
        window.clearInterval(existingCheck);
        onPopupClosed();
      }
    }, 500);
  }, [t, login, router, onSuccess]);

  return (
    <button
      type="button"
      onClick={handleGoogleSignIn}
      disabled={isLoading}
      className="relative flex w-full items-center justify-center gap-3 rounded-md border border-input bg-background px-4 py-2.5 text-sm font-medium text-foreground shadow-sm hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed mb-4"
    >
      <GoogleIcon className="h-5 w-5" />
      {isLoading ? (
        <span className="flex items-center gap-2">
          <svg
            className="-ml-1 h-4 w-4 animate-spin"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.173 5.824 3 7.938l3-2.647z"
            />
          </svg>
          <span>{t('common.signingIn')}</span>
        </span>
      ) : (
        <span>{t('auth.signInWithGoogle')}</span>
      )}
    </button>
  );
}
