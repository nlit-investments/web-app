'use client';

import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ChevronRight, Plus, Search } from 'lucide-react';
import { CircleHelp } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';

import { CreatePlanModal } from '@/components/modals/create-plan-modal';
import { SpendingProjectionModal } from '@/components/modals/spending-projection-modal';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Pagination } from '@/components/ui/pagination';
import { getTranslatedAssetName, getTranslatedAssetType } from '@/constants/asset-labels';
import { getQuantityUnitLabel } from '@/constants/quantity-units';
import { useDebounce } from '@/hooks/use-debounce';
import { useReauthenticate } from '@/hooks/use-reauthenticate';
import { formatCycleUnit } from '@/i18n';
import { getCycleCountPassed } from '@/lib/cycle';
import { isReauthRequiredError } from '@/lib/reauth-errors';
import { useTranslation } from '@/providers/i18n-provider';
import { orderService } from '@/services/order.service';
import { planService } from '@/services/plan.service';
import { convert, convertToUsd, rateService } from '@/services/rate.service';
import { useAuthStore } from '@/stores/auth-store';


import { findMatchingPlan } from './plan-matching';

import type { Order } from '@/types/order';

const FILTERS = ['all', 'open', 'closed'] as const;

type FilterValue = (typeof FILTERS)[number];
type CreatePlanArgs = { assetType: string; assetName: string; cycle: number; cycleUnit: string; cycleAmount: number; quantityUnit: string; cycleCurrency: string };
type UpdatePlanArgs = { id: string; cycle: number; cycleAmount: number };

export default function PlansPage() {
  const user = useAuthStore((state) => state.user);
  const queryClient = useQueryClient();
  const { t, locale } = useTranslation();
  const { showReauthenticate } = useReauthenticate();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<FilterValue>('open');
  const [page, setPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [projectionModalOpen, setProjectionModalOpen] = useState(false);
  const debouncedSearch = useDebounce(search, 300);

  const lastCreateArgs = useRef<CreatePlanArgs | null>(null);
  const lastUpdateArgs = useRef<UpdatePlanArgs | null>(null);

  const { data: allPlans = [] } = useQuery({
    queryKey: ['plans'],
    queryFn: () => planService.listPlans(),
    enabled: !!user,
  });

  const {
    data: plansPage,
    isLoading,
    isFetching,
  } = useQuery({
    queryKey: ['plans', 'page', page, debouncedSearch, statusFilter],
    queryFn: () =>
      planService.listPlansPage({
        page,
        pageSize: 5,
        search: debouncedSearch,
        status: statusFilter,
      }),
    enabled: !!user,
    placeholderData: keepPreviousData,
  });

  const pagedPlans = plansPage?.items ?? [];
  const totalPages = plansPage?.totalPages ?? 1;

  const { data: orders = [] } = useQuery({
    queryKey: ['orders'],
    queryFn: () => orderService.listOrders(),
    enabled: !!user,
  });

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, statusFilter]);

  useEffect(() => {
    setPage((currentPage) => Math.min(currentPage, Math.max(1, totalPages)));
  }, [totalPages]);

  const { data: exchangeRates = { USD: 1.0 } } = useQuery({
    queryKey: ['exchangeRates'],
    queryFn: () => rateService.getRates(),
    staleTime: 60 * 1000,
    refetchInterval: 60 * 1000,
  });

  const createPlanMutation = useMutation({
    mutationFn: (input: { assetType: string; assetName: string; cycle: number; cycleUnit: string; cycleAmount: number; quantityUnit: string; cycleCurrency: string }) =>
      planService.createPlan({
        userId: user?.id ?? '',
        ...input,
      }),
    onSuccess: () => {
      toast.success(t('plans.createdSuccessfully'));
      setModalOpen(false);
      queryClient.invalidateQueries({ queryKey: ['plans'] });
    },
    onError: (error: Error, variables: CreatePlanArgs) => {
      if (isReauthRequiredError(error)) {
        lastCreateArgs.current = variables;
        showReauthenticate(() => {
          if (lastCreateArgs.current) {
            createPlanMutation.mutate(lastCreateArgs.current);
          }
        }, error.message);
        return;
      }
      toast.error(t('plans.failedToCreatePlan'), { description: error.message });
    },
  });

  const updatePlanMutation = useMutation({
    mutationFn: ({ id, cycle, cycleAmount }: { id: string; cycle: number; cycleAmount: number }) =>
      planService.updatePlan(id, { cycle, cycleAmount, operation: 'add' }),
    onSuccess: () => {
      toast.success(t('plans.updatedSuccessfully'));
      setModalOpen(false);
      queryClient.invalidateQueries({ queryKey: ['plans'] });
    },
    onError: (error: Error, variables: UpdatePlanArgs) => {
      if (isReauthRequiredError(error)) {
        lastUpdateArgs.current = variables;
        showReauthenticate(() => {
          if (lastUpdateArgs.current) {
            updatePlanMutation.mutate(lastUpdateArgs.current);
          }
        }, error.message);
        return;
      }
      toast.error(t('plans.updateFailed'), { description: error.message });
    },
  });

  const handleCreatePlan = (input: { assetType: string; assetName: string; cycle: number; cycleUnit: string; cycleAmount: number; quantityUnit: string; cycleCurrency: string }) => {
    const matchingPlan = findMatchingPlan(allPlans, {
      assetType: input.assetType,
      assetName: input.assetName,
      cycleUnit: input.cycleUnit,
      quantityUnit: input.quantityUnit,
      cycleCurrency: input.cycleCurrency,
    });

    if (!matchingPlan) {
      createPlanMutation.mutate(input);
      return;
    }

    if (matchingPlan.positionClosed) {
      createPlanMutation.mutate(input);
      return;
    }

    const shouldUpdate = window.confirm(
      `${t('plans.existingPlanMatch')} ${matchingPlan.assetName} (${matchingPlan.assetType}) ${t('plans.updateItTo')} ${input.cycle + matchingPlan.cycle} ${formatCycleUnit(input.cycleUnit, t, { count: input.cycle + matchingPlan.cycle, lowercase: true })} ${t('plans.updateItTo')} ${input.cycleAmount + matchingPlan.cycleAmount} ${input.cycleCurrency}?`
    );

    if (!shouldUpdate) return;

    updatePlanMutation.mutate({
      id: matchingPlan.id,
      cycle: input.cycle,
      cycleAmount: input.cycleAmount,
    });
  };

  const getPlanStats = (planId: string, cycleAmount: number, createdAt: string, cycleUnit: string) => {
    const planOrders = orders.filter((order: Order) => order.planId === planId);
    const totalOrders = planOrders.length;
    const totalCost = planOrders.reduce((sum: number, order: Order) => sum + Number(order.cost || 0), 0);
    const totalUnits = planOrders.reduce((sum: number, order: Order) => sum + Number(order.amount || 0), 0);
    const averageCostPerUnit = totalUnits > 0 ? totalCost / totalUnits : 0;
    const cycleCountPassed = getCycleCountPassed(createdAt, cycleUnit);
    const delta = cycleCountPassed * cycleAmount - totalCost;

    return { totalOrders, totalCost, totalUnits, averageCostPerUnit, delta };
  };

  const openPlans = allPlans.filter((plan) => !plan.positionClosed);
  const openPlansCount = openPlans.length;
  const closedPlansCount = allPlans.filter((plan) => plan.positionClosed).length;
  const userCurrency = (user?.currency ?? 'USD').trim().toUpperCase();
  const totalRemainingToSpentUsd = openPlans.reduce((sum, plan) => {
    const stats = getPlanStats(plan.id, plan.cycleAmount, plan.createdAt, plan.cycleUnit);
    return sum + convertToUsd(stats.delta, plan.cycleCurrency, exchangeRates);
      }, 0);
  const totalRemainingTone =
    totalRemainingToSpentUsd < 0
      ? 'border-red-500/40 bg-red-500/10 text-red-700 dark:text-red-300'
      : totalRemainingToSpentUsd === 0
        ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
        : 'border-blue-500/40 bg-blue-500/10 text-blue-700 dark:text-blue-300';

  return (
    <>
      <div className="space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-medium text-muted-foreground">{t('common.portfolio')}</p>
            <h1 className="text-3xl font-bold tracking-tight">{t('plans.title')}</h1>
          </div>

          <Button onClick={() => setModalOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            {t('plans.newPlan')}
          </Button>
        </div>

        <div className="grid gap-4 grid-cols-2 lg:grid-cols-[repeat(4,1fr)]">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm text-muted-foreground">{t('plans.open')}</CardTitle>
            </CardHeader>
            <CardContent className="text-2xl font-bold">{openPlansCount}</CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm text-muted-foreground">{t('plans.closed')}</CardTitle>
            </CardHeader>
            <CardContent className="text-2xl font-bold">{closedPlansCount}</CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm text-muted-foreground">{t('plans.total')}</CardTitle>
            </CardHeader>
            <CardContent className="text-2xl font-bold">{allPlans.length}</CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm text-muted-foreground">{t('plans.maxSpending')}</CardTitle>
                <button
                  onClick={() => setProjectionModalOpen(true)}
                  className="text-muted-foreground hover:text-foreground transition-colors"
                >
                  <CircleHelp className="h-4 w-4" />
                </button>
              </div>
            </CardHeader>
            <CardContent className={`rounded-xl border px-3 py-2 text-base sm:text-lg lg:text-xl font-bold shadow-sm m-2 ${totalRemainingTone}`}>
              {userCurrency !== 'USD' && (
                <p className="truncate">
                  {convert(totalRemainingToSpentUsd, 'USD', userCurrency, exchangeRates).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} {userCurrency}
                </p>
              )}
              <p className="truncate">
                {totalRemainingToSpentUsd.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USD
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="rounded-xl border bg-card p-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative w-full sm:max-w-xs md:max-w-sm">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={t('plans.search')}
                className="pl-9"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {FILTERS.map((filter) => (
                <Button
                  key={filter}
                  variant={statusFilter === filter ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setStatusFilter(filter)}
                  className="capitalize"
                >
                  {filter === 'all' ? t('common.all') : filter === 'open' ? t('plans.filterOpen') : t('plans.filterClosed')}
                </Button>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-3">
          {isLoading ? (
            <div className="rounded-xl border bg-card p-6 text-sm text-muted-foreground">
              {t('plans.loading')}
            </div>
          ) : pagedPlans.length === 0 ? (
            <div className="rounded-xl border border-dashed bg-card p-10 text-center text-muted-foreground">
              {t('plans.empty')}
            </div>
          ) : (
            pagedPlans.map((plan) => {
              const stats = getPlanStats(plan.id, plan.cycleAmount, plan.createdAt, plan.cycleUnit);
              const cycleCountPassed = getCycleCountPassed(plan.createdAt, plan.cycleUnit);
              const cycleProgress =
                plan.cycle > 0
                  ? Math.min(100, Math.max(0, (cycleCountPassed / plan.cycle) * 100))
                  : 0;
              const deltaTone =
                stats.delta < 0
                  ? 'border-red-500/40 bg-red-500/10 text-red-700 dark:text-red-300'
                  : stats.delta === 0
                    ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                    : 'border-blue-500/40 bg-blue-500/10 text-blue-700 dark:text-blue-300';

              return (
                <Link
                  key={plan.id}
                  href={`/plans/detail?id=${encodeURIComponent(plan.id)}`}
                  className="block rounded-xl border bg-card p-4 transition hover:border-primary/50 hover:bg-accent/40"
                >
                  <div className="flex flex-col gap-4 md:flex-row md:items-center md:gap-6">
                    <div className="min-w-0 flex-1 lg:max-w-60 space-y-1 flex items-center justify-between">
                      <div className='overflow-hidden'>
                        <div className="flex items-center gap-2 md:flex-wrap">
                          <span className="text-xs font-medium uppercase tracking-[0.12em] text-muted-foreground">
                            {getTranslatedAssetType(plan.assetType, locale)}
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

                          {/* On tablet or mobile: TO BE SPENT section next to plan status text */}
                          {!plan.positionClosed && (
                            <div
                              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-0.5 text-xs font-semibold shadow-sm lg:hidden ${deltaTone}`}
                            >
                              <span className="text-[10px] uppercase tracking-[0.12em] opacity-80">{t('plans.toBeSpent')}:</span>
                              <span>{stats.delta.toLocaleString()} {plan.cycleCurrency}</span>
                            </div>
                          )}
                        </div>
                        <h2 className="text-xl font-semibold truncate">{getTranslatedAssetName(plan.assetType, plan.assetName, locale)}</h2>
                        <p className="text-sm text-muted-foreground truncate">
                          {plan.cycleAmount.toLocaleString()} {plan.cycleCurrency} / {formatCycleUnit(plan.cycleUnit, t, { lowercase: true })}
                          {!plan.positionClosed && (
                            <>
                              {' · '}
                              <span className={cycleCountPassed > plan.cycle ? 'text-red-500 dark:text-red-400' : ''}>
                                {cycleCountPassed} / {plan.cycle} {formatCycleUnit(plan.cycleUnit, t, { count: plan.cycle, lowercase: true })}
                              </span>
                            </>
                          )}
                        </p>
                        {!plan.positionClosed && (
                          <div className="mt-2 h-1.5 w-full max-w-48 overflow-hidden rounded-full bg-muted">
                            <div
                              className={`h-full rounded-full transition-all ${
                                cycleCountPassed > plan.cycle ? 'bg-red-500' : 'bg-primary'
                              }`}
                              style={{ width: `${cycleProgress}%` }}
                            />
                          </div>
                        )}
                      </div>
                      <div className="block md:hidden items-center justify-end self-end text-muted-foreground md:flex shrink-0 lg:ml-auto" style={{ marginLeft: -4 }}>
                        <ChevronRight className="h-4 w-4" />
                      </div>
                    </div>

                    {/* Desktop only: TO BE SPENT middle box */}
                    <div className="hidden lg:flex w-full items-center lg:max-w-44 lg:shrink-0">
                      {!plan.positionClosed ? (
                        <div className={`w-full rounded-xl border px-3 py-2 text-left text-sm font-semibold shadow-sm ${deltaTone}`}>
                          <p className="text-[10px] uppercase tracking-[0.14em] opacity-80">{t('plans.toBeSpent')}</p>
                          <p className="mt-1 truncate">{stats.delta.toLocaleString()} {plan.cycleCurrency}</p>
                        </div>
                      ) : (
                        <div className="w-full" />
                      )}
                    </div>

                    {/* Stats section: 3 columns grid on mobile/tablet, fixed width on desktop */}
                    <div className="grid grid-cols-[auto_1fr_1fr] gap-3 border-t pt-3 text-left md:text-right md:border-t-0 md:pt-0 md:w-88 md:shrink-0">
                      <div>
                        <p className="text-[10px] uppercase tracking-[0.12em] text-muted-foreground">{t('plans.total')} {getQuantityUnitLabel(plan.quantityUnit, locale)}</p>
                        <p className="font-semibold text-foreground">{stats.totalUnits.toLocaleString(undefined, { maximumFractionDigits: 8 })}</p>
                      </div>
                      <div>
                        <p className="text-[10px] uppercase tracking-[0.12em] text-muted-foreground">{t('plans.totalCost')}</p>
                        <p className="font-semibold text-foreground truncate">{stats.totalCost.toLocaleString()} {plan.cycleCurrency}</p>
                      </div>
                      <div>
                        <p className="text-[10px] uppercase tracking-[0.12em] text-muted-foreground">{t('common.avgPer')} {getQuantityUnitLabel(plan.quantityUnit, locale)}</p>
                        <p className="font-semibold text-foreground truncate">{stats.averageCostPerUnit.toFixed(2)} {plan.cycleCurrency}</p>
                      </div>
                    </div>

                    <div className="hidden md:block items-center justify-end text-muted-foreground lg:flex shrink-0 lg:ml-auto">
                      <ChevronRight className="h-4 w-4" />
                    </div>
                  </div>
                </Link>
              );
            })
          )}
          {!isLoading && pagedPlans.length > 0 && (
            <Pagination
              page={page}
              totalPages={totalPages}
              onPageChange={setPage}
              disabled={isFetching}
            />
          )}
        </div>
      </div>

      <CreatePlanModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        loading={createPlanMutation.isPending || updatePlanMutation.isPending}
        onCreate={handleCreatePlan}
      />

      <SpendingProjectionModal
        open={projectionModalOpen}
        onOpenChange={setProjectionModalOpen}
        plans={allPlans}
        orders={orders}
        exchangeRates={exchangeRates}
      />
    </>
  );
}
