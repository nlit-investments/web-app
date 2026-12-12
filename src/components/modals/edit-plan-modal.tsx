'use client';

import { Loader2, PencilLine } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';

import { Button } from '@/components/ui/button';
import Combobox from '@/components/ui/combobox';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { getAssetLabel } from '@/constants/asset-labels';
import { ASSET_OPTIONS, getAssetNames } from '@/constants/asset-options';
import { FIAT_CURRENCIES } from '@/constants/currencies';
import { getQuantityUnitLabel, QUANTITY_UNITS } from '@/constants/quantity-units';
import { useTranslation } from '@/providers/i18n-provider';

export interface EditPlanFormValues {
  assetType: string;
  assetName: string;
  cycle: number;
  cycleUnit: string;
  cycleAmount: number;
  quantityUnit: string;
  cycleCurrency: string;
}

function normalizeAssetType(assetType: string): string {
  const upper = assetType.trim().toUpperCase();
  if (getAssetNames(upper).length > 0) return upper;
  const aliases: Record<string, string> = {
    CRYPTO: 'CRYPTOCURRENCY',
    STOCKS: 'STOCK',
  };
  return aliases[upper] ?? assetType;
}

interface EditPlanModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialValues: EditPlanFormValues;
  onSave: (input: EditPlanFormValues) => void;
  loading?: boolean;
}

export function EditPlanModal({
  open,
  onOpenChange,
  initialValues,
  onSave,
  loading = false,
}: EditPlanModalProps) {
  const { t, locale } = useTranslation();
  const [assetType, setAssetType] = useState(normalizeAssetType(initialValues.assetType));
  const [assetName, setAssetName] = useState(initialValues.assetName);
  const [showCustomAssetType, setShowCustomAssetType] = useState(false);
  const [showCustomAssetName, setShowCustomAssetName] = useState(false);
  const [customAssetType, setCustomAssetType] = useState('');
  const [customAssetName, setCustomAssetName] = useState('');
  const [cycle, setCycle] = useState(initialValues.cycle);
  const [cycleUnit, setCycleUnit] = useState(initialValues.cycleUnit);
  const [cycleAmount, setCycleAmount] = useState(initialValues.cycleAmount);
  const [quantityUnit, setQuantityUnit] = useState(initialValues.quantityUnit);
  const [cycleCurrency, setCycleCurrency] = useState(initialValues.cycleCurrency);

  useEffect(() => {
    if (open) {
      setAssetType(normalizeAssetType(initialValues.assetType));
      setAssetName(initialValues.assetName);
      setCycle(initialValues.cycle);
      setCycleUnit(initialValues.cycleUnit);
      setCycleAmount(initialValues.cycleAmount);
      setQuantityUnit(initialValues.quantityUnit);
      setCycleCurrency(initialValues.cycleCurrency);
    }
  }, [initialValues, open]);

  const formIsValid = useMemo(
    () =>
      !!assetType.trim() &&
      !!assetName.trim() &&
      cycle > 0 &&
      !!cycleUnit.trim() &&
      cycleAmount >= 0 &&
      !!cycleCurrency.trim(),
    [assetType, assetName, cycle, cycleAmount, cycleCurrency, cycleUnit]
  );

  const hasChanges = useMemo(
    () =>
      assetType.trim() !== initialValues.assetType.trim() ||
      assetName.trim() !== initialValues.assetName.trim() ||
      cycle !== initialValues.cycle ||
      cycleUnit.trim().toLowerCase() !== initialValues.cycleUnit.trim().toLowerCase() ||
      cycleAmount !== initialValues.cycleAmount ||
      quantityUnit !== initialValues.quantityUnit ||
      cycleCurrency.trim().toUpperCase() !== initialValues.cycleCurrency.trim().toUpperCase(),
    [assetType, assetName, cycle, cycleUnit, cycleAmount, quantityUnit, cycleCurrency, initialValues]
  );

  const canSubmit = formIsValid && hasChanges && !loading;

  const handleSubmit = () => {
    if (!canSubmit) return;

    onSave({
      assetType: assetType.trim(),
      assetName: assetName.trim(),
      cycle,
      cycleUnit: cycleUnit.trim().toLowerCase(),
      cycleAmount,
      quantityUnit,
      cycleCurrency: cycleCurrency.trim().toUpperCase(),
    });
  };

  const content = (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>{t('plans.editPlan')}</DialogTitle>
        </DialogHeader>

        <div className="grid gap-4 py-2">
          <div className="grid gap-2">
            <label htmlFor="edit-plan-asset-type" className="text-sm font-medium">
              {t('plans.assetType')}
            </label>
            <Select
              value={assetType}
              onValueChange={(value) => {
                if (value === '__custom__') {
                  setCustomAssetType('');
                  setShowCustomAssetType(true);
                  return;
                }
                setAssetType(value);
                setAssetName(getAssetNames(value)[0] ?? '');
              }}
            >
              <SelectTrigger id="edit-plan-asset-type"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="__custom__">{t('plans.customAssetType')}...</SelectItem>
                {!Object.hasOwn(ASSET_OPTIONS, assetType) && assetType && (
                  <SelectItem value={assetType}>{assetType}</SelectItem>
                )}
                {Object.keys(ASSET_OPTIONS).map((type) => (
                  <SelectItem key={type} value={type}>{getAssetLabel(type, locale)}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid gap-2">
            <label htmlFor="edit-plan-asset-name" className="text-sm font-medium">
              {t('plans.assetName')}
            </label>
            <Select
              value={assetName}
              onValueChange={(value) => {
                if (value === '__custom__') {
                  setCustomAssetName('');
                  setShowCustomAssetName(true);
                  return;
                }
                setAssetName(value);
              }}
            >
              <SelectTrigger id="edit-plan-asset-name"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="__custom__">{t('plans.customAssetName')}...</SelectItem>
                {!getAssetNames(assetType).includes(assetName) && assetName && (
                  <SelectItem value={assetName}>{assetName}</SelectItem>
                )}
                {getAssetNames(assetType).map((name) => (
                  <SelectItem key={name} value={name}>{getAssetLabel(name, locale)}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-2">
              <label htmlFor="edit-plan-cycle" className="text-sm font-medium">
                {t('plans.cycle')}
              </label>
              <Input
                id="edit-plan-cycle"
                type="number"
                min={1}
                value={cycle}
                onChange={(e) => setCycle(Number(e.target.value) || 1)}
              />
            </div>

            <div className="grid gap-2">
              <label htmlFor="edit-plan-cycle-unit" className="text-sm font-medium">
                {t('plans.cycleUnit')}
              </label>
              <Select value={cycleUnit} onValueChange={setCycleUnit}>
                <SelectTrigger id="edit-plan-cycle-unit">
                  <SelectValue placeholder={t('plans.selectUnit')} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="day">{t('plans.day')}</SelectItem>
                  <SelectItem value="week">{t('plans.week')}</SelectItem>
                  <SelectItem value="month">{t('plans.month')}</SelectItem>
                  <SelectItem value="year">{t('plans.year')}</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-2">
              <label htmlFor="edit-plan-cycle-amount" className="text-sm font-medium">
                {t('plans.cycleAmount')}
              </label>
              <Input
                id="edit-plan-cycle-amount"
                type="number"
                min={0}
                value={cycleAmount}
                onChange={(e) => setCycleAmount(Number(e.target.value) || 0)}
              />
            </div>

            <div className="grid gap-2">
              <label htmlFor="edit-plan-cycle-currency" className="text-sm font-medium">
                {t('plans.cycleCurrency')}
              </label>
              <Combobox
                value={cycleCurrency}
                onValueChange={setCycleCurrency}
                options={FIAT_CURRENCIES}
                placeholder={t('plans.selectCurrency')}
                searchPlaceholder={t('plans.searchCurrency')}
                emptyMessage={t('plans.noCurrencyFound')}
              />
            </div>
          </div>

          <div className="grid gap-2">
            <label htmlFor="edit-plan-quantity-unit" className="text-sm font-medium">
              {t('plans.quantityUnit')}
            </label>
            <Select value={quantityUnit} onValueChange={setQuantityUnit}>
              <SelectTrigger id="edit-plan-quantity-unit">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {QUANTITY_UNITS.map((unit) => (
                  <SelectItem key={unit} value={unit}>
                    {getQuantityUnitLabel(unit, locale)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <Dialog open={showCustomAssetType} onOpenChange={setShowCustomAssetType}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader><DialogTitle>{t('plans.customAssetType')}</DialogTitle></DialogHeader>
            <Input autoFocus value={customAssetType} onChange={(event) => setCustomAssetType(event.target.value)} />
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowCustomAssetType(false)}>{t('common.cancel')}</Button>
              <Button disabled={!customAssetType.trim()} onClick={() => {
                setAssetType(customAssetType.trim());
                setAssetName('');
                setShowCustomAssetType(false);
              }}>{t('common.save')}</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <Dialog open={showCustomAssetName} onOpenChange={setShowCustomAssetName}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader><DialogTitle>{t('plans.customAssetName')}</DialogTitle></DialogHeader>
            <Input autoFocus value={customAssetName} onChange={(event) => setCustomAssetName(event.target.value)} />
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowCustomAssetName(false)}>{t('common.cancel')}</Button>
              <Button disabled={!customAssetName.trim()} onClick={() => {
                setAssetName(customAssetName.trim());
                setShowCustomAssetName(false);
              }}>{t('common.save')}</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            {t('common.cancel')}
          </Button>
          <Button onClick={handleSubmit} disabled={!canSubmit}>
            {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <PencilLine className="mr-2 h-4 w-4" />}
            {t('common.saveChanges')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );

  if (typeof window === 'undefined') return null;

  return createPortal(content, document.body);
}
