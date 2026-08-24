import apiClient from '@/lib/axios';
import type { ApiResponse, Interview, InterviewResponse, Pagination, Question } from '@/types';

export interface StartInterviewPayload {
  type: 'HR' | 'Technical' | 'Company-Specific' | 'Mixed';
  companySlug?: string;
  topic?: string;
  numQuestions?: number;
}

export const interviewsApi = {
  start: (payload: StartInterviewPayload) =>
    apiClient.post<ApiResponse<{ interview: Interview; questions: Question[] }>>('/interviews/start', payload),

  getById: (id: string) => apiClient.get<ApiResponse<{ interview: Interview }>>(`/interviews/${id}`),

  submitAnswer: (interviewId: string, questionId: string, formData: FormData) =>
    apiClient.post<ApiResponse<{ response: InterviewResponse }>>(
      `/interviews/${interviewId}/answer/${questionId}`,
      formData,
      { headers: { 'Content-Type': 'multipart/form-data' } }
    ),

  skipQuestion: (interviewId: string, questionId: string) =>
    apiClient.post<ApiResponse<null>>(`/interviews/${interviewId}/skip/${questionId}`),

  complete: (interviewId: string) =>
    apiClient.post<
      ApiResponse<{
        interview: Interview;
        gamification: { xpEarned: number; totalXp: number; level: number; currentStreak: number };
      }>
    >(`/interviews/${interviewId}/complete`),

  abandon: (interviewId: string) => apiClient.post<ApiResponse<null>>(`/interviews/${interviewId}/abandon`),

  getHistory: (params: { status?: string; type?: string; page?: number; limit?: number } = {}) =>
    apiClient.get<ApiResponse<{ interviews: Interview[]; pagination: Pagination }>>('/interviews', { params }),

  getDailyChallenge: () =>
    apiClient.get<ApiResponse<{ question: Question; alreadyAttemptedToday: boolean }>>(
      '/interviews/daily-challenge'
    ),
};

export default interviewsApi;