import { http } from '@/lib/api-client';
import { PaginatedResponse } from '@/types/api';
import {
  CreatePlanInput,
  Plan,
  UpdatePlanInput,
  UpdatePlanPositionClosedInput,
} from '@/types/plan';

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data?: T | null;
}

export interface ListPlansParams {
  page?: number;
  pageSize?: number;
  search?: string;
  status?: 'all' | 'open' | 'closed';
}

export const planService = {
  listPlans: async (): Promise<Plan[]> => {
    const res = await http.get<ApiResponse<Plan[]>>('/plans');
    return res.data ?? [];
  },

  listPlansPage: async (
    params: ListPlansParams = {}
  ): Promise<PaginatedResponse<Plan>> => {
    const res = await http.get<ApiResponse<PaginatedResponse<Plan>>>('/plans/page', {
      params,
    });
    if (!res.data) {
      throw new Error(res.message || 'Failed to load plans');
    }
    return res.data;
  },

  getPlan: async (id: string): Promise<Plan> => {
    const res = await http.get<ApiResponse<Plan>>(`/plans/${id}`);
    if (!res.data) {
      throw new Error(res.message || 'Plan not found');
    }
    return res.data;
  },

  createPlan: async (input: CreatePlanInput): Promise<Plan> => {
    const res = await http.post<ApiResponse<Plan>>('/plans', input);
    if (!res.data) {
      throw new Error(res.message || 'Failed to create plan');
    }
    return res.data;
  },

  updatePlan: async (id: string, input: UpdatePlanInput): Promise<Plan> => {
    const res = await http.patch<ApiResponse<Plan>>(`/plans/${id}`, input);
    if (!res.data) {
      throw new Error(res.message || 'Failed to update plan');
    }
    return res.data;
  },

  updatePositionClosed: async (
    id: string,
    input: UpdatePlanPositionClosedInput
  ): Promise<Plan> => {
    const res = await http.patch<ApiResponse<Plan>>(
      `/plans/${id}/position-closed`,
      input
    );
    if (!res.data) {
      throw new Error(res.message || 'Failed to update plan status');
    }
    return res.data;
  },
};
