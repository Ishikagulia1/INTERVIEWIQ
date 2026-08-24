import apiClient from '@/lib/axios';
import type { ApiResponse, Company, Pagination, Question, User } from '@/types';

export interface AdminDashboardData {
  users: { total: number; admins: number; blocked: number; newThisWeek: number };
  interviews: { total: number; completedToday: number };
  companies: { total: number; top: Array<Pick<Company, '_id' | 'name' | 'slug' | 'popularityScore' | 'totalMockInterviews'>> };
  questions: { total: number };
  resumes: { total: number; averageAtsScore: number };
}

export interface AdminUserRow extends Pick<User, '_id' | 'name' | 'email' | 'role' | 'avatar' | 'isBlocked' | 'isEmailVerified' | 'createdAt'> {
  gamification: { xp: number; totalInterviews: number };
}

export interface CreateQuestionPayload {
  text: string;
  category: string;
  topic: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  company?: string | null;
  idealAnswerPoints?: string[];
  followUpQuestions?: string[];
  tags?: string[];
  expectedDurationSeconds?: number;
}

export const adminApi = {
  getDashboard: () => apiClient.get<ApiResponse<AdminDashboardData>>('/admin/dashboard'),

  getReports: () =>
    apiClient.get<
      ApiResponse<{
        signupsByDay: Array<{ date: string; count: number }>;
        interviewsByDay: Array<{ date: string; count: number; averageScore: number }>;
      }>
    >('/admin/reports'),

  getUsers: (params: { search?: string; role?: string; isBlocked?: boolean; page?: number; limit?: number } = {}) =>
    apiClient.get<ApiResponse<{ users: AdminUserRow[]; pagination: Pagination }>>('/admin/users', { params }),

  blockUser: (id: string) => apiClient.patch<ApiResponse<{ user: User }>>(`/admin/users/${id}/block`),

  unblockUser: (id: string) => apiClient.patch<ApiResponse<{ user: User }>>(`/admin/users/${id}/unblock`),

  deleteUser: (id: string) => apiClient.delete<ApiResponse<null>>(`/admin/users/${id}`),

  getQuestions: (
    params: { search?: string; category?: string; difficulty?: string; company?: string; page?: number; limit?: number } = {}
  ) => apiClient.get<ApiResponse<{ questions: Question[]; pagination: Pagination }>>('/admin/questions', { params }),

  createQuestion: (payload: CreateQuestionPayload) =>
    apiClient.post<ApiResponse<{ question: Question }>>('/admin/questions', payload),

  updateQuestion: (id: string, payload: Partial<CreateQuestionPayload>) =>
    apiClient.put<ApiResponse<{ question: Question }>>(`/admin/questions/${id}`, payload),

  deleteQuestion: (id: string) => apiClient.delete<ApiResponse<null>>(`/admin/questions/${id}`),
};

export default adminApi;
