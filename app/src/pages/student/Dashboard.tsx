import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { studentApi } from '@/lib/api/client';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import {
  BookOpen,
  MessageCircle,
  Bookmark,
  BarChart3,
  TrendingUp,
  Award,
  Clock,
  ChevronRight,
  Flame,
  Trophy,
  Zap,
  Target,
  ArrowRight,
  FileText,
} from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

export default function Dashboard() {
  const { user } = useAuth();

  const { data, isLoading } = useQuery({
    queryKey: ['dashboard'],
    queryFn: () => studentApi.getDashboard().then((res) => res.data),
  });

  const stats = data?.stats || {};
  const recentActivity = data?.recentActivity || [];
  const notifications = data?.notifications || [];

  const quickActions = [
    { name: 'Practice', desc: 'Chapter-wise MCQs', href: '/subjects', icon: BookOpen, gradient: 'from-violet-500 to-purple-600', shadow: 'shadow-violet-500/20' },
    { name: 'Ask Doubts', desc: 'AI Tutor', href: '/chatbot', icon: MessageCircle, gradient: 'from-cyan-500 to-blue-600', shadow: 'shadow-cyan-500/20' },
    { name: 'Bookmarks', desc: 'Saved questions', href: '/bookmarks', icon: Bookmark, gradient: 'from-amber-500 to-orange-600', shadow: 'shadow-amber-500/20' },
    { name: 'Analytics', desc: 'Your progress', href: '/analytics', icon: BarChart3, gradient: 'from-emerald-500 to-green-600', shadow: 'shadow-emerald-500/20' },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-muted-foreground text-sm mb-1">
            <Clock className="h-3.5 w-3.5" />
            <span>{new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}</span>
          </div>
          <h1 className="text-3xl md:text-4xl font-display font-bold">
            Welcome back, <span className="gradient-text">{user?.fullName?.split(' ')[0]}</span>!
          </h1>
          <p className="text-muted-foreground mt-1">
            Continue your GSEB Class 12 exam preparation
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-gradient-to-r from-orange-100 to-amber-100 dark:from-orange-500/20 dark:to-amber-500/20 border border-orange-200/50 dark:border-orange-500/20">
            <Flame className="h-5 w-5 text-orange-500" />
            <span className="font-bold text-orange-700 dark:text-orange-400">{stats.streakDays || 0} Day Streak</span>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {quickActions.map((action) => {
          const Icon = action.icon;
          return (
            <Link key={action.name} to={action.href}>
              <Card className="h-full hover:shadow-xl transition-all duration-300 hover:-translate-y-1 cursor-pointer border-border/50 group overflow-hidden">
                <CardContent className="p-5 flex flex-col items-center text-center relative">
                  <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${action.gradient} flex items-center justify-center mb-3 shadow-lg ${action.shadow} group-hover:scale-110 transition-transform`}>
                    <Icon className="h-6 w-6 text-white" />
                  </div>
                  <span className="font-display font-semibold">{action.name}</span>
                  <span className="text-xs text-muted-foreground mt-0.5">{action.desc}</span>
                </CardContent>
              </Card>
            </Link>
          );
        })}
      </div>

      {/* Stats Grid */}
      <div className="grid md:grid-cols-3 gap-5">
        {/* Overall Progress */}
        <Card className="border-border/50">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg font-display flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-primary" />
              Overall Progress
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-32" />
            ) : (
              <div className="space-y-5">
                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-muted-foreground font-medium">Average Score</span>
                    <span className="font-display font-bold text-lg">{stats.averageScore || 0}%</span>
                  </div>
                  <div className="relative">
                    <Progress value={parseFloat(stats.averageScore) || 0} className="h-3 rounded-full" />
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <div className="text-center p-3 rounded-xl bg-violet-50 dark:bg-violet-500/10 border border-violet-100 dark:border-violet-500/20">
                    <div className="text-xl font-display font-bold text-violet-600 dark:text-violet-400">{stats.totalExams || 0}</div>
                    <div className="text-[11px] text-muted-foreground font-medium">Exams</div>
                  </div>
                  <div className="text-center p-3 rounded-xl bg-pink-50 dark:bg-pink-500/10 border border-pink-100 dark:border-pink-500/20">
                    <div className="text-xl font-display font-bold text-pink-600 dark:text-pink-400">{stats.totalMockTests || 0}</div>
                    <div className="text-[11px] text-muted-foreground font-medium">Mocks</div>
                  </div>
                  <div className="text-center p-3 rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-100 dark:border-amber-500/20">
                    <div className="text-xl font-display font-bold text-amber-600 dark:text-amber-400">{stats.streakDays || 0}</div>
                    <div className="text-[11px] text-muted-foreground font-medium">Streak</div>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent Activity */}
        <Card className="md:col-span-2 border-border/50">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg font-display flex items-center gap-2">
                <Clock className="h-5 w-5 text-primary" />
                Recent Activity
              </CardTitle>
              <Link to="/analytics">
                <Button variant="ghost" size="sm" className="gap-1 text-xs font-semibold">
                  View All <ArrowRight className="h-3 w-3" />
                </Button>
              </Link>
            </div>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => <Skeleton key={i} className="h-14 rounded-xl" />)}
              </div>
            ) : recentActivity.length > 0 ? (
              <div className="space-y-2">
                {recentActivity.slice(0, 5).map((activity: any) => (
                  <div
                    key={activity.id}
                    className="flex items-center justify-between p-3 rounded-xl hover:bg-muted/50 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${activity.examType === 'mock_test'
                          ? 'bg-gradient-to-br from-pink-500 to-rose-500'
                          : 'bg-gradient-to-br from-violet-500 to-purple-500'
                        } text-white`}>
                        {activity.examType === 'mock_test' ? <Target className="h-4 w-4" /> : <BookOpen className="h-4 w-4" />}
                      </div>
                      <div>
                        <p className="font-semibold text-sm">
                          {activity.examType === 'mock_test' ? 'Mock Test' : 'Practice'} — {activity.subject?.nameEn}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(activity.startedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className={`font-display font-bold text-sm ${activity.status === 'completed' ? 'text-emerald-600' : 'text-amber-600'
                        }`}>
                        {activity.status === 'completed'
                          ? `${((activity.scoredMarks / activity.totalMarks) * 100).toFixed(0)}%`
                          : 'In Progress'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-10 text-muted-foreground">
                <BookOpen className="h-12 w-12 mx-auto mb-3 text-muted-foreground/30" />
                <p className="font-medium">No activity yet</p>
                <p className="text-sm mt-1 mb-4">Start practicing to see your progress here</p>
                <Link to="/subjects">
                  <Button variant="outline" className="gap-2 rounded-xl font-semibold">
                    <BookOpen className="h-4 w-4" /> Browse Subjects
                  </Button>
                </Link>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Notifications */}
      {notifications.length > 0 && (
        <Card className="border-border/50">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg font-display flex items-center gap-2">
              <Award className="h-5 w-5 text-primary" />
              Notifications
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {notifications.map((notification: any) => (
                <div
                  key={notification.id}
                  className="flex items-start gap-3 p-3 rounded-xl bg-gradient-to-r from-primary/5 to-transparent border border-primary/10"
                >
                  <div className="w-8 h-8 rounded-lg student-gradient flex items-center justify-center flex-shrink-0">
                    <Award className="h-4 w-4 text-white" />
                  </div>
                  <div>
                    <p className="font-semibold text-sm">{notification.title}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{notification.body}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Start Practice CTA */}
      <Card className="overflow-hidden border-0">
        <div className="student-gradient p-8 md:p-10 relative overflow-hidden">
          <div className="absolute inset-0 shimmer" />
          <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="text-white">
              <h3 className="text-2xl font-display font-bold flex items-center gap-2">
                <Zap className="h-6 w-6" />
                Ready to practice?
              </h3>
              <p className="text-white/80 mt-2 max-w-md">
                Choose a subject and start your exam preparation. Every question gets you closer to success!
              </p>
            </div>
            <Link to="/subjects">
              <Button size="lg" className="bg-white text-violet-700 hover:bg-white/90 font-semibold gap-2 shadow-xl rounded-xl">
                Start Practice
                <ChevronRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </Card>
    </div>
  );
}
