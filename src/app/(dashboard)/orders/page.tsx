'use client';

import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { PencilLine, Plus, Search } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { toast } from 'sonner';

import { CreateOrderModal } from '@/components/modals/create-order-modal';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Pagination } from '@/components/ui/pagination';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useDebounce } from '@/hooks/use-debounce';
import { useReauthenticate } from '@/hooks/use-reauthenticate';
import { isReauthRequiredError } from '@/lib/reauth-errors';
import { useTranslation } from '@/providers/i18n-provider';
import { orderService } from '@/services/order.service';
import { planService } from '@/services/plan.service';

type CreateOrderArgs = { planId: string; price: string; datetime: string; amount: string; cost: string };
type UpdateOrderArgs = { id: string; input: { planId: string; price: string; datetime: string; amount: string; cost: string } };

export default function OrdersPage() {
  const queryClient = useQueryClient();
  const { t } = useTranslation();
  const { showReauthenticate } = useReauthenticate();
  const [search, setSearch] = useState('');
  const [selectedPlanId, setSelectedPlanId] = useState('all');
  const [page, setPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingOrderId, setEditingOrderId] = useState<string | null>(null);
  const debouncedSearch = useDebounce(search, 300);

  const lastCreateArgs = useRef<CreateOrderArgs | null>(null);
  const lastUpdateArgs = useRef<UpdateOrderArgs | null>(null);

  const { data: plans = [] } = useQuery({
    queryKey: ['plans'],
    queryFn: () => planService.listPlans(),
  });

  const openPlans = useMemo(
    () => plans.filter((plan) => !plan.positionClosed),
    [plans]
  );

  const { data: orders = [] } = useQuery({
    queryKey: ['orders'],
    queryFn: () => orderService.listOrders(),
  });

  const {
    data: ordersPage,
    isLoading,
    isFetching,
  } = useQuery({
    queryKey: ['orders', 'page', page, debouncedSearch, selectedPlanId],
    queryFn: () =>
      orderService.listOrdersPage({
        page,
        pageSize: 5,
        search: debouncedSearch,
        planId: selectedPlanId === 'all' ? undefined : selectedPlanId,
      }),
    placeholderData: keepPreviousData,
  });

  const pagedOrders = ordersPage?.items ?? [];
  const totalPages = ordersPage?.totalPages ?? 1;

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, selectedPlanId]);

  useEffect(() => {
    setPage((currentPage) => Math.min(currentPage, Math.max(1, totalPages)));
  }, [totalPages]);

  const createOrderMutation = useMutation({
    mutationFn: orderService.createOrder,
    onSuccess: () => {
      toast.success(t('orders.createdSuccessfully'));
      setModalOpen(false);
      queryClient.invalidateQueries({ queryKey: ['orders'] });
    },
    onError: (error: Error, variables: CreateOrderArgs) => {
      if (isReauthRequiredError(error)) {
        lastCreateArgs.current = variables;
        showReauthenticate(() => {
          if (lastCreateArgs.current) {
            createOrderMutation.mutate(lastCreateArgs.current);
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
        lastUpdateArgs.current = variables;
        showReauthenticate(() => {
          if (lastUpdateArgs.current) {
            updateOrderMutation.mutate(lastUpdateArgs.current);
          }
        }, error.message);
        return;
      }
      toast.error(t('orders.failedToUpdate'), { description: error.message });
    },
  });

  const planMap = useMemo(() => {
    const map: Record<string, (typeof plans)[number]> = {};
    for (const plan of plans) {
      map[plan.id] = plan;
      if (plan.id) {
        map[plan.id.toLowerCase()] = plan;
      }
    }
    return map;
  }, [plans]);

  return (
    <>
      <div className="space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-medium text-muted-foreground">{t('common.portfolio')}</p>
            <h1 className="text-3xl font-bold tracking-tight">{t('orders.title')}</h1>
          </div>

          <Button
            onClick={() => {
              if (openPlans.length === 0) {
                toast.error(t('orders.noOpenPlans'));
                return;
              }

              setModalOpen(true);
            }}
          >
            <Plus className="mr-2 h-4 w-4" />
            {t('orders.newOrder')}
          </Button>
        </div>

        <div className="grid gap-4 grid-cols-1 sm:grid-cols-3">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm text-muted-foreground">{t('orders.totalOrders')}</CardTitle>
            </CardHeader>
            <CardContent className="text-2xl font-bold">{orders.length}</CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm text-muted-foreground">{t('orders.trackedPlans')}</CardTitle>
            </CardHeader>
            <CardContent className="text-2xl font-bold">{new Set(orders.map((order) => order.planId)).size}</CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm text-muted-foreground">{t('orders.openPlansAvailable')}</CardTitle>
            </CardHeader>
            <CardContent className="text-2xl font-bold">{plans.filter(p => !p.positionClosed).length}</CardContent>
          </Card>
        </div>

        <div className="rounded-xl border bg-card p-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative w-full sm:max-w-xs md:max-w-sm">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={t('orders.search')}
                className="pl-9"
              />
            </div>

            <div className="w-full sm:max-w-xs">
              <Select value={selectedPlanId} onValueChange={setSelectedPlanId}>
                <SelectTrigger>
                  <SelectValue placeholder={t('orders.filterByPlan')} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{t('orders.allPlans')}</SelectItem>
                  {plans.map((plan) => (
                    <SelectItem key={plan.id} value={plan.id}>
                      {plan.assetName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        <div className="space-y-3">
          {isLoading ? (
            <div className="rounded-xl border bg-card p-6">
              <div className="h-4 w-32 animate-pulse rounded bg-muted" />
            </div>
          ) : pagedOrders.length === 0 ? (
            <div className="rounded-xl border border-dashed bg-card p-10 text-center text-muted-foreground">
              {t('orders.noOrders')}
            </div>
          ) : (
            pagedOrders.map((order) => {
              const plan = planMap[order.planId] ?? (order.planId ? planMap[order.planId.toLowerCase()] : undefined);

              return (
                <div key={order.id} className="rounded-xl border bg-card p-4">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-medium uppercase tracking-[0.12em] text-muted-foreground">
                          {plan?.assetType ?? 'Plan'}
                        </span>
                      </div>
                      <h2 className="text-xl font-semibold">{plan?.assetName ?? 'Unknown plan'}</h2>
                      <p className="text-sm text-muted-foreground">
                        {new Date(order.datetime).toLocaleString()} · {order.amount} {t('orders.units')}
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="space-y-2 text-sm text-muted-foreground">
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
              );
            })
          )}
          {!isLoading && pagedOrders.length > 0 && (
            <Pagination
              page={page}
              totalPages={totalPages}
              onPageChange={setPage}
              disabled={isFetching}
            />
          )}
        </div>
      </div>

      <CreateOrderModal
        open={modalOpen}
        onOpenChange={(open) => {
          setModalOpen(open);
          if (!open) setEditingOrderId(null);
        }}
        plans={plans}
        loading={createOrderMutation.isPending || updateOrderMutation.isPending}
        mode={editingOrderId ? 'edit' : 'create'}
        title={editingOrderId ? 'Edit order' : 'Create new order'}
        submitLabel={editingOrderId ? 'Save changes' : 'Create order'}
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
        onCreate={(input) => {
          if (!editingOrderId) {
            createOrderMutation.mutate(input);
            return;
          }

          updateOrderMutation.mutate({ id: editingOrderId, input });
        }}
      />
    </>
  );
}
