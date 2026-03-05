import { useQuery } from '@tanstack/react-query';
import { studentApi } from '@/lib/api/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import {
  TrendingUp,
  Target,
  Clock,
  BookOpen,
  Award,
  BarChart3,
} from 'lucide-react';

const COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6'];

export default function Analytics() {
  const { data, isLoading } = useQuery({
    queryKey: ['analytics'],
    queryFn: () => studentApi.getAnalytics().then((res) => res.data),
  });

  const overall = data?.overall || {};
  const subjectStats = data?.subjectStats || [];
  const dailyActivity = data?.dailyActivity || [];
  const examTypeStats = data?.examTypeStats || {};

  const examTypeData = [
    { name: 'Chapter', value: examTypeStats.chapter || 0 },
    { name: 'Unit', value: examTypeStats.unit || 0 },
    { name: 'Subject', value: examTypeStats.subject || 0 },
    { name: 'Mock Test', value: examTypeStats.mock_test || 0 },
  ].filter((d) => d.value > 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">Performance Analytics</h1>
        <p className="text-muted-foreground mt-1">
          Track your progress and identify areas for improvement
        </p>
      </div>

      {/* Overall Stats */}
      <div className="grid md:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-primary" />
              Average Score
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-16" />
            ) : (
              <div>
                <div className="text-4xl font-bold">{overall.averageScore}%</div>
                <Progress 
                  value={parseFloat(overall.averageScore) || 0} 
                  className="mt-2" 
                />
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg flex items-center gap-2">
              <Target className="h-5 w-5 text-primary" />
              MCQ Accuracy
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-16" />
            ) : (
              <div>
                <div className="text-4xl font-bold">{overall.mcqAccuracy}%</div>
                <Progress 
                  value={parseFloat(overall.mcqAccuracy) || 0} 
                  className="mt-2" 
                />
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-primary" />
              Total Attempts
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-16" />
            ) : (
              <div>
                <div className="text-4xl font-bold">{overall.totalAttempts}</div>
                <p className="text-sm text-muted-foreground mt-2">
                  Practice sessions completed
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Daily Activity Chart */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5" />
              Last 7 Days Activity
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-64" />
            ) : dailyActivity.length > 0 ? (
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={dailyActivity}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis 
                    dataKey="date" 
                    tickFormatter={(value) => new Date(value).toLocaleDateString('en', { weekday: 'short' })}
                  />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="attempts" fill="#3b82f6" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-64 flex items-center justify-center text-muted-foreground">
                No activity data available
              </div>
            )}
          </CardContent>
        </Card>

        {/* Exam Type Distribution */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Award className="h-5 w-5" />
              Exam Type Distribution
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-64" />
            ) : examTypeData.length > 0 ? (
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie
                    data={examTypeData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {examTypeData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-64 flex items-center justify-center text-muted-foreground">
                No exam data available
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Subject-wise Performance */}
      <Card>
        <CardHeader>
          <CardTitle>Subject-wise Performance</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-16" />
              ))}
            </div>
          ) : subjectStats.length > 0 ? (
            <div className="space-y-4">
              {subjectStats.map((subject: any) => (
                <div key={subject.name} className="flex items-center gap-4">
                  <div className="w-32 font-medium">{subject.name}</div>
                  <div className="flex-1">
                    <Progress value={parseFloat(subject.averagePercentage)} />
                  </div>
                  <div className="w-20 text-right">
                    {subject.averagePercentage}%
                  </div>
                  <div className="w-24 text-right text-sm text-muted-foreground">
                    {subject.attempts} attempts
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              No subject data available yet
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
