'use client';

import { format } from 'date-fns';
import { CircleHelp } from 'lucide-react';
import { useState, useMemo } from 'react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { getQuantityUnitLabel } from '@/constants/quantity-units';
import { demoPlans, demoOrders } from '@/data/demo-data';
import { getCycleCountPassed } from '@/lib/cycle';
import { useTranslation } from '@/providers/i18n-provider';
import { Order } from '@/types/order';
import { Plan } from '@/types/plan';

import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';

import type { Locale } from '@/i18n';

interface DemoModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const UNITS_PER_USD: Record<string, number> = {
  USD: 1,
  VND: 26055,
  GBP: 0.73786,
  EUR: 0.86071,
  JPY: 150,
  CNY: 7.2,
  SGD: 1.35,
  AUD: 1.52,
  CAD: 1.36,
  INR: 83,
  KRW: 1350,
};

function toUSD(amount: number, currency: string): number {
  const code = currency.toUpperCase();
  const units = UNITS_PER_USD[code] ?? 1;
  return amount / units;
}

function formatCycleUnit(cycleUnit: string, count: number, t: (label: string) => string, locale: string): string {
  const unit = cycleUnit.toLowerCase();
  if (locale === 'en') {
    if (unit === 'month' || unit === 'monthly') {
      return count === 1 ? 'month' : 'months';
    }
    if (unit === 'week' || unit === 'weekly') {
      return count === 1 ? 'week' : 'weeks';
    }
    if (unit === 'day' || unit === 'daily') {
      return count === 1 ? 'day' : 'days';
    }
    if (unit === 'year' || unit === 'yearly') {
      return count === 1 ? 'year' : 'years';
    }
  }
  return t(`plans.${cycleUnit}`);
}

function PlanRow({ plan, t, locale }: { plan: Plan; t: (key: string) => string; locale: Locale }) {
  const planOrders = demoOrders.filter((o) => o.planId === plan.id);
  const totalCost = planOrders.reduce((sum, o) => sum + Number(o.cost), 0);
  const totalUnits = planOrders.reduce((sum, o) => sum + Number(o.amount), 0);
  const avgCost = totalUnits > 0 ? totalCost / totalUnits : 0;
  const cycleCount = getCycleCountPassed(plan.createdAt, plan.cycleUnit);
  const cycleProgress =
    plan.cycle > 0
      ? Math.min(100, Math.max(0, (cycleCount / plan.cycle) * 100))
      : 0;
  const delta = cycleCount * plan.cycleAmount - totalCost;

  const deltaTone =
    delta < 0
      ? 'border-red-500/40 bg-red-500/10 text-red-700 dark:text-red-300'
      : delta === 0
        ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
        : 'border-blue-500/40 bg-blue-500/10 text-blue-700 dark:text-blue-300';

  return (
    <div className="rounded-xl border bg-card p-4">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:gap-6">
        <div className="min-w-0 flex-1 lg:max-w-60 space-y-1 flex items-center justify-between">
          <div className='overflow-hidden'>
            <div className="flex items-center gap-2 md:flex-wrap">
              <span className="text-xs font-medium uppercase tracking-[0.12em] text-muted-foreground">
                {plan.assetType}
              </span>
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                  plan.positionClosed
                    ? 'bg-red-500/10 text-red-600 dark:text-red-400'
                    : 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                }`}
              >
                {plan.positionClosed ? t('plans.closedLabel') : t('plans.activeLabel')}
              </span>

              {!plan.positionClosed && (
                <div className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-0.5 text-xs font-semibold shadow-sm lg:hidden ${deltaTone}`}>
                  <span className="text-[10px] uppercase tracking-[0.12em] opacity-80">{t('demo.toBeSpent')}:</span>
                  <span>{delta.toLocaleString()} {plan.cycleCurrency}</span>
                </div>
              )}
            </div>
            <h2 className="text-xl font-semibold truncate">{plan.assetName}</h2>
            <p className="text-sm text-muted-foreground truncate">
              {plan.cycleAmount.toLocaleString()} {plan.cycleCurrency} / {t(`plans.${plan.cycleUnit}`)}
              {!plan.positionClosed && (
                <>
                  {' · '}
                  <span className={cycleCount > plan.cycle ? 'text-red-500 dark:text-red-400' : ''}>
                    {cycleCount} / {plan.cycle} {formatCycleUnit(plan.cycleUnit, plan.cycle, t, locale)}
                  </span>
                </>
              )}
            </p>
            {!plan.positionClosed && (
              <div className="mt-2 h-1.5 w-full max-w-48 overflow-hidden rounded-full bg-muted">
                <div
                  className={`h-full rounded-full transition-all ${
                    cycleCount > plan.cycle ? 'bg-red-500' : 'bg-primary'
                  }`}
                  style={{ width: `${cycleProgress}%` }}
                />
              </div>
            )}
          </div>
          <div className="block md:hidden items-center justify-end self-end text-muted-foreground md:flex shrink-0 lg:ml-auto" style={{ marginLeft: -4 }}>
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4"><path d="m9 18 6-6-6-6"/></svg>
          </div>
        </div>

        <div className="hidden lg:flex w-full items-center lg:max-w-44 lg:shrink-0">
          {!plan.positionClosed ? (
            <div className={`w-full rounded-xl border px-3 py-2 text-left text-sm font-semibold shadow-sm ${deltaTone}`}>
              <p className="text-[10px] uppercase tracking-[0.14em] opacity-80">{t('demo.toBeSpent')}</p>
              <p className="mt-1 truncate">{delta.toLocaleString()} {plan.cycleCurrency}</p>
            </div>
          ) : (
            <div className="w-full" />
          )}
        </div>

        <div className="grid grid-cols-[auto_1fr_1fr] gap-3 border-t pt-3 text-left md:text-right md:border-t-0 md:pt-0 md:w-72 md:shrink-0">
          <div>
            <p className="text-[10px] uppercase tracking-[0.12em] text-muted-foreground">{t('demo.totalUnits')}</p>
            <p className="font-semibold text-foreground">{totalUnits.toLocaleString(undefined, { maximumFractionDigits: 2 })}</p>
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-[0.12em] text-muted-foreground">{t('demo.totalCost')}</p>
            <p className="font-semibold text-foreground truncate">{totalCost.toLocaleString()} {plan.cycleCurrency}</p>
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
              {t('common.avgPer')} {getQuantityUnitLabel(plan.quantityUnit, locale)}
            </p>
            <p className="font-semibold text-foreground truncate">{avgCost.toLocaleString(undefined, { maximumFractionDigits: 2 })} {plan.cycleCurrency}</p>
          </div>
        </div>

        <div className="hidden md:block items-center justify-end text-muted-foreground lg:flex shrink-0 lg:ml-auto">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4"><path d="m9 18 6-6-6-6"/></svg>
        </div>
      </div>
    </div>
  );
}

function OrderRow({ order, plan, t }: { order: Order; plan: Plan | undefined; t: (key: string) => string }) {
  return (
    <div className="flex items-center justify-between rounded-lg border bg-muted/40 p-3">
      <div>
        <p className="text-sm font-medium">{plan?.assetName ?? 'Unknown'}</p>
        <p className="text-xs text-muted-foreground">
          {format(new Date(order.datetime), 'MMM d, yyyy · h:mm a')}
        </p>
      </div>
      <div className="text-right text-xs">
        <p>
          {order.amount} {t('demo.units')}
        </p>
        <p className="text-muted-foreground">
          {Number(order.price).toLocaleString()} {plan?.cycleCurrency ?? 'USD'}
        </p>
      </div>
    </div>
  );
}

export function DemoModal({ open, onOpenChange }: DemoModalProps) {
  const [showPlans, setShowPlans] = useState(true);
  const { t, locale } = useTranslation();

  const maxSpending = useMemo(() => {
    return demoPlans
      .filter((p) => !p.positionClosed)
      .reduce((sum, plan) => {
        const planOrders = demoOrders.filter((o) => o.planId === plan.id);
        const totalCost = planOrders.reduce((s, o) => s + Number(o.cost), 0);
        const cycleCountPassed = getCycleCountPassed(plan.createdAt, plan.cycleUnit);
        const delta = cycleCountPassed * plan.cycleAmount - totalCost;
        return sum + toUSD(delta, plan.cycleCurrency);
      }, 0);
  }, []);

  const maxSpendingCNY = maxSpending * (UNITS_PER_USD.CNY ?? 7.2);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] max-w-5xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{t('demo.title')}</DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm text-muted-foreground">{t('demo.active')}</CardTitle>
              </CardHeader>
              <CardContent className="text-2xl font-bold">{demoPlans.filter(p => !p.positionClosed).length}</CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm text-muted-foreground">{t('demo.closed')}</CardTitle>
              </CardHeader>
              <CardContent className="text-2xl font-bold">{demoPlans.filter(p => p.positionClosed).length}</CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm text-muted-foreground">{t('demo.total')}</CardTitle>
              </CardHeader>
              <CardContent className="text-2xl font-bold">{demoPlans.length}</CardContent>
            </Card>
            <Card className="overflow-hidden border-0 bg-gradient-to-br from-[#1760F5] to-[#2451D9] text-white shadow-lg">
              <CardContent className="flex h-full flex-col justify-center p-4 sm:p-5">
                <p className="text-lg font-bold leading-tight tracking-tight sm:text-xl lg:text-2xl">
                  {maxSpendingCNY.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} CNY
                </p>
                <div className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-white/90 sm:text-base">
                  <span>
                    {maxSpending.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USD
                  </span>
                  <button
                    type="button"
                    aria-label="Login to see this content"
                    className="inline-flex rounded-full text-white/80 transition hover:text-white"
                    onClick={() => toast.info('login to see this content')}
                  >
                    <CircleHelp className="h-4 w-4" />
                  </button>
                </div>
                <p className="mt-2 text-xs text-white/75">{t('demo.maxSpending')}</p>
              </CardContent>
            </Card>
          </div>

          <div className="flex items-center justify-between">
            <h3 className="text-sm font-medium text-muted-foreground">
              {showPlans ? t('demo.plans') : t('demo.orders')}
            </h3>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowPlans(!showPlans)}
            >
              {showPlans ? t('demo.showOrders') : t('demo.showPlans')}
            </Button>
          </div>

          {showPlans ? (
            <div className="grid gap-4">
              {demoPlans.map((plan) => (
                <PlanRow key={plan.id} plan={plan} t={t} locale={locale} />
              ))}
            </div>
          ) : (
            <div className="grid gap-3">
              {demoOrders.map((order) => (
                <OrderRow
                  key={order.id}
                  order={order}
                  plan={demoPlans.find((p) => p.id === order.planId)}
                  t={t}
                />
              ))}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
