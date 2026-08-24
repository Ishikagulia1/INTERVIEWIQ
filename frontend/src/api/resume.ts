import apiClient from '@/lib/axios';
import type { ApiResponse, Pagination, Resume } from '@/types';

export const resumeApi = {
  upload: (formData: FormData) =>
    apiClient.post<ApiResponse<{ resume: Resume }>>('/resume/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),

  getLatest: () => apiClient.get<ApiResponse<{ resume: Resume }>>('/resume/latest'),

  getHistory: (params: { page?: number; limit?: number } = {}) =>
    apiClient.get<ApiResponse<{ resumes: Resume[]; pagination: Pagination }>>('/resume', { params }),

  getById: (id: string) => apiClient.get<ApiResponse<{ resume: Resume }>>(`/resume/${id}`),

  remove: (id: string) => apiClient.delete<ApiResponse<null>>(`/resume/${id}`),
};

export default resumeApi;
