import { http } from '@/lib/api-client';

import type { Notification } from '@/types';

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data?: T | null;
}

export const notificationService = {
  listNotifications: async (): Promise<Notification[]> => {
    const response = await http.get<ApiResponse<Notification[]>>('/notifications');
    return response.data ?? [];
  },

  getUnreadCount: async (): Promise<number> => {
    const response = await http.get<ApiResponse<number>>('/notifications/unread-count');
    return response.data ?? 0;
  },

  markAllAsRead: async (): Promise<number> => {
    const response = await http.patch<ApiResponse<number>>('/notifications/read');
    return response.data ?? 0;
  },
};
