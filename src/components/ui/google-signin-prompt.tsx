'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';

import { env } from '@/config/env';
import { logger } from '@/lib/logger';
import { useTranslation } from '@/providers/i18n-provider';
import { initGoogleSignIn, promptGoogleSignIn } from '@/services/google-auth.service';
import { useAuthStore } from '@/stores/auth-store';

interface GoogleSignInPromptProps {
  autoPrompt?: boolean;
  onSuccess?: () => void;
}

export function GoogleSignInPrompt({ autoPrompt = true, onSuccess }: GoogleSignInPromptProps) {
  const login = useAuthStore((state) => state.login);
  const router = useRouter();
  const { t } = useTranslation();
  const hasPrompted = useRef(false);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!autoPrompt || hasPrompted.current) return;

    const initializeAndPrompt = async () => {
      try {
        await initGoogleSignIn((error, response) => {
          setIsLoading(true);
          if (error) {
            logger.error('Google sign-in error', error);
            setIsLoading(false);
            return;
          }

          if (response?.credential) {
            const idToken = response.credential;

            fetch(`${env.NEXT_PUBLIC_API_BASE_URL}/auth/google`, {
              method: 'POST',
              credentials: 'include',
              headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${idToken}`,
              },
              body: JSON.stringify({}),
            })
              .then((res) => {
                if (!res.ok) {
                  setIsLoading(false);
                  return res.text().then((text) => {
                    throw new Error(`Google auth failed: ${res.status} ${text}`);
                  });
                }
                return res.json();
              })
              .then((authData) => {
                const payload = response.payload;
                const user = authData.data?.user ?? {
                  id: payload?.sub,
                  email: payload?.email,
                  name: payload?.name,
                  avatarUrl: payload?.picture,
                  isAdmin: false,
                };
                const tokens = {
                  accessToken: authData.data?.accessToken ?? idToken,
                  refreshToken: authData.data?.refreshToken ?? '',
                  expiresIn: authData.data?.expiresIn ?? 3600,
                };

                const displayName = user.name ?? user.email.split('@')[0];
                toast.success(t('auth.googleSignInSuccessful'), {
                  description: `${t('auth.welcomeBackMessage')}, ${displayName}!`,
                });

                login(user, tokens);
                setIsLoading(false);

                if (onSuccess) {
                  onSuccess();
                } else {
                  router.push('/plans');
                  router.refresh();
                }
              })
              .catch((err) => {
                setIsLoading(false);
                logger.error('Failed to complete Google sign-in', err);
                toast.error(t('auth.googleSignInError'), {
                  description: err.message || t('auth.googleSignInErrorDescription'),
                });
              });
          }
        });

        // Auto-prompt after initialization
        setTimeout(() => {
          if (!hasPrompted.current) {
            hasPrompted.current = true;
            promptGoogleSignIn();
          }
        }, 1000);

      } catch (error) {
        logger.error('Failed to initialize Google sign-in prompt', error);
      }
    };

    initializeAndPrompt();
  }, [autoPrompt, login, router, onSuccess, t]);

  if (isLoading) {
    return <span className="flex items-center gap-2 p-4">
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
  }

  return null; // This component doesn't render anything visible
}
