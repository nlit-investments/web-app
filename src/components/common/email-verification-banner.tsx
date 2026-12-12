'use client';

import { AlertTriangle, MailCheck, X } from 'lucide-react';
import * as React from 'react';

import { Button } from '@/components/ui/button';
import { useTranslation } from '@/providers/i18n-provider';
import { authService } from '@/services/auth.service';
import { useAuthStore } from '@/stores';

export function EmailVerificationBanner() {
  const { t } = useTranslation();
  const user = useAuthStore((state) => state.user);
  const [dismissed, setDismissed] = React.useState(false);
  const [isSending, setIsSending] = React.useState(false);
  const [sent, setSent] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  if (!user || user.emailVerified !== false || dismissed) {
    return null;
  }

  const handleResend = async () => {
    if (isSending || sent) return;
    setIsSending(true);
    setError(null);
    try {
      await authService.resendVerification(user.email);
      setSent(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to resend verification email');
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="fixed bottom-4 right-4 z-50 w-[calc(100vw-2rem)] max-w-md rounded-xl border border-amber-300 bg-amber-50 p-4 text-amber-950 shadow-2xl dark:border-amber-800 dark:bg-amber-950 dark:text-amber-100">
      <div className="flex items-start gap-3">
        <div className="mt-0.5 rounded-full bg-amber-200 p-1 text-amber-800 dark:bg-amber-900 dark:text-amber-200">
          <AlertTriangle className="h-4 w-4" />
        </div>
        <div className="min-w-0 flex-1 space-y-3">
          <p className="text-sm font-medium leading-5">
            {t('auth.emailVerificationWarning')}
          </p>
          {error ? <p className="text-xs text-red-700 dark:text-red-300">{error}</p> : null}
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="border-amber-400 bg-white text-amber-900 hover:bg-amber-100 dark:border-amber-700 dark:bg-amber-900 dark:text-amber-100 dark:hover:bg-amber-800"
              onClick={handleResend}
              disabled={isSending || sent}
            >
              <MailCheck className="mr-1.5 h-3.5 w-3.5" />
              {sent ? t('auth.verificationEmailSent') : isSending ? t('auth.sendingVerificationEmail') : t('auth.resendVerificationLink')}
            </Button>
          </div>
        </div>
        <button
          type="button"
          aria-label={t('auth.dismiss')}
          className="rounded-md p-1 text-amber-700 hover:bg-amber-100 hover:text-amber-950 dark:text-amber-300 dark:hover:bg-amber-800 dark:hover:text-amber-100"
          onClick={() => setDismissed(true)}
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
