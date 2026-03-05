import { useQuery } from '@tanstack/react-query';
import { adminApi } from '@/lib/api/client';
import { getStreamLabel } from '@/lib/utils/stream';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import {
  Users,
  HelpCircle,
  BookOpen,
  TrendingUp,
  AlertCircle,
  ArrowUpRight,
  ArrowRight,
  FileText,
  Clock,
  BarChart3,
  CheckCircle,
} from 'lucide-react';

export default function AdminDashboard() {
  const { data, isLoading } = useQuery({
    queryKey: ['admin-dashboard'],
    queryFn: () => adminApi.getDashboard().then((res) => res.data),
  });

  const stats = data?.stats || {};
  const recentStudents = data?.recentStudents || [];

  const statCards = [
    {
      title: 'Total Students',
      value: stats.totalStudents,
      icon: Users,
      trend: '+12%',
      trendUp: true,
      gradient: 'from-cyan-500 to-blue-600',
      bgLight: 'bg-cyan-50',
      textColor: 'text-cyan-600',
    },
    {
      title: 'Total Questions',
      value: stats.totalQuestions,
      icon: HelpCircle,
      trend: '+8%',
      trendUp: true,
      gradient: 'from-emerald-500 to-green-600',
      bgLight: 'bg-emerald-50',
      textColor: 'text-emerald-600',
    },
    {
      title: 'Pending Approval',
      value: stats.pendingQuestions,
      icon: AlertCircle,
      trend: 'Action needed',
      trendUp: false,
      gradient: 'from-amber-500 to-orange-600',
      bgLight: 'bg-amber-50',
      textColor: 'text-amber-600',
    },
    {
      title: 'Total Subjects',
      value: stats.totalSubjects,
      icon: BookOpen,
      trend: 'Active',
      trendUp: true,
      gradient: 'from-violet-500 to-purple-600',
      bgLight: 'bg-violet-50',
      textColor: 'text-violet-600',
    },
  ];

  const quickActions = [
    { name: 'Add Question', href: '/admin/questions', icon: HelpCircle, color: 'bg-emerald-500' },
    { name: 'Upload Paper', href: '/admin/past-papers', icon: FileText, color: 'bg-cyan-500' },
    { name: 'View Students', href: '/admin/students', icon: Users, color: 'bg-violet-500' },
    { name: 'Manage Subjects', href: '/admin/subjects', icon: BookOpen, color: 'bg-amber-500' },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold">Admin Dashboard</h1>
          <p className="text-muted-foreground mt-1">
            Platform overview and management
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link to="/admin/questions">
            <Button className="admin-gradient text-white border-0 gap-2 font-semibold shadow-lg hover:shadow-xl transition-all">
              <HelpCircle className="h-4 w-4" />
              Add Question
            </Button>
          </Link>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {statCards.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.title} className="relative overflow-hidden border-border/50 hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <p className="text-sm text-muted-foreground font-medium">{stat.title}</p>
                    {isLoading ? (
                      <Skeleton className="h-9 w-20 mt-2" />
                    ) : (
                      <p className="text-3xl font-display font-bold mt-2">{stat.value || 0}</p>
                    )}
                    <div className={`flex items-center gap-1 mt-2 text-xs font-semibold ${stat.trendUp ? 'text-emerald-600' : stat.textColor}`}>
                      {stat.trendUp && <ArrowUpRight className="h-3 w-3" />}
                      <span>{stat.trend}</span>
                    </div>
                  </div>
                  <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${stat.gradient} flex items-center justify-center shadow-lg`}>
                    <Icon className="h-5 w-5 text-white" />
                  </div>
                </div>
              </CardContent>
              {/* Bottom accent line */}
              <div className={`h-1 w-full bg-gradient-to-r ${stat.gradient}`} />
            </Card>
          );
        })}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {quickActions.map((action) => {
          const Icon = action.icon;
          return (
            <Link key={action.name} to={action.href}>
              <Card className="hover:shadow-lg transition-all duration-300 hover:-translate-y-0.5 cursor-pointer border-border/50">
                <CardContent className="p-4 flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-xl ${action.color} flex items-center justify-center shadow-md`}>
                    <Icon className="h-4 w-4 text-white" />
                  </div>
                  <span className="text-sm font-semibold">{action.name}</span>
                  <ArrowRight className="h-4 w-4 ml-auto text-muted-foreground" />
                </CardContent>
              </Card>
            </Link>
          );
        })}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Recent Students */}
        <Card className="lg:col-span-2 border-border/50">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg font-display flex items-center gap-2">
                <Clock className="h-5 w-5 text-primary" />
                Recent Registrations
              </CardTitle>
              <Link to="/admin/students">
                <Button variant="ghost" size="sm" className="gap-1 text-xs font-semibold">
                  View All <ArrowRight className="h-3 w-3" />
                </Button>
              </Link>
            </div>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-3">
                {[1, 2, 3, 4].map((i) => (
                  <Skeleton key={i} className="h-14 rounded-xl" />
                ))}
              </div>
            ) : recentStudents.length > 0 ? (
              <div className="space-y-2">
                {recentStudents.slice(0, 6).map((student: any) => (
                  <div
                    key={student.id}
                    className="flex items-center justify-between p-3 rounded-xl hover:bg-muted/50 transition-colors group"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-500 flex items-center justify-center text-white text-sm font-bold">
                        {student.fullName?.charAt(0)?.toUpperCase() || '?'}
                      </div>
                      <div>
                        <p className="font-semibold text-sm">{student.fullName}</p>
                        <p className="text-xs text-muted-foreground">{student.email}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-muted-foreground">
                        {new Date(student.createdAt).toLocaleDateString()}
                      </p>
                      <span className="text-[10px] uppercase font-semibold text-primary bg-primary/10 px-2 py-0.5 rounded-full">
                        {getStreamLabel(student.stream)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 text-muted-foreground">
                <Users className="h-12 w-12 mx-auto mb-3 text-muted-foreground/30" />
                <p className="font-medium">No recent registrations</p>
                <p className="text-sm mt-1">New student registrations will appear here</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Platform Health */}
        <Card className="border-border/50">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg font-display flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-primary" />
              Platform Health
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[
                { label: 'Server Status', value: 'Operational', icon: CheckCircle, color: 'text-emerald-500' },
                { label: 'Questions Bank', value: `${stats.totalQuestions || 0} items`, icon: HelpCircle, color: 'text-cyan-500' },
                { label: 'Pending Reviews', value: `${stats.pendingQuestions || 0} items`, icon: AlertCircle, color: 'text-amber-500' },
                { label: 'Active Students', value: `${stats.totalStudents || 0} users`, icon: Users, color: 'text-violet-500' },
                { label: 'Subjects', value: `${stats.totalSubjects || 0} active`, icon: BookOpen, color: 'text-pink-500' },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.label} className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-muted/50 transition-colors">
                    <Icon className={`h-4 w-4 ${item.color}`} />
                    <div className="flex-1">
                      <p className="text-sm font-medium">{item.label}</p>
                    </div>
                    <span className="text-xs font-semibold text-muted-foreground">{item.value}</span>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
