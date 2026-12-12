'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, CheckCircle2, Loader2, PencilLine, Plus } from 'lucide-react';
import { CircleHelp } from 'lucide-react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useMemo, useRef, useState } from 'react';
import { toast } from 'sonner';

import { CreateOrderModal } from '@/components/modals/create-order-modal';
import { EditPlanModal } from '@/components/modals/edit-plan-modal';
import { SpendingProjectionModal } from '@/components/modals/spending-projection-modal';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { getTranslatedAssetName, getTranslatedAssetType } from '@/constants/asset-labels';
import { getQuantityUnitLabel } from '@/constants/quantity-units';
import { useReauthenticate } from '@/hooks/use-reauthenticate';
import { formatCycleUnit } from '@/i18n';
import { getCycleCountPassed } from '@/lib/cycle';
import { isReauthRequiredError } from '@/lib/reauth-errors';
import { useTranslation } from '@/providers/i18n-provider';
import { orderService } from '@/services/order.service';
import { planService } from '@/services/plan.service';
import { convert, convertToUsd, rateService } from '@/services/rate.service';
import { useAuthStore } from '@/stores/auth-store';


type ClosePlanArgs = void;
type UpdatePlanArgs = { assetType: string; assetName: string; cycle: number; cycleUnit: string; cycleAmount: number; cycleCurrency: string };
type CreateOrderArgs = { planId: string; price: string; datetime: string; amount: string; cost: string };
type UpdateOrderArgs = { id: string; input: { planId: string; price: string; datetime: string; amount: string; cost: string } };

export default function PlanDetailPage() {
  const searchParams = useSearchParams();
  const id = searchParams.get('id') ?? '';
  const queryClient = useQueryClient();
  const { t, locale } = useTranslation();
  const { showReauthenticate } = useReauthenticate();
  const { user } = useAuthStore();
  const [modalOpen, setModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editingOrderId, setEditingOrderId] = useState<string | null>(null);
  const [projectionModalOpen, setProjectionModalOpen] = useState(false);

  const lastClosePlanArgs = useRef<ClosePlanArgs | null>(null);
  const lastUpdatePlanArgs = useRef<UpdatePlanArgs | null>(null);
  const lastCreateOrderArgs = useRef<CreateOrderArgs | null>(null);
  const lastUpdateOrderArgs = useRef<UpdateOrderArgs | null>(null);

  const { data: plans = [], isLoading } = useQuery({
    queryKey: ['plans'],
    queryFn: () => planService.listPlans(),
  });

  const { data: orders = [] } = useQuery({
    queryKey: ['orders'],
    queryFn: () => orderService.listOrders(),
  });

  const { data: exchangeRates = { USD: 1.0 } } = useQuery({
    queryKey: ['exchangeRates'],
    queryFn: () => rateService.getRates(),
    staleTime: 60 * 1000,
    refetchInterval: 60 * 1000,
  });

  const plan = useMemo(
    () => plans.find((item) => item.id === id),
    [id, plans]
  );

  const planOrders = useMemo(
    () => orders.filter((order) => order.planId === id),
    [id, orders]
  );

  const planDelta = useMemo(() => {
    const totalCost = planOrders.reduce((sum, order) => sum + Number(order.cost || 0), 0);
    const cycleCountPassed = plan ? getCycleCountPassed(plan.createdAt, plan.cycleUnit) : 0;
    const cycleAmount = plan?.cycleAmount ?? 0;
    return cycleCountPassed * cycleAmount - totalCost;
  }, [plan, planOrders]);

  const maxSpendingUsd = useMemo(() => {
    if (!plans.length) return 0;
    return plans
      .filter((item) => !item.positionClosed)
      .reduce((sum, item) => {
        const cycleCountPassed = getCycleCountPassed(item.createdAt, item.cycleUnit);
        const totalCost = orders
          .filter((order) => order.planId === item.id)
          .reduce((acc, order) => acc + Number(order.cost || 0), 0);
        const delta = cycleCountPassed * item.cycleAmount - totalCost;
        return sum + convertToUsd(delta, item.cycleCurrency, exchangeRates);
      }, 0);
  }, [orders, plans, exchangeRates]);

  const maxSpendingTone =
    maxSpendingUsd < 0
      ? 'border-red-500/40 bg-red-500/10 text-red-700 dark:text-red-300'
      : maxSpendingUsd === 0
        ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
        : 'border-blue-500/40 bg-blue-500/10 text-blue-700 dark:text-blue-300';

  const closePlanMutation = useMutation({
    mutationFn: () => planService.updatePositionClosed(id, { positionClosed: true }),
    onSuccess: () => {
      toast.success(t('plans.closeSuccess'));
      queryClient.invalidateQueries({ queryKey: ['plans'] });
    },
    onError: (error: Error) => {
      if (isReauthRequiredError(error)) {
        lastClosePlanArgs.current = undefined;
        showReauthenticate(() => {
          closePlanMutation.mutate();
        }, error.message);
        return;
      }
      toast.error(t('plans.failedToClosePlan'), { description: error.message });
    },
  });

  const updatePlanMutation = useMutation({
    mutationFn: (input: { assetType: string; assetName: string; cycle: number; cycleUnit: string; cycleAmount: number; cycleCurrency: string }) =>
      planService.updatePlan(id, { ...input, operation: 'replace' }),
    onSuccess: () => {
      toast.success(t('plans.planUpdatedSuccessfully'));
      setEditModalOpen(false);
      queryClient.invalidateQueries({ queryKey: ['plans'] });
    },
    onError: (error: Error, variables: UpdatePlanArgs) => {
      if (isReauthRequiredError(error)) {
        lastUpdatePlanArgs.current = variables;
        showReauthenticate(() => {
          if (lastUpdatePlanArgs.current) {
            updatePlanMutation.mutate(lastUpdatePlanArgs.current);
          }
        }, error.message);
        return;
      }
      toast.error(t('plans.failedToUpdatePlan'), { description: error.message });
    },
  });

  const createOrderMutation = useMutation({
    mutationFn: orderService.createOrder,
    onSuccess: () => {
      toast.success(t('orders.createdSuccessfully'));
      setModalOpen(false);
      queryClient.invalidateQueries({ queryKey: ['orders'] });
    },
    onError: (error: Error, variables: CreateOrderArgs) => {
      if (isReauthRequiredError(error)) {
        lastCreateOrderArgs.current = variables;
        showReauthenticate(() => {
          if (lastCreateOrderArgs.current) {
            createOrderMutation.mutate(lastCreateOrderArgs.current);
          }
        }, error.message);
        return;
      }
      toast.error(t('orders.failedToCreate'), { description: error.message });
    },
  });

  const updateOrderMutation = useMutation({
    mutationFn: ({ id, input }: { id: string; input: { planId: string; price: string; datetime: string; amount: string; cost: string } }) =>
      orderService.updateOrder(id, input),
    onSuccess: () => {
      toast.success(t('orders.updatedSuccessfully'));
      setModalOpen(false);
      setEditingOrderId(null);
      queryClient.invalidateQueries({ queryKey: ['orders'] });
    },
    onError: (error: Error, variables: UpdateOrderArgs) => {
      if (isReauthRequiredError(error)) {
        lastUpdateOrderArgs.current = variables;
        showReauthenticate(() => {
          if (lastUpdateOrderArgs.current) {
            updateOrderMutation.mutate(lastUpdateOrderArgs.current);
          }
        }, error.message);
        return;
      }
      toast.error(t('orders.failedToUpdate'), { description: error.message });
    },
  });

  if (isLoading) {
    return <div className="text-sm text-muted-foreground">{t('plans.loadingPlan')}</div>;
  }

  if (!plan) {
    return (
      <div className="space-y-4">
        <Link href="/plans" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-4 w-4" />
          {t('common.backToPlans')}
        </Link>
        <div className="rounded-xl border border-dashed bg-card p-10 text-center text-muted-foreground">
          {t('plans.planNotFound')}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-24">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <Link href="/plans" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-4 w-4" />
          {t('common.backToPlans')}
        </Link>
        <div className="flex flex-wrap items-center gap-3">
          {!plan.positionClosed && 
            <div className="text-right">
              <p className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground">{t('plans.toBeSpent')}</p>
              <p className={`text-sm font-semibold ${
                planDelta < 0
                  ? 'text-red-700 dark:text-red-300'
                  : planDelta === 0
                  ? 'text-emerald-700 dark:text-emerald-300'
                  : 'text-blue-700 dark:text-blue-300'
            }`}>
              {planDelta.toLocaleString()} {plan.cycleCurrency}
            </p>
          </div>}

          {!plan.positionClosed && <div className="text-right">
            <div className="flex items-center justify-end gap-2">
              <p className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground">{t('plans.maxSpendingOnThisPlanLabel')}</p>
              {maxSpendingUsd !== 0 && (
                <button
                  onClick={() => setProjectionModalOpen(true)}
                  className="text-muted-foreground hover:text-foreground transition-colors"
                >
                  <CircleHelp className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
            <div className="flex flex-col items-end">
              <p className={`text-sm font-medium ${
                maxSpendingUsd < 0
                  ? 'text-red-700 dark:text-red-300'
                  : maxSpendingUsd === 0
                    ? 'text-emerald-700 dark:text-emerald-300'
                    : 'text-blue-700 dark:text-blue-300'
              }`}>
                {convert(maxSpendingUsd, 'USD', plan.cycleCurrency, exchangeRates).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} {plan.cycleCurrency}
              </p>
              {(user?.currency ?? 'USD').trim().toUpperCase() !== plan.cycleCurrency.trim().toUpperCase() && (
                <p className={`text-sm font-semibold ${
                  maxSpendingUsd < 0
                    ? 'text-red-700 dark:text-red-300'
                    : maxSpendingUsd === 0
                      ? 'text-emerald-700 dark:text-emerald-300'
                      : 'text-blue-700 dark:text-blue-300'
                }`}>
                  {convert(maxSpendingUsd, 'USD', user?.currency ?? 'USD', exchangeRates).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} {user?.currency ?? 'USD'}
                </p>
              )}
            </div>
          </div>}

          <div
            className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
              plan.positionClosed
                ? 'bg-red-500/10 text-red-600 dark:text-red-400'
                : 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
            }`}
          >
            {plan.positionClosed ? t('plans.closedLabel') : t('plans.activeLabel')}
          </div>
        </div>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-4">
          <CardTitle className="text-2xl">{getTranslatedAssetName(plan.assetType, plan.assetName, locale)}</CardTitle>
          <Button variant="outline" size="sm" onClick={() => setEditModalOpen(true)}>
            {t('plans.editPlan')}
          </Button>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2">
          <div>
            <p className="text-sm text-muted-foreground">{t('plans.assetType')}</p>
            <p className="text-base font-medium">{getTranslatedAssetType(plan.assetType, locale)}</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">{t('plans.cycle')}</p>
            <p className="text-base font-medium">
              {!plan.positionClosed ? (
                <span className={getCycleCountPassed(plan.createdAt, plan.cycleUnit) > plan.cycle ? 'text-red-500 dark:text-red-400' : ''}>
                  {getCycleCountPassed(plan.createdAt, plan.cycleUnit)} / {plan.cycle} {formatCycleUnit(plan.cycleUnit, t, { count: plan.cycle, lowercase: true })}
                </span>
              ) : (
                `${plan.cycle} ${formatCycleUnit(plan.cycleUnit, t, { count: plan.cycle, lowercase: true })}`
              )}
            </p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">{t('plans.cycleAmount')}</p>
            <p className="text-base font-medium">
              {plan.cycleAmount.toLocaleString()} {plan.cycleCurrency}
            </p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">{t('plans.quantityUnit')}</p>
            <p className="text-base font-medium">{getQuantityUnitLabel(plan.quantityUnit, locale)}</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">{t('common.status')}</p>
            <p className="text-base font-medium">
              {plan.positionClosed ? t('plans.closedLabel') : t('plans.activeLabel')}
            </p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">{t('plans.ordersForThisPlan')}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-3 flex-wrap">
            <div className="rounded-lg border bg-muted/20 p-3">
              <p className="text-[10px] uppercase tracking-[0.12em] text-muted-foreground">{t('plans.totalOrders')}</p>
              <p className="mt-1 text-xl font-semibold">{planOrders.length}</p>
            </div>
            <div className="rounded-lg border bg-muted/20 p-3">
              <p className="text-[10px] uppercase tracking-[0.12em] text-muted-foreground">{t('plans.total')} {getQuantityUnitLabel(plan.quantityUnit, locale)}</p>
              <p className="mt-1 text-xl font-semibold">
                {planOrders.reduce((sum, order) => sum + Number(order.amount || 0), 0).toLocaleString(undefined, { maximumFractionDigits: 8 })}
              </p>
            </div>
            <div className="rounded-lg border bg-muted/20 p-3">
              <p className="text-[10px] uppercase tracking-[0.12em] text-muted-foreground">{t('plans.totalCost')}</p>
              <p className="mt-1 text-xl font-semibold">
                {planOrders.reduce((sum, order) => sum + Number(order.cost || 0), 0).toLocaleString()} {plan.cycleCurrency}
              </p>
            </div>
            <div className="rounded-lg border bg-muted/20 p-3">
              <p className="text-[10px] uppercase tracking-[0.12em] text-muted-foreground">{t('common.avgPer')} {getQuantityUnitLabel(plan.quantityUnit, locale)}</p>
              <p className="mt-1 text-xl font-semibold">
                {(() => {
                  const totalUnits = planOrders.reduce((sum, order) => sum + Number(order.amount || 0), 0);
                  const totalCost = planOrders.reduce((sum, order) => sum + Number(order.cost || 0), 0);
                  return totalUnits > 0 ? (totalCost / totalUnits).toFixed(2) : '0.00';
                })()} {plan.cycleCurrency}
              </p>
            </div>
          </div>

          {planOrders.length === 0 ? (
            <p className="text-sm text-muted-foreground">{t('plans.noOrdersYet')}</p>
          ) : (
            planOrders.map((order) => (
              <div key={order.id} className="rounded-lg border p-3">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-medium">{order.amount} {t('orders.units')}</p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(order.datetime).toLocaleString()}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="text-right text-sm">
                      <p>{t('orders.price')}: {order.price}</p>
                      <p>{t('orders.cost')}: {order.cost}</p>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setEditingOrderId(order.id);
                        setModalOpen(true);
                      }}
                    >
                      <PencilLine className="mr-2 h-4 w-4" />
                      {t('orders.edit')}
                    </Button>
                  </div>
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>

      <div className="sticky bottom-0 inset-x-0 mt-6 rounded-xl border bg-background/95 p-4 shadow-lg backdrop-blur flex justify-end">
        <div className="flex flex-col gap-3 sm:flex-row">
          {!plan.positionClosed && <Button className="flex-1" onClick={() => setModalOpen(true)} disabled={plan.positionClosed}>
            <Plus className="mr-2 h-4 w-4" />
            {t('plans.addOrder')}
          </Button>}

          {plan.positionClosed ? (
            <p className="flex items-center justify-center text-sm font-semibold text-red-600 dark:text-red-400">
              {t('plans.planIsClosed')}
            </p>
          ) : (
            <Button
              className="flex-1"
              variant="destructive"
              onClick={() => closePlanMutation.mutate()}
              disabled={closePlanMutation.isPending}
            >
              {closePlanMutation.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  {t('plans.closingPlan')}
                </>
              ) : (
                <>
                  <CheckCircle2 className="mr-2 h-4 w-4" />
                  {t('plans.closePlan')}
                </>
              )}
            </Button>
          )}
        </div>
      </div>

      <EditPlanModal
        open={editModalOpen}
        onOpenChange={setEditModalOpen}
        initialValues={{
          assetType: plan.assetType,
          assetName: plan.assetName,
          cycle: plan.cycle,
          cycleUnit: plan.cycleUnit,
          cycleAmount: plan.cycleAmount,
          quantityUnit: plan.quantityUnit,
          cycleCurrency: plan.cycleCurrency,
        }}
        onSave={(input) => updatePlanMutation.mutate(input)}
        loading={updatePlanMutation.isPending}
      />

      <CreateOrderModal
        open={modalOpen}
        onOpenChange={(open) => {
          setModalOpen(open);
          if (!open) setEditingOrderId(null);
        }}
        plans={plans}
        defaultPlanId={editingOrderId ? undefined : plan.id}
        onCreate={(input) => {
          if (editingOrderId) {
            updateOrderMutation.mutate({ id: editingOrderId, input });
            return;
          }

          createOrderMutation.mutate(input);
        }}
        loading={createOrderMutation.isPending || updateOrderMutation.isPending}
        mode={editingOrderId ? 'edit' : 'create'}
        title={editingOrderId ? t('orders.editOrder') : t('orders.createOrder')}
        submitLabel={editingOrderId ? t('orders.saveChanges') : t('orders.createOrder')}
        initialValues={
          editingOrderId
            ? (() => {
                const order = orders.find((item) => item.id === editingOrderId);
                return order
                  ? {
                      id: order.id,
                      planId: order.planId,
                      price: order.price,
                      datetime: order.datetime,
                      amount: order.amount,
                      cost: order.cost,
                    }
                  : undefined;
              })()
            : undefined
        }
      />

      <SpendingProjectionModal
        open={projectionModalOpen}
        onOpenChange={setProjectionModalOpen}
        plans={plans}
        orders={orders}
        exchangeRates={exchangeRates}
      />
    </div>
  );
}
