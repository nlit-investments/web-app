'use client';

import { useRouter } from 'next/navigation';
import * as React from 'react';
import { toast } from 'sonner';

import { AppleIcon } from '@/components/icons/apple-icon';
import { Button } from '@/components/ui/button';
import { logger } from '@/lib/logger';
import { useTranslation } from '@/providers/i18n-provider';
import { initAppleSignIn, signInWithApple } from '@/services/apple-auth.service';
import { authService } from '@/services/auth.service';
import { useAuthStore } from '@/stores/auth-store';

export function AppleSignInButton({ onSuccess }: { onSuccess?: () => void | Promise<void> }) {
  const router = useRouter();
  const login = useAuthStore((state) => state.login);
  const { t } = useTranslation();
  const [isLoading, setIsLoading] = React.useState(false);
  const [isInitialized, setIsInitialized] = React.useState(false);
  const [initError, setInitError] = React.useState<string | null>(null);
  const [isInitializing, setIsInitializing] = React.useState(false);

  React.useEffect(() => {
    let cancelled = false;

    setIsInitializing(true);
    initAppleSignIn()
      .then(() => {
        if (!cancelled) {
          setIsInitialized(true);
          setIsInitializing(false);
        }
      })
      .catch((error) => {
        if (!cancelled) {
          const message = error instanceof Error ? error.message : 'Failed to initialize Apple Sign In';
          logger.error('Failed to initialize Apple Sign In', error);
          setInitError(message);
          setIsInitializing(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const handleInitialize = React.useCallback(async (): Promise<boolean> => {
    setIsInitializing(true);
    setInitError(null);
    try {
      await initAppleSignIn();
      setIsInitialized(true);
      return true;
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to initialize Apple Sign In';
      logger.error('Failed to initialize Apple Sign In', error);
      setInitError(message);
      return false;
    } finally {
      setIsInitializing(false);
    }
  }, []);

  const handleAppleSignIn = React.useCallback(async () => {
    if (!isInitialized) {
      const success = await handleInitialize();
      if (!success) {
        toast.error(t('auth.appleSignInError'), {
          description: initError ?? t('auth.appleSignInErrorDescription'),
        });
        return;
      }
    }

    setIsLoading(true);

    try {
      const user = await signInWithApple();
      const authSession = await authService.appleAuth(user.identityToken);

      login(authSession.user, authSession.tokens);

      const displayName = authSession.user.name ?? authSession.user.email.split('@')[0] ?? 'User';
      toast.success(t('auth.appleSignInSuccessful'), {
        description: `${t('auth.welcomeBackMessage')}, ${displayName}!`,
      });

      if (onSuccess) {
        await onSuccess();
      } else {
        router.push('/plans');
        router.refresh();
      }
    } catch (error) {
      logger.error('Apple Sign-In failed', error);
      toast.error(t('auth.appleSignInError'), {
        description: error instanceof Error ? error.message : t('auth.appleSignInErrorDescription'),
      });
    } finally {
      setIsLoading(false);
    }
  }, [t, onSuccess, isInitialized, initError, handleInitialize, login, router]);

  const isDisabled = isLoading || (isInitializing && !isInitialized);

  return (
    <Button
      type="button"
      onClick={handleAppleSignIn}
      disabled={isDisabled}
      variant="outline"
      className="w-full"
    >
      {isLoading ? (
        <>
          <svg
            className="-ml-1 mr-2 h-4 w-4 animate-spin"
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
          {t('common.signingIn')}
        </>
      ) : isInitializing ? (
        <>
          <svg
            className="-ml-1 mr-2 h-4 w-4 animate-spin"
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
          {t('auth.signInWithApple')}
        </>
      ) : (
        <>
          <AppleIcon className="mr-2 h-4 w-4" />
          {t('auth.signInWithApple')}
        </>
      )}
    </Button>
  );
}
