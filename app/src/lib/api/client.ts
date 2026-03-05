import axios, { AxiosError } from 'axios';
import type { InternalAxiosRequestConfig } from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

// Create axios instance
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
});

// Request interceptor - add auth token
apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    // Check for admin token first
    let token = localStorage.getItem('adminToken');
    if (!token) {
      token = localStorage.getItem('token');
    }

    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor - handle errors
apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authApi = {
  login: (email: string, password: string) =>
    apiClient.post('/auth/login', { email, password }),

  register: (data: {
    fullName: string;
    email: string;
    password: string;
    medium: 'gu' | 'en';
    stream: 'science_a' | 'science_b' | 'science_ab' | 'commerce' | 'arts';
    mobile?: string;
    schoolName?: string;
    district?: string;
  }) => apiClient.post('/auth/register', data),

  verifyEmail: (email: string, otp: string, purpose: string) =>
    apiClient.post('/auth/verify-email', { email, otp, purpose }),

  forgotPassword: (email: string) =>
    apiClient.post('/auth/forgot-password', { email }),

  resetPassword: (email: string, otp: string, newPassword: string) =>
    apiClient.post('/auth/reset-password', { email, otp, newPassword }),

  logout: () => apiClient.post('/auth/logout'),
  me: () => apiClient.get('/auth/me'),
};

// Student API
export const studentApi = {
  getProfile: () => apiClient.get('/student/profile'),
  updateProfile: (data: { fullName: string; mobile: string; schoolName: string; district: string; stream: string; medium: string }) =>
    apiClient.patch('/student/profile', data),
  getDashboard: () => apiClient.get('/student/dashboard'),
  getAnalytics: () => apiClient.get('/student/analytics'),
  getLeaderboard: () => apiClient.get('/student/leaderboard'),
  getNotifications: () => apiClient.get('/student/notifications'),
  markNotificationRead: (id: string) =>
    apiClient.patch(`/student/notifications/${id}/read`),
};

// Content API
export const contentApi = {
  getSubjects: () => apiClient.get('/subjects'),
  getUnits: (subjectId: string) => apiClient.get(`/subjects/${subjectId}/units`),
  getChapters: (subjectId: string) => apiClient.get(`/subjects/${subjectId}/chapters`),
  getUnitChapters: (unitId: string) => apiClient.get(`/units/${unitId}/chapters`),
  getQuestionCounts: (chapterId: string) =>
    apiClient.get(`/chapters/${chapterId}/question-counts`),
};

// Exam API
export const examApi = {
  start: (data: {
    subjectId: string;
    chapterId?: string;
    unitId?: string;
    mode: 'timed' | 'practice';
    questionTypes?: string[];
  }) => apiClient.post('/exam/start', data),

  getAttempt: (attemptId: string) => apiClient.get(`/exam/${attemptId}`),

  submitAnswer: (attemptId: string, data: {
    questionId: string;
    answer: string;
    timeTakenSec?: number;
  }) => apiClient.post(`/exam/${attemptId}/answer`, data),

  selfAssess: (attemptId: string, data: {
    questionId: string;
    assessment: 'correct' | 'partial' | 'incorrect';
    marks: number;
  }) => apiClient.post(`/exam/${attemptId}/self-assess`, data),

  complete: (attemptId: string) =>
    apiClient.post(`/exam/${attemptId}/complete`),

  getResult: (attemptId: string) =>
    apiClient.get(`/exam/${attemptId}/result`),

  getHistory: () => apiClient.get('/exam/history'),
};

// Mock Test API
export const mockTestApi = {
  checkFeasibility: (data: {
    scope: 'chapter' | 'unit' | 'subject';
    subjectId: string;
    chapterId?: string;
    unitId?: string;
  }) => apiClient.post('/mock-test/check', data),

  start: (data: {
    scope: 'chapter' | 'unit' | 'subject';
    subjectId: string;
    chapterId?: string;
    unitId?: string;
    chapterIds?: string[];
    variant?: 'full_100' | 'mini';
    mode?: 'timed' | 'practice';
  }) => apiClient.post('/mock-test/start', data),

  getAttempt: (attemptId: string) =>
    apiClient.get(`/mock-test/${attemptId}`),

  startSubjective: (attemptId: string) =>
    apiClient.post(`/mock-test/${attemptId}/start-subjective`),

  submitAnswer: (attemptId: string, data: {
    questionId: string;
    answer: string;
    timeTakenSec?: number;
  }) => apiClient.post(`/mock-test/${attemptId}/answer`, data),

  complete: (attemptId: string) =>
    apiClient.post(`/mock-test/${attemptId}/complete`),

  getResult: (attemptId: string) =>
    apiClient.get(`/mock-test/${attemptId}/result`),

  getHistory: () => apiClient.get('/mock-test/history'),
};

// Bookmark API
export const bookmarkApi = {
  getAll: () => apiClient.get('/bookmarks'),
  add: (questionId: string) => apiClient.post('/bookmarks', { questionId }),
  remove: (questionId: string) => apiClient.delete(`/bookmarks/${questionId}`),
  check: (questionId: string) => apiClient.get(`/bookmarks/check/${questionId}`),
};

// Chatbot API
export const chatbotApi = {
  createSession: (data: {
    subjectId?: string;
    chapterId?: string;
    mode?: 'chapter' | 'subject' | 'general';
    language?: 'en' | 'gu';
  }) => apiClient.post('/chatbot/session', data),

  sendMessage: (sessionId: string, message: string) => {
    return fetch(`${API_BASE_URL}/chatbot/session/${sessionId}/message`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${localStorage.getItem('token') || ''}`,
      },
      body: JSON.stringify({ message }),
    });
  },

  getHistory: (sessionId: string) =>
    apiClient.get(`/chatbot/session/${sessionId}/history`),

  getSessions: () => apiClient.get('/chatbot/sessions'),

  rateMessage: (messageId: string, wasHelpful: boolean) =>
    apiClient.patch(`/chatbot/message/${messageId}/rate`, { wasHelpful }),
};

// Admin API
export const adminApi = {
  getDashboard: () => apiClient.get('/admin/dashboard'),
  getSubjects: () => apiClient.get('/admin/subjects'),
  createSubject: (data: any) => apiClient.post('/admin/subjects', data),
  updateSubject: (id: string, data: any) => apiClient.patch(`/admin/subjects/${id}`, data),
  getStudents: (params?: { page?: number; limit?: number; search?: string }) =>
    apiClient.get('/admin/students', { params }),
  banStudent: (id: string, isBanned: boolean) =>
    apiClient.patch(`/admin/students/${id}/ban`, { isBanned }),
  getQuestions: (params?: {
    page?: number;
    limit?: number;
    subjectId?: string;
    type?: string;
    isApproved?: string;
  }) => apiClient.get('/admin/questions', { params }),
  createQuestion: (data: unknown) => apiClient.post('/admin/questions', data),
  bulkCreateQuestions: (questions: unknown[]) =>
    apiClient.post('/admin/questions/bulk', { questions }),
  updateQuestion: (id: string, data: unknown) =>
    apiClient.patch(`/admin/questions/${id}`, data),
  deleteQuestion: (id: string) => apiClient.delete(`/admin/questions/${id}`),
  approveQuestion: (id: string) =>
    apiClient.patch(`/admin/questions/${id}/approve`),

  createPastPaper: (data: any) => apiClient.post('/admin/past-papers', data),
};

// Admin Auth API
export const adminAuthApi = {
  login: (email: string, password: string) =>
    apiClient.post('/admin-auth/login', { email, password }),
  logout: () => apiClient.post('/admin-auth/logout'),
};

export default apiClient;
