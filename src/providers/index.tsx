'use client';

import React from 'react';
import { Toaster } from 'sonner';

import { ReauthenticateProvider } from '@/hooks/use-reauthenticate';

import { I18nProvider } from './i18n-provider';
import { QueryProvider } from './query-provider';
import { ThemeProvider } from './theme-provider';


interface RootProviderProps {
  children: React.ReactNode;
}

export function RootProvider({ children }: RootProviderProps) {
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
    >
      <I18nProvider>
        <QueryProvider>
          <ReauthenticateProvider>
            {children}
            <Toaster position="top-right" richColors closeButton />
          </ReauthenticateProvider>
        </QueryProvider>
      </I18nProvider>
    </ThemeProvider>
  );
}
