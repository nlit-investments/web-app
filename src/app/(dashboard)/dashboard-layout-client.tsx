'use client';

import { usePathname, useRouter } from 'next/navigation';
import React, { useEffect } from 'react';

import NotFound from '@/app/not-found';
import { EmailVerificationBanner } from '@/components/common/email-verification-banner';
import { Navbar } from '@/components/common/navbar';
import { Sidebar } from '@/components/common/sidebar';
import { NotificationPrompt } from '@/components/ui/notification-prompt';
import { Skeleton } from '@/components/ui/skeleton';
import { APP_CONSTANTS } from '@/config/constants';
import { authService, isFatalRefreshError } from '@/services';
import { useAuthStore } from '@/stores';

export default function DashboardLayoutClient({
  children,
}: {
  children: React.ReactNode;
}) {
  const { isAuthenticated, isLoading } = useAuthStore();
  const user = useAuthStore((s) => s.user);
  const setTokens = useAuthStore((s) => s.setTokens);
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (isLoading || isAuthenticated) {
      return;
    }

    const refreshToken =
      localStorage.getItem(APP_CONSTANTS.REFRESH_TOKEN_STORAGE_KEY) ||
      useAuthStore.getState().tokens?.refreshToken ||
      undefined;

    if (!refreshToken) {
      router.replace('/login');
      return;
    }

    const abortController = new AbortController();
    let active = true;

    authService
      .refresh(refreshToken, abortController.signal)
      .then((tokens) => {
        if (!active) {
          return;
        }

        setTokens(tokens);
        if (!useAuthStore.getState().user) {
          router.replace('/login');
        }
      })
      .catch((error) => {
        if (!active || !isFatalRefreshError(error)) {
          return;
        }

        localStorage.removeItem(APP_CONSTANTS.REFRESH_TOKEN_STORAGE_KEY);
        useAuthStore.getState().logout();
        router.replace('/login');
      });

    return () => {
      active = false;
      abortController.abort();
    };
  }, [isAuthenticated, isLoading, router, setTokens]);

  if (isLoading || !isAuthenticated) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 p-8">
        <Skeleton className="h-10 w-48" />
        <Skeleton className="h-4 w-72" />
        <Skeleton className="h-4 w-64" />
      </div>
    );
  }

  if (isAuthenticated && user && !user.isAdmin && ['/dashboard'].includes(pathname)) {
    return <NotFound />;
  }

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <NotificationPrompt />
      <EmailVerificationBanner />
      <div className="flex min-w-0 flex-1 flex-col">
        <Navbar />
        <main className="flex-1 overflow-x-hidden px-4 py-6 md:px-6 md:py-8">
          <div className="mx-auto w-full max-w-7xl">{children}</div>
        </main>
      </div>
    </div>
  );
}
