import apiClient from '@/lib/axios';
import type { ApiResponse, User } from '@/types';

export interface UpdateProfilePayload {
  name?: string;
  profile?: Partial<User['profile']>;
}

export const usersApi = {
  getProfile: () => apiClient.get<ApiResponse<{ user: User }>>('/users/profile'),

  updateProfile: (payload: UpdateProfilePayload) =>
    apiClient.put<ApiResponse<{ user: User }>>('/users/profile', payload),

  updateAvatar: (formData: FormData) =>
    apiClient.post<ApiResponse<{ avatar: User['avatar'] }>>('/users/avatar', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),

  removeAvatar: () => apiClient.delete<ApiResponse<null>>('/users/avatar'),

  updatePreferences: (payload: Partial<User['preferences']>) =>
    apiClient.patch<ApiResponse<{ preferences: User['preferences'] }>>('/users/preferences', payload),

  deleteAccount: () => apiClient.delete<ApiResponse<null>>('/users/account'),
};

export default usersApi;
