export interface Plan {
  id: string;
  userId: string;
  assetType: string;
  assetName: string;
  cycle: number;
  cycleUnit: string;
  cycleAmount: number;
  quantityUnit: string;
  cycleCurrency: string;
  positionClosed: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreatePlanInput {
  userId: string;
  assetType: string;
  assetName: string;
  cycle: number;
  cycleUnit: string;
  cycleAmount: number;
  quantityUnit: string;
  cycleCurrency: string;
}

export interface UpdatePlanInput {
  assetType?: string;
  assetName?: string;
  cycle?: number;
  cycleUnit?: string;
  cycleAmount?: number;
  quantityUnit?: string;
  cycleCurrency?: string;
  operation?: 'add' | 'replace';
}

export interface UpdatePlanPositionClosedInput {
  positionClosed: boolean;
}
