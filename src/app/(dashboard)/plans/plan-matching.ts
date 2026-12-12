import { Plan } from '@/types/plan';

export type PlanMatchCandidate = Pick<Plan, 'assetType' | 'assetName' | 'cycleUnit' | 'quantityUnit' | 'cycleCurrency'>;

export function normalizePlanMatchKey(value: string): string {
  return value.trim().toLowerCase();
}

export function findMatchingPlan(plans: Plan[], candidate: PlanMatchCandidate): Plan | null {
  return (
    plans.find(
      (plan) =>
        !plan.positionClosed &&
        normalizePlanMatchKey(plan.assetType) === normalizePlanMatchKey(candidate.assetType) &&
        normalizePlanMatchKey(plan.assetName) === normalizePlanMatchKey(candidate.assetName) &&
        normalizePlanMatchKey(plan.cycleUnit) === normalizePlanMatchKey(candidate.cycleUnit) &&
        normalizePlanMatchKey(plan.quantityUnit) === normalizePlanMatchKey(candidate.quantityUnit) &&
        normalizePlanMatchKey(plan.cycleCurrency) === normalizePlanMatchKey(candidate.cycleCurrency)
    ) ?? null
  );
}
