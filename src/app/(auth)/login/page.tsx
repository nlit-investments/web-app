'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

import { PhilosophyQuote } from '@/components/common/philosophy-quote';
import { StoreLinks } from '@/components/common/store-links';
import { LoginForm } from '@/components/forms/login-form';
import { DemoModal } from '@/components/modals/demo-modal';
import { AppleSignInButton } from '@/components/ui/apple-signin-button';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { GoogleSignInButton } from '@/components/ui/google-signin-button';
import { GoogleSignInPrompt } from '@/components/ui/google-signin-prompt';
import { APP_CONSTANTS } from '@/config/constants';
import { siteConfig } from '@/config/site';
import { useTranslation } from '@/providers/i18n-provider';
import { authService, isFatalRefreshError } from '@/services/auth.service';
import { useAuthStore } from '@/stores';

export default function LoginPage() {
  const { t } = useTranslation();
  const router = useRouter();
  const [demoOpen, setDemoOpen] = useState(false);
  const { isAuthenticated } = useAuthStore();
  const setTokens = useAuthStore((state) => state.setTokens);

  useEffect(() => {
    const getDestination = () => {
      const from = new URLSearchParams(window.location.search).get('from');
      if (from?.startsWith('/') && !from.startsWith('//')) {
        return from;
      }
      return useAuthStore.getState().user?.isAdmin ? '/dashboard' : '/plans';
    };

    if (isAuthenticated) {
      router.replace(getDestination());
      return;
    }

    const refreshToken =
      localStorage.getItem(APP_CONSTANTS.REFRESH_TOKEN_STORAGE_KEY) ||
      useAuthStore.getState().tokens?.refreshToken;

    if (!refreshToken) {
      return;
    }

    const abortController = new AbortController();

    authService
      .refresh(refreshToken, abortController.signal)
      .then((tokens) => {
        setTokens(tokens);
        router.replace(getDestination());
      })
      .catch((error) => {
        if (!isFatalRefreshError(error)) {
          return;
        }

        localStorage.removeItem(APP_CONSTANTS.REFRESH_TOKEN_STORAGE_KEY);
        useAuthStore.getState().logout();
      });

    return () => {
      abortController.abort();
    };
  }, [isAuthenticated, router, setTokens]);

  return (
    <div className="relative min-h-screen overflow-hidden bg-background">
      <div className="absolute inset-0 bg-[linear-gradient(to_right,hsl(var(--border))_1px,transparent_1px),linear-gradient(to_bottom,hsl(var(--border))_1px,transparent_1px)] bg-[size:4rem_4rem] opacity-60 [mask-image:radial-gradient(ellipse_80%_60%_at_50%_40%,#000_40%,transparent_100%)]" />

      {/* Auto-prompt Google sign-in for unprotected screens */}
      <GoogleSignInPrompt autoPrompt={true} />

      <Link
        href="/"
        className="absolute left-8 top-6 z-50 flex items-center gap-2 text-sm font-semibold"
      >
        <Image
          src="/icons/icon-192.png"
          alt={siteConfig.name}
          width={32}
          height={32}
          className="h-8 w-8 rounded-lg object-contain"
          priority
        />
        <span className="hidden sm:inline">{siteConfig.name}</span>
      </Link>

      <div className="relative z-10 mx-auto grid min-h-screen w-full max-w-6xl gap-12 px-4 py-20 md:grid-cols-2 md:items-center md:gap-16 md:px-8">
        <div className="order-2 hidden flex-col gap-8 md:order-1 md:flex">
          <div>
            <h1 className="text-4xl font-bold tracking-tight md:text-5xl">
              {t('home.downloadTitle')}
            </h1>
            <p className="mt-4 max-w-xl text-lg leading-relaxed text-muted-foreground">
              {t('home.downloadDescription')}
            </p>
          </div>

          <StoreLinks />

          <div className="relative mx-auto w-full max-w-xl">
            <div className="overflow-hidden rounded-2xl border bg-card/60 p-2 shadow-lg">
              <Image
                src="/images/finance-plans-app-device-mockup.png"
                alt={t('home.downloadTitle')}
                width={1600}
                height={1000}
                className="h-auto w-full rounded-xl object-cover"
              />
            </div>
          </div>
        </div>

        <div className="order-1 flex w-full justify-center md:order-2">
          <div className="w-full max-w-md">
            <Card className="border-2 shadow-xl">
              <CardHeader className="space-y-4 text-center">
                <div className="mb-3 space-y-2">
                  <PhilosophyQuote text={t('common.philosophy')} className="text-left" />
                </div>
                <CardTitle className="text-2xl">{t('common.welcomeBack')}</CardTitle>
              </CardHeader>
              <CardContent>
                <LoginForm />
                <p className="mt-6 text-center text-sm text-muted-foreground">
                  {t('common.noAccount')}{' '}
                  <Link
                    href="/register"
                    className="font-medium text-primary underline-offset-4 hover:underline"
                  >
                    {t('common.createOne')}
                  </Link>
                </p>
                <div className="relative my-6">
                  <div className="absolute inset-0 flex items-center">
                    <span className="w-full border-t border-border" />
                  </div>
                  <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-card px-2 text-muted-foreground">
                      {t('auth.orContinueWith')}
                    </span>
                  </div>
                </div>
                <GoogleSignInButton />
                <AppleSignInButton />
                <Button
                  variant="outline"
                  className="mt-4 w-full"
                  onClick={() => setDemoOpen(true)}
                >
                  View Demo
                </Button>
              </CardContent>
            </Card>

            <div className="mt-6 rounded-xl border bg-card/60 p-4 md:hidden">
              <p className="mb-3 text-sm font-semibold">{t('home.downloadTitle')}</p>
              <StoreLinks compact className="sm:flex-row" />
            </div>
          </div>
        </div>
      </div>

      <DemoModal open={demoOpen} onOpenChange={setDemoOpen} />
    </div>
  );
}
