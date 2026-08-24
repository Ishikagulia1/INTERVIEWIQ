import apiClient from '@/lib/axios';
import type { ApiResponse, Notification, Pagination } from '@/types';

export const notificationsApi = {
  list: (params: { isRead?: boolean; page?: number; limit?: number } = {}) =>
    apiClient.get<ApiResponse<{ notifications: Notification[]; unreadCount: number; pagination: Pagination }>>(
      '/notifications',
      { params }
    ),

  getUnreadCount: () => apiClient.get<ApiResponse<{ unreadCount: number }>>('/notifications/unread-count'),

  markAsRead: (id: string) => apiClient.patch<ApiResponse<{ notification: Notification }>>(`/notifications/${id}/read`),

  markAllAsRead: () => apiClient.patch<ApiResponse<null>>('/notifications/read-all'),

  remove: (id: string) => apiClient.delete<ApiResponse<null>>(`/notifications/${id}`),
};

export default notificationsApi;
