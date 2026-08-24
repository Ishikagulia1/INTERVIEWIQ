import apiClient from '@/lib/axios';
import type { ApiResponse, User } from '@/types';

export interface AuthResponse {
  user: User;
  accessToken: string;
}

export const authApi = {
  signup: (data: { name: string; email: string; password: string; confirmPassword: string }) =>
    apiClient.post<ApiResponse<AuthResponse>>('/auth/signup', data),

  login: (data: { email: string; password: string }) =>
    apiClient.post<ApiResponse<AuthResponse>>('/auth/login', data),

  googleAuth: (idToken: string) => apiClient.post<ApiResponse<AuthResponse>>('/auth/google', { idToken }),

  logout: () => apiClient.post<ApiResponse<null>>('/auth/logout'),

  getMe: () => apiClient.get<ApiResponse<{ user: User }>>('/auth/me'),

  verifyEmail: (token: string) => apiClient.post<ApiResponse<null>>('/auth/verify-email', { token }),

  resendVerification: () => apiClient.post<ApiResponse<null>>('/auth/resend-verification'),

  forgotPassword: (email: string) => apiClient.post<ApiResponse<null>>('/auth/forgot-password', { email }),

  resetPassword: (data: { token: string; password: string; confirmPassword: string }) =>
    apiClient.post<ApiResponse<null>>('/auth/reset-password', data),

  changePassword: (data: { currentPassword: string; newPassword: string }) =>
    apiClient.post<ApiResponse<null>>('/auth/change-password', data),
};

export default authApi;
