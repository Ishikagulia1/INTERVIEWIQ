export interface ApiResponse<T> {
  success: boolean;
  statusCode: number;
  message: string;
  data: T;
}

export interface Pagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface User {
  _id: string;
  name: string;
  email: string;
  authProvider: 'local' | 'google';
  avatar: { url: string; publicId: string };
  role: 'student' | 'admin';
  isBlocked: boolean;
  isEmailVerified: boolean;
  profile: {
    bio: string;
    linkedin: string;
    github: string;
    portfolio: string;
    college: string;
    graduationYear: number | null;
    targetRole: string;
    targetCompanies: string[];
  };
  resume: string | null;
  gamification: {
    xp: number;
    level: number;
    currentStreak: number;
    longestStreak: number;
    lastActivityDate: string | null;
    badges: string[];
    totalInterviews: number;
    totalQuestionsAttempted: number;
  };
  preferences: {
    darkMode: boolean;
    emailNotifications: boolean;
    dailyReminders: boolean;
  };
  createdAt: string;
}

export interface Company {
  _id: string;
  name: string;
  slug: string;
  logo: { url: string; publicId: string };
  description: string;
  industry: string;
  website: string;
  headquarters: string;
  difficulty: 'Easy' | 'Medium' | 'Hard' | 'Very Hard';
  hiringProcess: {
    overview: string;
    rounds: Array<{
      roundNumber: number;
      title: string;
      description: string;
      duration: string;
      type: string;
    }>;
    averageProcessDuration: string;
  };
  frequentlyAskedTopics: Array<{ topic: string; weight: number }>;
  recommendedPreparation: Array<{ title: string; description: string; resourceUrl: string }>;
  tags: string[];
  popularityScore: number;
  totalMockInterviews: number;
}

export interface Question {
  _id: string;
  text: string;
  category: string;
  topic: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  expectedDurationSeconds: number;
}

export interface Evaluation {
  communicationScore: number;
  technicalScore: number;
  grammarScore: number;
  confidenceScore: number;
  professionalismScore: number;
  starMethodScore: number;
  overallRating: number;
  strengths: string[];
  improvements: string[];
  aiSuggestions: string;
  followUpQuestions: string[];
}

export interface InterviewResponse {
  _id: string;
  question: string;
  questionText: string;
  transcript: string;
  audioUrl: string;
  durationSeconds: number;
  wasSkipped: boolean;
  evaluation: Evaluation;
}

export interface Interview {
  _id: string;
  user: string;
  type: 'HR' | 'Technical' | 'Company-Specific' | 'Mixed';
  company: Company | null;
  title: string;
  status: 'in-progress' | 'completed' | 'abandoned';
  totalQuestions: number;
  questionsAttempted: number;
  responses: InterviewResponse[];
  summary: {
    averageCommunicationScore: number;
    averageTechnicalScore: number;
    averageGrammarScore: number;
    averageConfidenceScore: number;
    averageProfessionalismScore: number;
    averageStarMethodScore: number;
    overallScore: number;
    weakTopics: string[];
    strongTopics: string[];
    overallFeedback: string;
  };
  durationSeconds: number;
  startedAt: string;
  completedAt: string | null;
  createdAt: string;
}

export interface Resume {
  _id: string;
  fileUrl: string;
  fileName: string;
  parsedData: {
    name: string;
    email: string;
    phone: string;
    skills: string[];
    projects: Array<{ title: string; description: string; technologies: string[] }>;
    experience: Array<{ company: string; role: string; duration: string; description: string }>;
    education: Array<{ institution: string; degree: string; duration: string }>;
    certifications: string[];
  };
  atsScore: number;
  missingSkills: string[];
  suggestions: Array<{ category: string; suggestion: string; priority: 'High' | 'Medium' | 'Low' }>;
  targetRole: string;
  version: number;
  isActive: boolean;
  createdAt: string;
}

export interface Badge {
  _id: string;
  name: string;
  description: string;
  icon: string;
  category: string;
  criteria: { type: string; threshold: number };
  xpReward: number;
  rarity: 'Common' | 'Rare' | 'Epic' | 'Legendary';
}

export interface Achievement {
  _id: string;
  badge: Badge;
  unlockedAt: string;
  seen: boolean;
}

export interface Notification {
  _id: string;
  type: string;
  title: string;
  message: string;
  link: string;
  isRead: boolean;
  createdAt: string;
}

export interface DashboardSummary {
  stats: {
    totalInterviews: number;
    totalQuestionsAttempted: number;
    xp: number;
    level: number;
    currentStreak: number;
    longestStreak: number;
    atsScore: number | null;
    badgesEarned: number;
  };
  weeklyAnalytics: Array<{
    date: string;
    interviewsCompleted: number;
    questionsAttempted: number;
    averageOverallScore: number;
    xpEarned: number;
  }>;
  recentInterviews: Interview[];
  weakTopics: Array<{ topic: string; averageScore: number; totalAttempts: number }>;
  recommendedPractice: Array<{ topic: string; reason: string }>;
}

export interface LeaderboardEntry {
  rank: number;
  userId: string;
  name: string;
  avatar: { url: string; publicId: string };
  xp: number;
  level: number;
  currentStreak: number;
  totalInterviews: number;
  isCurrentUser: boolean;
}
