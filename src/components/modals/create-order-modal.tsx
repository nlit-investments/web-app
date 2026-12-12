'use client';

import { Loader2, PlusCircle } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { formatCycleUnit } from '@/i18n';
import { useTranslation } from '@/providers/i18n-provider';

import Combobox, { ComboboxRef } from '../ui/combobox';

import type { CreateOrderInput } from '@/types/order';
import type { Plan } from '@/types/plan';

interface CreateOrderModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  plans: Plan[];
  defaultPlanId?: string;
  onCreate: (input: CreateOrderInput) => void;
  loading?: boolean;
  mode?: 'create' | 'edit';
  initialValues?: Partial<CreateOrderInput> & { id?: string };
  submitLabel?: string;
  title?: string;
}

function formatLocalDateTimeInput(value: string) {
  if (!value) return '';

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return '';
  }

  const offset = date.getTimezoneOffset();
  const localDate = new Date(date.getTime() - offset * 60 * 1000);
  return localDate.toISOString().slice(0, 16);
}

const PRICE_DECIMAL_PLACES = 2;
const AMOUNT_DECIMAL_PLACES = 8;

function roundTo(value: number, places: number) {
  if (!Number.isFinite(value)) return value;
  const factor = 10 ** places;
  return Math.round((value + Number.EPSILON) * factor) / factor;
}

function formatDecimal(value: number, places = PRICE_DECIMAL_PLACES) {
  return String(roundTo(value, places));
}

function formatInitialDecimal(
  value: string | undefined | null,
  fallback = '0',
  places = PRICE_DECIMAL_PLACES
) {
  if (value === undefined || value === null || value === '') return fallback;
  const numeric = Number(value);
  return Number.isNaN(numeric) ? fallback : formatDecimal(numeric, places);
}

function sanitizeDecimalInput(value: string, maxFractionDigits = PRICE_DECIMAL_PLACES) {
  let result = '';
  let hasDecimalPoint = false;
  let fractionDigits = 0;

  for (const character of value) {
    if (character >= '0' && character <= '9') {
      if (hasDecimalPoint) {
        if (fractionDigits >= maxFractionDigits) continue;
        fractionDigits += 1;
      }
      result += character;
    } else if (character === '.' || character === ',') {
      if (hasDecimalPoint) continue;
      hasDecimalPoint = true;
      result += '.';
    }
  }

  return result.startsWith('.') ? `0${result}` : result;
}

export function CreateOrderModal({
  open,
  onOpenChange,
  plans,
  defaultPlanId,
  onCreate,
  loading = false,
  mode = 'create',
  initialValues,
  submitLabel,
  title,
}: CreateOrderModalProps) {
  const { t } = useTranslation();
  const [planId, setPlanId] = useState(initialValues?.planId ?? defaultPlanId ?? plans[0]?.id ?? '');
  const [price, setPrice] = useState(formatInitialDecimal(initialValues?.price));
  const [datetime, setDatetime] = useState(
    initialValues?.datetime ? formatLocalDateTimeInput(initialValues.datetime) : formatLocalDateTimeInput(new Date().toISOString())
  );
  const [amount, setAmount] = useState(
    formatInitialDecimal(initialValues?.amount, '0', AMOUNT_DECIMAL_PLACES)
  );
  const [cost, setCost] = useState(formatInitialDecimal(initialValues?.cost));
  const maxDateTime = formatLocalDateTimeInput(new Date().toISOString());
  const comboboxRef = useRef<ComboboxRef>(null)
  const [comboboxListOpen, setComboboxListOpen] = useState(false)
  const currentPlan = plans.find(p => p.id === planId);

  useEffect(() => {
    if (!open) return;

    setPlanId(initialValues?.planId ?? defaultPlanId ?? plans[0]?.id ?? '');
    setPrice(formatInitialDecimal(initialValues?.price));
    setDatetime(initialValues?.datetime ? formatLocalDateTimeInput(initialValues.datetime) : formatLocalDateTimeInput(new Date().toISOString()));
    setAmount(formatInitialDecimal(initialValues?.amount, '0', AMOUNT_DECIMAL_PLACES));
    setCost(initialValues?.cost !== undefined && initialValues?.cost !== null
      ? formatInitialDecimal(initialValues.cost)
      : (currentPlan?.cycleAmount ? formatDecimal(currentPlan.cycleAmount) : '0')
    );
  }, [defaultPlanId, initialValues, open, plans]);

  useEffect(() => {
    if (defaultPlanId) {
      setPlanId(defaultPlanId);
      return;
    }

    if (initialValues?.planId) {
      setPlanId(initialValues.planId);
      return;
    }

    setPlanId(plans[0]?.id ?? '');
  }, [defaultPlanId, initialValues?.planId, plans]);

  const formIsValid = useMemo(() => {
    const hasPlan = !!planId.trim();
    const isDateValid = !!datetime && !Number.isNaN(new Date(datetime).getTime()) && new Date(datetime) <= new Date();

    const filledFields = [price, amount, cost].filter((field) => {
      const num = Number(field);
      return field !== '' && !Number.isNaN(num) && num >= 0;
    }).length;

    return hasPlan && filledFields >= 2 && isDateValid;
  }, [amount, cost, datetime, planId, price]);

  const hasChanges = useMemo(() => {
    if (mode !== 'edit' || !initialValues) return true;
    return (
      planId !== initialValues.planId ||
      String(price) !== String(initialValues.price) ||
      datetime !== formatLocalDateTimeInput(initialValues.datetime ?? '') ||
      String(amount) !== String(initialValues.amount) ||
      String(cost) !== String(initialValues.cost)
    );
  }, [mode, initialValues, planId, price, datetime, amount, cost]);

  const canSubmit = formIsValid && hasChanges && !loading;

  function calculateMissingFields() {
    const priceNum = Number(price);
    const amountNum = Number(amount);
    const costNum = Number(cost);

    const hasPrice = !Number.isNaN(priceNum) && price !== '';
    const hasAmount = !Number.isNaN(amountNum) && amount !== '';
    const hasCost = !Number.isNaN(costNum) && cost !== '';

    let nextPrice = price;
    let nextAmount = amount;
    let nextCost = cost;

    if (hasPrice && hasAmount && hasCost) {
      if (priceNum > 0) {
        nextAmount = formatDecimal(costNum / priceNum, AMOUNT_DECIMAL_PLACES);
        setAmount(nextAmount);
      } else {
        nextAmount = '0';
        nextCost = '0';
        setAmount(nextAmount);
        setCost(nextCost);
      }
    } else if (hasPrice && hasAmount) {
      nextCost = formatDecimal(priceNum === 0 || amountNum === 0 ? 0 : priceNum * amountNum);
      setCost(nextCost);
    } else if (hasPrice && hasCost && priceNum > 0) {
      nextAmount = formatDecimal(costNum / priceNum, AMOUNT_DECIMAL_PLACES);
      setAmount(nextAmount);
    } else if (hasAmount && hasCost && amountNum > 0) {
      nextPrice = formatDecimal(costNum / amountNum);
      setPrice(nextPrice);
    }

    return { price: nextPrice, amount: nextAmount, cost: nextCost };
  }

  const handleSubmit = () => {
    if (!canSubmit) return;

    const values = calculateMissingFields();

    const date = new Date(datetime);
    if (Number.isNaN(date.getTime()) || date > new Date()) return;

    onCreate({
      planId,
      price: values.price,
      datetime: date.toISOString(),
      amount: values.amount,
      cost: values.cost,
    });
  };

  const content = (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className={`sm:max-w-xl ${comboboxListOpen? 'overflow-visible' : ''}`}>
        <DialogHeader>
          <DialogTitle>{title ?? (mode === 'edit' ? t('orders.editOrder') : t('orders.createOrder'))}</DialogTitle>
        </DialogHeader>

        <div className="grid gap-4 py-2">
          <div className="grid gap-2">
            <label className="text-sm font-medium">{t('orders.plan')}</label>
            <Combobox
              ref={comboboxRef}
              value={planId}
              onValueChange={setPlanId}
              options={plans
                .filter((plan) => !plan.positionClosed)
                .map((plan) => ({
                  value: plan.id,
                  label: `${plan.assetName} (${plan.assetType}/${formatCycleUnit(plan.cycleUnit, t)}/${plan.cycleCurrency})`,
                }))}
              placeholder={t('orders.selectOpenPlan')}
              searchPlaceholder={t('orders.searchOpenPlans')}
              emptyMessage={t('orders.noPlanFound')}
              className={defaultPlanId ? 'pointer-events-none opacity-60' : ''}
              onListToggle={setComboboxListOpen}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-2">
              <label className="text-sm font-medium">{t('orders.price')} ({plans.find(p => p.id === planId)?.cycleCurrency})</label>
              <Input
                type="number"
                min="0"
                step="0.01"
                value={price}
                onChange={(e) => {
                  setPrice(sanitizeDecimalInput(e.target.value));
                }}
              />
            </div>
            <div className="grid gap-2">
              <label className="text-sm font-medium">{t('orders.dateTime')}</label>
              <Input
                type="datetime-local"
                value={datetime}
                max={maxDateTime}
                onChange={(e) => setDatetime(e.target.value)}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-2">
              <label className="text-sm font-medium">{t('orders.amount')}</label>
              <Input
                type="number"
                min="0"
                step="0.00000001"
                value={amount}
                onChange={(e) => {
                  setAmount(sanitizeDecimalInput(e.target.value, AMOUNT_DECIMAL_PLACES))
                }}
              />
            </div>
            <div className="grid gap-2">
              <label className="text-sm font-medium">{t('orders.cost')} ({currentPlan?.cycleCurrency})</label>
              <Input
                type="number"
                min="0"
                step="0.01"
                value={cost}
                onChange={(e) => {
                  setCost(sanitizeDecimalInput(e.target.value))
                }}
              />
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            {t('common.cancel')}
          </Button>
          <Button onClick={handleSubmit} disabled={!canSubmit}>
            {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <PlusCircle className="mr-2 h-4 w-4" />}
            {submitLabel ?? (mode === 'edit' ? t('orders.saveChanges') : t('orders.createOrder'))}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );

  if (typeof window === 'undefined') return null;

  return createPortal(content, document.body);
}
