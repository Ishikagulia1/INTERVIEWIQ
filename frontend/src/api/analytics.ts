import apiClient from '@/lib/axios';
import type { ApiResponse, DashboardSummary, LeaderboardEntry, Pagination } from '@/types';

export interface ProgressPoint {
  date: string;
  interviewsCompleted: number;
  questionsAttempted: number;
  questionsSkipped: number;
  totalPracticeSeconds: number;
  averageOverallScore: number;
  xpEarned: number;
}

export interface TopicPerformance {
  topic: string;
  averageScore: number;
  totalAttempts: number;
}

export interface CompanyPerformance {
  company: { _id: string; name: string; slug: string; logo: { url: string } };
  averageScore: number;
  totalAttempts: number;
}

export const analyticsApi = {
  getDashboard: () => apiClient.get<ApiResponse<DashboardSummary>>('/analytics/dashboard'),

  getProgress: (params: { period?: 'daily' | 'weekly' | 'monthly'; days?: number } = {}) =>
    apiClient.get<ApiResponse<{ period: string; series: ProgressPoint[] }>>('/analytics/progress', { params }),

  getTopics: () => apiClient.get<ApiResponse<{ topics: TopicPerformance[] }>>('/analytics/topics'),

  getCompanies: () => apiClient.get<ApiResponse<{ companies: CompanyPerformance[] }>>('/analytics/companies'),

  getLeaderboard: (params: { page?: number; limit?: number } = {}) =>
    apiClient.get<ApiResponse<{ leaderboard: LeaderboardEntry[]; myRank: number; pagination: Pagination }>>(
      '/analytics/leaderboard',
      { params }
    ),
};

export default analyticsApi;
