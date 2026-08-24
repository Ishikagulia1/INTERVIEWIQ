import apiClient from '@/lib/axios';
import type { Achievement, ApiResponse, Badge } from '@/types';

export const badgesApi = {
  getCatalog: () => apiClient.get<ApiResponse<{ badges: Badge[] }>>('/badges'),

  getMyAchievements: () => apiClient.get<ApiResponse<{ achievements: Achievement[] }>>('/badges/my'),

  markSeen: () => apiClient.patch<ApiResponse<null>>('/badges/my/seen'),
};

export default badgesApi;
