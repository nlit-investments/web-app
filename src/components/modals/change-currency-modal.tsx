'use client';

import { Loader2 } from 'lucide-react';
import * as React from 'react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import Combobox from '@/components/ui/combobox';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { FIAT_CURRENCIES } from '@/constants/currencies';
import { useReauthenticate } from '@/hooks/use-reauthenticate';
import { isReauthRequiredError } from '@/lib/reauth-errors';
import { useTranslation } from '@/providers/i18n-provider';
import { authService } from '@/services/auth.service';
import { useAuthStore } from '@/stores/auth-store';

interface ChangeCurrencyModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ChangeCurrencyModal({ open, onOpenChange }: ChangeCurrencyModalProps) {
  const { t } = useTranslation();
  const user = useAuthStore((state) => state.user);
  const setUser = useAuthStore((state) => state.setUser);
  const { showReauthenticate } = useReauthenticate();
  const [currency, setCurrency] = React.useState(
    (user?.currency ?? 'USD').trim().toUpperCase()
  );
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [comboboxListOpen, setComboboxListOpen] = React.useState(false);

  const currentCurrency = (user?.currency ?? 'USD').trim().toUpperCase();

  React.useEffect(() => {
    if (open) {
      setCurrency((user?.currency ?? 'USD').trim().toUpperCase());
      setError(null);
      setIsSubmitting(false);
    }
  }, [open, user?.currency]);

  async function submitCurrency(nextCurrency: string) {
    setIsSubmitting(true);
    setError(null);

    try {
      const updatedUser = await authService.updateCurrency(nextCurrency);
      setUser(updatedUser);
      setCurrency(updatedUser.currency ?? nextCurrency);
      onOpenChange(false);
      toast.success(t('auth.currencyUpdated'));
    } catch (submissionError) {
      if (isReauthRequiredError(submissionError)) {
        showReauthenticate(
          () => {
            void submitCurrency(nextCurrency);
          },
          submissionError instanceof Error ? submissionError.message : undefined
        );
        return;
      }

      setError(submissionError instanceof Error ? submissionError.message : t('auth.currencyUpdateFailed'));
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    const normalizedCurrency = currency.trim().toUpperCase();
    if (!normalizedCurrency || normalizedCurrency === currentCurrency || isSubmitting) return;

    void submitCurrency(normalizedCurrency);
  }

  const content = (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) {
          setError(null);
          setIsSubmitting(false);
        }
        onOpenChange(nextOpen);
      }}
    >
      <DialogContent className={`sm:max-w-md ${comboboxListOpen? 'overflow-visible' : ''}`}>
        <DialogHeader>
          <DialogTitle>{t('auth.changeCurrency')}</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid gap-2">
            <label className="text-sm font-medium">{t('plans.selectCurrency')}</label>
            <Combobox
              value={currency}
              onValueChange={(value) => setCurrency(value.trim().toUpperCase())}
              options={FIAT_CURRENCIES}
              placeholder={t('plans.selectCurrency')}
              searchPlaceholder={t('plans.searchCurrency')}
              emptyMessage={t('plans.noCurrencyFound')}
              onListToggle={setComboboxListOpen}
            />
          </div>

          {error && <p className="text-sm font-medium text-destructive">{error}</p>}

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={isSubmitting}>
              {t('common.cancel')}
            </Button>
            <Button type="submit" disabled={!currency.trim() || currency.trim().toUpperCase() === currentCurrency || isSubmitting}>
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                t('common.saveChanges')
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );

  return content;
}
