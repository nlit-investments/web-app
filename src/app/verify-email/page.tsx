'use client';

import { CheckCircle2, Loader2, MailX, ShieldCheck } from 'lucide-react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import * as React from 'react';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useTranslation } from '@/providers/i18n-provider';
import { authService } from '@/services/auth.service';

type VerificationState = 'loading' | 'success' | 'error';

function VerifyEmailContent() {
  const { t } = useTranslation();
  const searchParams = useSearchParams();
  const token = searchParams.get('token');
  const [state, setState] = React.useState<VerificationState>('loading');
  const [message, setMessage] = React.useState('');
  const requestedRef = React.useRef(false);

  React.useEffect(() => {
    if (requestedRef.current) {
      return;
    }
    requestedRef.current = true;

    if (!token) {
      setState('error');
      setMessage(t('auth.verifyEmailMissingToken'));
      return;
    }

    let active = true;
    authService
      .verifyEmail(token)
      .then((result) => {
        if (!active) return;
        setState('success');
        setMessage(result || t('auth.verifyEmailSuccessDescription'));
      })
      .catch((error) => {
        if (!active) return;
        setState('error');
        setMessage(
          error instanceof Error && error.message
            ? error.message
            : t('auth.verifyEmailInvalidLink')
        );
      });

    return () => {
      active = false;
    };
  }, [token, t]);

  const displayMessage =
    message || (state === 'loading' ? t('auth.verifyEmailLoadingDescription') : '');

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 py-12">
      <Card className="w-full max-w-md border-2 shadow-xl">
        <CardHeader className="space-y-4 text-center">
          <div
            className={`mx-auto flex h-12 w-12 items-center justify-center rounded-xl ${
              state === 'success'
                ? 'bg-emerald-500/10 text-emerald-600'
                : state === 'error'
                  ? 'bg-destructive/10 text-destructive'
                  : 'bg-primary/10 text-primary'
            }`}
          >
            {state === 'loading' && <Loader2 className="h-6 w-6 animate-spin" />}
            {state === 'success' && <CheckCircle2 className="h-6 w-6" />}
            {state === 'error' && <MailX className="h-6 w-6" />}
          </div>
          <div className="space-y-2">
            <CardTitle className="text-2xl">
              {state === 'loading' && t('auth.verifyEmailLoadingTitle')}
              {state === 'success' && t('auth.verifyEmailSuccessTitle')}
              {state === 'error' && t('auth.verifyEmailErrorTitle')}
            </CardTitle>
            <CardDescription>
              {state === 'loading' && t('auth.verifyEmailLoadingDescription')}
              {state === 'success' && t('auth.verifyEmailSuccessDescription')}
              {state === 'error' && t('auth.verifyEmailErrorDescription')}
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <div
            className={`rounded-lg border px-4 py-3 text-sm ${
              state === 'success'
                ? 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900/50 dark:bg-emerald-950/30 dark:text-emerald-300'
                : state === 'error'
                  ? 'border-destructive/20 bg-destructive/5 text-destructive'
                  : 'border-border bg-muted/30 text-muted-foreground'
            }`}
            role="status"
            aria-live="polite"
          >
            <div className="flex items-start gap-2">
              {state === 'success' ? <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" /> : null}
              <p>{displayMessage}</p>
            </div>
          </div>

          <div className="flex flex-col gap-3">
            <Button asChild className="w-full" size="lg">
              <Link href="/login">{t('auth.continueToSignIn')}</Link>
            </Button>
            <Button asChild variant="outline" className="w-full">
              <Link href="/">{t('auth.goToHome')}</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <React.Suspense fallback={<div className="flex min-h-screen items-center justify-center bg-background" />}>
      <VerifyEmailContent />
    </React.Suspense>
  );
}
