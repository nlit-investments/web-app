'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import * as React from 'react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { useTranslation } from '@/providers/i18n-provider';
import { authService } from '@/services/auth.service';
import { useAuthStore } from '@/stores/auth-store';

export default function DeleteAccountPage() {
  const { user, isAuthenticated, isLoading, logout } = useAuthStore();
  const queryClient = useQueryClient();
  const router = useRouter();
  const { t } = useTranslation();
  const [confirmation, setConfirmation] = React.useState('');

  const deleteAccountMutation = useMutation({
    mutationFn: authService.deleteAccount,
    onSuccess: () => {
      logout();
      queryClient.clear();
      toast.success('Your account has been deleted.');
      router.replace('/login');
    },
    onError: (error) => {
      toast.error('Unable to delete your account', {
        description: error instanceof Error ? error.message : undefined,
      });
    },
  });

  if (isLoading) {
    return <main className="container mx-auto max-w-xl px-4 py-16">Loading account…</main>;
  }

  return (
    <main className="container mx-auto max-w-xl px-4 py-16">
      <section className="space-y-5 rounded-xl border bg-card p-6">
        <div className="space-y-2">
          <h1 className="text-2xl font-semibold">{t('common.deleteAccount')}</h1>
          <p className="text-sm text-muted-foreground">
            {t('common.deleteAccountDescription')}
          </p>
        </div>

        {isAuthenticated && user ? (
          <>
            <p className="text-sm">
              {t('common.account')}: <span className="font-medium">{user.email}</span>
            </p>
            <label htmlFor="account-deletion-confirmation" className="block space-y-2 text-sm font-medium">
              <span>{t('common.confirmDeleteAccount')}</span>
              <input
                id="account-deletion-confirmation"
                type="email"
                autoComplete="off"
                value={confirmation}
                onChange={(event) => setConfirmation(event.target.value)}
                placeholder={user.email}
                className="h-10 w-full rounded-md border border-input bg-background px-3 py-2 font-normal outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </label>
            <Button
              variant="destructive"
              disabled={
                confirmation.trim().toLowerCase() !== user.email.trim().toLowerCase() ||
                deleteAccountMutation.isPending
              }
              onClick={() => deleteAccountMutation.mutate(confirmation.trim())}
            >
              {deleteAccountMutation.isPending
                ? t('common.deletingAccount')
                : t('common.permanentlyDeleteAccount')}
            </Button>
          </>
        ) : (
          <div className="space-y-3">
            <p className="text-sm">
              Sign in to securely verify your account, then submit the deletion
              request from this page or the user menu.
            </p>
            <Button asChild>
              <Link href="/login">Sign in to continue</Link>
            </Button>
          </div>
        )}
      </section>
    </main>
  );
}
