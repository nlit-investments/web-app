'use client';

import { ArrowRight, CircleHelp, TrendingDown, TrendingUp } from 'lucide-react';
import Link from 'next/link';
import { useMemo } from 'react';

import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { formatCycleUnit } from '@/i18n';
import { getCycleCountPassed } from '@/lib/cycle';
import { useTranslation } from '@/providers/i18n-provider';
import { convert, convertToUsd, type ExchangeRatesMap } from '@/services/rate.service';
import { useAuthStore } from '@/stores';

import type { Order } from '@/types/order';
import type { Plan } from '@/types/plan';

interface SpendingProjectionModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  plans: Plan[];
  orders: Order[];
  exchangeRates: ExchangeRatesMap;
}

interface SpendingProjection {
  plan: Plan;
  projected: number;
  actual: number;
  variance: number;
  varianceUsd: number;
}

function formatAmount(amount: number, currency: string): string {
  return `${Math.abs(amount).toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })} ${currency}`;
}

function translate(
  t: (path: string) => string,
  key: string,
  fallback: string
): string {
  const translated = t(key);
  return translated === key ? fallback : translated;
}

function ProjectionRow({ projection }: { projection: SpendingProjection }) {
  const { t } = useTranslation();
  const isOverSpent = projection.variance < 0;
  const currency = projection.plan.cycleCurrency.trim().toUpperCase() || 'USD';

  return (
    <Link
      href={`/plans/detail?id=${encodeURIComponent(projection.plan.id)}`}
      className="block rounded-lg border bg-card p-3 transition hover:border-primary/50 hover:bg-accent/40"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate font-medium">{projection.plan.assetName}</p>
          <p className="mt-0.5 truncate text-xs text-muted-foreground">
            {projection.plan.assetType.toUpperCase()} · {projection.plan.cycleAmount.toLocaleString()} {currency} /{' '}
            {formatCycleUnit(projection.plan.cycleUnit, t, { lowercase: true })}
          </p>
        </div>
        <p
          className={`shrink-0 text-right text-sm font-semibold ${
            isOverSpent
              ? 'text-red-700 dark:text-red-300'
              : 'text-blue-700 dark:text-blue-300'
          }`}
        >
          {isOverSpent ? '-' : '+'}
          {formatAmount(projection.variance, currency)}
        </p>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
        <div className="rounded-md bg-muted/60 p-2">
          <p className="text-muted-foreground">{translate(t, 'plans.projected', 'Projected')}</p>
          <p className="mt-0.5 font-medium">
            {formatAmount(projection.projected, currency)}
          </p>
        </div>
        <div className="rounded-md bg-muted/60 p-2">
          <p className="text-muted-foreground">{translate(t, 'plans.actual', 'Actual')}</p>
          <p className="mt-0.5 font-medium">
            {formatAmount(projection.actual, currency)}
          </p>
        </div>
      </div>
    </Link>
  );
}

export function SpendingProjectionModal({
  open,
  onOpenChange,
  plans,
  orders,
  exchangeRates,
}: SpendingProjectionModalProps) {
  const { t } = useTranslation();
    const user = useAuthStore((state) => state.user);
  const userCurrency = (user?.currency ?? 'USD').trim().toUpperCase();

  const projections = useMemo(() => {
    const items = plans
      .filter((plan) => !plan.positionClosed)
      .map((plan) => {
        const planOrders = orders.filter((order) => order.planId === plan.id);
        const projected =
          getCycleCountPassed(plan.createdAt, plan.cycleUnit) * plan.cycleAmount;
        const actual = planOrders.reduce(
          (sum, order) => sum + Number(order.cost || 0),
          0
        );
        const variance = projected - actual;

        return {
          plan,
          projected,
          actual,
          variance,
          varianceUsd: convertToUsd(variance, plan.cycleCurrency, exchangeRates),
        };
      })
      .filter((projection) => Math.abs(projection.variance) > 0.000001);

    const overSpent = items
      .filter((projection) => projection.variance < 0)
      .sort((a, b) => Math.abs(b.varianceUsd) - Math.abs(a.varianceUsd));
    const notSpendingEnough = items
      .filter((projection) => projection.variance > 0)
      .sort((a, b) => Math.abs(b.varianceUsd) - Math.abs(a.varianceUsd));

    return { overSpent, notSpendingEnough };
  }, [exchangeRates, orders, plans]);

  const totalOverSpentUsd = projections.overSpent.reduce(
    (sum, projection) => sum + Math.abs(projection.varianceUsd),
    0
  );
  const totalNotSpendingEnoughUsd = projections.notSpendingEnough.reduce(
    (sum, projection) => sum + projection.varianceUsd,
    0
  );
  const hasProjectionIssues =
    projections.overSpent.length > 0 || projections.notSpendingEnough.length > 0;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] max-w-5xl overflow-y-auto">
        <DialogHeader>
          <div className="flex items-start gap-2">
            <CircleHelp className="mt-0.5 h-5 w-5 text-muted-foreground" />
            <div>
              <DialogTitle>{translate(t, 'plans.spendingProjectionNowTitle', 'Now is what matters and ...')}</DialogTitle>
              <DialogDescription
                className={`mt-1 text-left ${
                  projections.overSpent.length > 0
                    ? 'font-medium text-red-700 dark:text-red-300'
                    : 'font-medium text-foreground'
                }`}
              >
                {projections.overSpent.length > 0
                  ? translate(t, 'plans.spendingProjectionPastSubtitle', "The crowd is busy overthinking the past and worrying about the future. Don't be one of them.")
                  : translate(t, 'plans.spendingProjectionPresentSubtitle', 'The market changes, and we just have love for everything.')
                }
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        {!hasProjectionIssues ? (
          <div className="rounded-lg border border-dashed bg-muted/30 p-6 text-center text-sm text-muted-foreground">
            {translate(t, 'plans.spendingProjectionOnTrack', 'All open plans are following their projections.')}
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            <section className="min-w-0">
              <div className="mb-3 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <TrendingDown className="h-4 w-4 text-red-600 dark:text-red-400" />
                  <h3 className="text-sm font-semibold">{translate(t, 'plans.overSpent', 'Everything has potential')}</h3>
                </div>
                <Badge variant="destructive" className="flex flex-col">
                  {userCurrency !== 'USD' && (
                    <p className="truncate">
                      {convert(totalOverSpentUsd, 'USD', userCurrency, exchangeRates).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} {userCurrency}
                    </p>
                  )}
                  <div>{formatAmount(totalOverSpentUsd, 'USD')}</div>
                </Badge>
              </div>
              <div className="space-y-2">
                {projections.overSpent.length > 0 ? (
                  projections.overSpent.map((projection) => (
                    <ProjectionRow key={projection.plan.id} projection={projection} />
                  ))
                ) : (
                  <p className="rounded-lg border border-dashed p-4 text-center text-sm text-muted-foreground">
                    {translate(t, 'plans.noPlansOverSpent', 'No plans are over spent.')}
                  </p>
                )}
              </div>
            </section>

            <section className="min-w-0">
              <div className="mb-3 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                  <h3 className="text-sm font-semibold">{translate(t, 'plans.notSpendingEnough', 'Blooming')}</h3>
                </div>
                <Badge variant="secondary" className="flex flex-col text-blue-700 dark:text-blue-300">
                  {userCurrency !== 'USD' && (
                    <p className="truncate">
                      {convert(totalNotSpendingEnoughUsd, 'USD', userCurrency, exchangeRates).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} {userCurrency}
                    </p>
                  )}
                  <div>{formatAmount(totalNotSpendingEnoughUsd, 'USD')}</div>
                </Badge>
              </div>
              <div className="space-y-2">
                {projections.notSpendingEnough.length > 0 ? (
                  projections.notSpendingEnough.map((projection) => (
                    <ProjectionRow key={projection.plan.id} projection={projection} />
                  ))
                ) : (
                  <p className="rounded-lg border border-dashed p-4 text-center text-sm text-muted-foreground">
                    {translate(t, 'plans.noPlansUnderSpent', 'No plans are under their projections.')}
                  </p>
                )}
              </div>
            </section>
          </div>
        )}

        <p className="flex items-center gap-1 text-xs text-muted-foreground">
          {translate(t, 'plans.selectPlanDetails', 'Select a plan to open its details')} <ArrowRight className="h-3.5 w-3.5" />
        </p>
      </DialogContent>
    </Dialog>
  );
}
