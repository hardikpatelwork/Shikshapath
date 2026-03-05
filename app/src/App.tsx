import { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from '@/components/ui/sonner';
import { AuthProvider } from '@/contexts/AuthContext';
import { ThemeProvider } from '@/contexts/ThemeContext';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { Loader2 } from 'lucide-react';

// Protected route components
import { ProtectedRoute, AdminRoute } from '@/components/ProtectedRoute';

// Public pages - lazy loaded
const LandingPage = lazy(() => import('@/pages/public/LandingPage'));
const LoginPage = lazy(() => import('@/pages/public/LoginPage'));
const RegisterPage = lazy(() => import('@/pages/public/RegisterPage'));
const AdminLoginPage = lazy(() => import('@/pages/public/AdminLoginPage'));
const AboutPage = lazy(() => import('@/pages/public/AboutPage'));
const ContactPage = lazy(() => import('@/pages/public/ContactPage'));
const FAQPage = lazy(() => import('@/pages/public/FAQPage'));

// Student pages - lazy loaded
const StudentLayout = lazy(() => import('@/layouts/StudentLayout'));
const Dashboard = lazy(() => import('@/pages/student/Dashboard'));
const Subjects = lazy(() => import('@/pages/student/Subjects'));
const Chapters = lazy(() => import('@/pages/student/Chapters'));
const Exam = lazy(() => import('@/pages/student/Exam'));
const ExamResult = lazy(() => import('@/pages/student/ExamResult'));
const MockTest = lazy(() => import('@/pages/student/MockTest'));
const MockTestResult = lazy(() => import('@/pages/student/MockTestResult'));
const Chatbot = lazy(() => import('@/pages/student/Chatbot'));
const Bookmarks = lazy(() => import('@/pages/student/Bookmarks'));
const Analytics = lazy(() => import('@/pages/student/Analytics'));
const Profile = lazy(() => import('@/pages/student/Profile'));
const PastPapers = lazy(() => import('@/pages/student/PastPapers'));
const Leaderboard = lazy(() => import('@/pages/student/Leaderboard'));

// Admin pages - lazy loaded
const AdminLayout = lazy(() => import('@/layouts/AdminLayout'));
const AdminDashboard = lazy(() => import('@/pages/admin/AdminDashboard'));
const QuestionBank = lazy(() => import('@/pages/admin/QuestionBank'));
const AdminStudents = lazy(() => import('@/pages/admin/Students'));
const AdminPastPapers = lazy(() => import('@/pages/admin/PastPapers'));
const AdminSubjects = lazy(() => import('@/pages/admin/Subjects'));

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,
      retry: 1,
    },
  },
});

// Premium loading spinner
function LoadingSpinner() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="flex flex-col items-center gap-3">
        <div className="relative">
          <div className="w-12 h-12 rounded-2xl student-gradient animate-pulse" />
          <Loader2 className="h-6 w-6 animate-spin text-white absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
        </div>
        <p className="text-sm text-muted-foreground font-medium">Loading...</p>
      </div>
    </div>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider>
          <AuthProvider>
            <Router>
              <Suspense fallback={<LoadingSpinner />}>
                <Routes>
                  {/* Public routes */}
                  <Route path="/" element={<LandingPage />} />
                  <Route path="/login" element={<LoginPage />} />
                  <Route path="/register" element={<RegisterPage />} />
                  <Route path="/admin-login" element={<AdminLoginPage />} />
                  <Route path="/about" element={<AboutPage />} />
                  <Route path="/contact" element={<ContactPage />} />
                  <Route path="/faq" element={<FAQPage />} />

                  {/* Student routes */}
                  <Route element={<ProtectedRoute />}>
                    <Route element={<StudentLayout />}>
                      <Route path="/dashboard" element={<Dashboard />} />
                      <Route path="/subjects" element={<Subjects />} />
                      <Route path="/subjects/:subjectId/chapters" element={<Chapters />} />
                      <Route path="/exam/:attemptId" element={<Exam />} />
                      <Route path="/exam/:attemptId/result" element={<ExamResult />} />
                      <Route path="/mock-test/:attemptId" element={<MockTest />} />
                      <Route path="/mock-test/:attemptId/result" element={<MockTestResult />} />
                      <Route path="/chatbot" element={<Chatbot />} />
                      <Route path="/bookmarks" element={<Bookmarks />} />
                      <Route path="/analytics" element={<Analytics />} />
                      <Route path="/profile" element={<Profile />} />
                      <Route path="/past-papers" element={<PastPapers />} />
                      <Route path="/leaderboard" element={<Leaderboard />} />
                    </Route>
                  </Route>

                  {/* Admin routes */}
                  <Route element={<AdminRoute />}>
                    <Route element={<AdminLayout />}>
                      <Route path="/admin" element={<AdminDashboard />} />
                      <Route path="/admin/questions" element={<QuestionBank />} />
                      <Route path="/admin/students" element={<AdminStudents />} />
                      <Route path="/admin/past-papers" element={<AdminPastPapers />} />
                      <Route path="/admin/subjects" element={<AdminSubjects />} />
                    </Route>
                  </Route>

                  {/* Fallback */}
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </Suspense>
            </Router>
            <Toaster position="top-right" />
          </AuthProvider>
        </ThemeProvider>
      </QueryClientProvider>
    </ErrorBoundary>
  );
}

export default App;
