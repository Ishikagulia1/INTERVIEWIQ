import apiClient from '@/lib/axios';
import type { ApiResponse, Company, Pagination, Question } from '@/types';

export interface CompanyListParams {
  search?: string;
  difficulty?: string;
  tag?: string;
  sort?: 'popular' | 'name' | 'newest';
  page?: number;
  limit?: number;
}

export const companiesApi = {
  list: (params: CompanyListParams = {}) =>
    apiClient.get<ApiResponse<{ companies: Company[]; pagination: Pagination }>>('/companies', { params }),

  getBySlug: (slug: string) => apiClient.get<ApiResponse<{ company: Company }>>(`/companies/${slug}`),

  getQuestions: (slug: string, params: { difficulty?: string; topic?: string; category?: string } = {}) =>
    apiClient.get<ApiResponse<{ company: Pick<Company, '_id' | 'name' | 'slug'>; questions: Question[] }>>(
      `/companies/${slug}/questions`,
      { params }
    ),

  getTags: () => apiClient.get<ApiResponse<{ tags: string[] }>>('/companies/meta/tags'),

  // Admin-only endpoints (backend enforces authorize('admin') regardless)
  adminCreate: (formData: FormData) =>
    apiClient.post<ApiResponse<{ company: Company }>>('/companies', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),

  adminUpdate: (id: string, formData: FormData) =>
    apiClient.put<ApiResponse<{ company: Company }>>(`/companies/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),

  adminDelete: (id: string) => apiClient.delete<ApiResponse<null>>(`/companies/${id}`),
};

export default companiesApi;
