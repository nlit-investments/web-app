import { http } from '@/lib/api-client';
import { PaginatedResponse } from '@/types/api';
import { CreateOrderInput, Order, UpdateOrderInput } from '@/types/order';

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data?: T | null;
}

export interface ListOrdersParams {
  page?: number;
  pageSize?: number;
  search?: string;
  planId?: string;
}

export const orderService = {
  listOrders: async (): Promise<Order[]> => {
    const res = await http.get<ApiResponse<Order[]>>('/orders');
    return res.data ?? [];
  },

  listOrdersPage: async (
    params: ListOrdersParams = {}
  ): Promise<PaginatedResponse<Order>> => {
    const res = await http.get<ApiResponse<PaginatedResponse<Order>>>('/orders/page', {
      params,
    });
    if (!res.data) {
      throw new Error(res.message || 'Failed to load orders');
    }
    return res.data;
  },

  getOrder: async (id: string): Promise<Order> => {
    const res = await http.get<ApiResponse<Order>>(`/orders/${id}`);
    if (!res.data) {
      throw new Error(res.message || 'Order not found');
    }
    return res.data;
  },

  createOrder: async (input: CreateOrderInput): Promise<Order> => {
    const res = await http.post<ApiResponse<Order>>('/orders', input);
    if (!res.data) {
      throw new Error(res.message || 'Failed to create order');
    }
    return res.data;
  },

  updateOrder: async (id: string, input: UpdateOrderInput): Promise<Order> => {
    const res = await http.put<ApiResponse<Order>>(`/orders/${id}`, input);
    if (!res.data) {
      throw new Error(res.message || 'Failed to update order');
    }
    return res.data;
  },
};
