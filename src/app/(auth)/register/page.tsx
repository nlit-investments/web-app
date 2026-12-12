'use client';

import { BadgeCheck, Sparkles } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

import { PhilosophyQuote } from '@/components/common/philosophy-quote';
import { StoreLinks } from '@/components/common/store-links';
import { RegisterForm } from '@/components/forms/register-form';
import { DemoModal } from '@/components/modals/demo-modal';
import { AppleSignInButton } from '@/components/ui/apple-signin-button';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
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

export default function RegisterPage() {
  const { t } = useTranslation();
  const router = useRouter();
  const [demoOpen, setDemoOpen] = useState(false);
  const { isAuthenticated } = useAuthStore();
  const setTokens = useAuthStore((state) => state.setTokens);
  const benefits = [
    t('home.highlight1'),
    t('home.highlight2'),
    t('home.highlight3'),
    t('home.highlight4'),
  ];

  useEffect(() => {
    if (isAuthenticated) {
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
        const state = useAuthStore.getState();
        setTokens(tokens);

        const from = new URLSearchParams(window.location.search).get('from');
        const destination =
          from?.startsWith('/') && !from.startsWith('//')
            ? from
            : state.user?.isAdmin
              ? '/dashboard'
              : '/plans';
        router.replace(destination);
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
  }, []);

  return (
    <div className="relative min-h-screen overflow-hidden bg-background">
      <div className="absolute inset-0 bg-[linear-gradient(to_right,hsl(var(--border))_1px,transparent_1px),linear-gradient(to_bottom,hsl(var(--border))_1px,transparent_1px)] bg-[size:4rem_4rem] opacity-60 [mask-image:radial-gradient(ellipse_80%_60%_at_50%_40%,#000_40%,transparent_100%)]" />
      
      {/* Auto-prompt Google sign-in for unprotected screens */}
      <GoogleSignInPrompt autoPrompt={true} />

      <Link
        href="/"
        className="absolute left-8 top-6 z-10 flex items-center gap-2 text-sm font-semibold z-20"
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
            <h1 className="text-4xl font-bold tracking-tight md:text-4xl">
              <span className="bg-gradient-to-r from-primary to-blue-500 bg-clip-text text-transparent">
                {t('home.title')}
              </span>
            </h1>
            <PhilosophyQuote
              text={t('common.philosophy')}
              className="mt-4 text-left"
            />
          </div>
          <ul className="space-y-3">
            {benefits.map((item) => (
              <li key={item} className="flex items-start gap-3">
                <span className="mt-0.5 flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                  <BadgeCheck className="h-4 w-4" />
                </span>
                <span className="text-sm font-medium leading-relaxed">{item}</span>
              </li>
            ))}
          </ul>
          <div className="overflow-hidden rounded-xl border bg-card/80 shadow-sm">
            <div className="flex items-center justify-between border-b bg-muted/40 px-4 py-2.5">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                <span className="text-xs font-semibold">{t('plans.title')}</span>
              </div>
              <span className="rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                {t('plans.activeLabel')}
              </span>
            </div>
            <div className="space-y-3.5 p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[10px] font-medium uppercase tracking-[0.12em] text-muted-foreground">
                    Crypto
                  </p>
                  <p className="text-lg font-semibold leading-tight">Bitcoin</p>
                  <p className="text-xs text-muted-foreground">$500 / month</p>
                </div>
                <div className="text-right">
                  <p className="text-[10px] uppercase tracking-[0.1em] text-muted-foreground">
                    {t('plans.cycle')}
                  </p>
                  <p className="text-sm font-semibold">8 / 12</p>
                </div>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                <div className="h-full w-2/3 rounded-full bg-primary" />
              </div>
              <div className="grid grid-cols-3 gap-2 text-xs">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.1em] text-muted-foreground">
                    {t('plans.totalUnits')}
                  </p>
                  <p className="mt-0.5 font-semibold">0.0842</p>
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-[0.1em] text-muted-foreground">
                    {t('plans.totalCost')}
                  </p>
                  <p className="mt-0.5 font-semibold">$4,000</p>
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-[0.1em] text-muted-foreground">
                    {t('plans.avgPerUnit')}
                  </p>
                  <p className="mt-0.5 font-semibold">$47,506</p>
                </div>
              </div>
              <div className="flex items-center justify-between rounded-lg border border-primary/20 bg-primary/5 px-3 py-2 text-xs">
                <span className="font-medium uppercase tracking-[0.1em] text-muted-foreground">
                  {t('plans.toBeSpent')}
                </span>
                <span className="font-semibold text-primary">$2,000 USD</span>
              </div>
            </div>
          </div>
          <div className="rounded-xl border bg-card/60 p-4">
            <p className="mb-3 text-sm font-semibold">{t('home.downloadTitle')}</p>
            <p className="mb-4 text-sm text-muted-foreground">{t('home.downloadDescription')}</p>
            <StoreLinks compact />
          </div>
        </div>

        <div className="order-1 flex w-full justify-center md:order-2">
          <div className="w-full max-w-md">
            <Card className="border-2 shadow-xl">
              <CardHeader className="space-y-3 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Sparkles className="h-6 w-6" />
                </div>
                <div className="space-y-1.5">
                  <CardTitle className="text-2xl">{t('common.createYourAccount')}</CardTitle>
                  <CardDescription>
                    {t('auth.createAccountSubtitle')}
                  </CardDescription>
                </div>
              </CardHeader>
              <CardContent>
                <RegisterForm />
                <p className="mt-6 text-center text-sm text-muted-foreground">
                  {t('common.alreadyHaveAccount')}{' '}
                  <Link
                    href="/login"
                    className="font-medium text-primary underline-offset-4 hover:underline"
                  >
                    {t('common.signIn')}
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
          </div>
        </div>
      </div>

      <DemoModal open={demoOpen} onOpenChange={setDemoOpen} />
    </div>
  );
}
