import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { mockTestApi } from '@/lib/api/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import {
  CheckCircle,
  XCircle,
  ChevronLeft,
  RotateCcw,
  BookOpen,
  Award,
  FileText,
  TrendingUp,
} from 'lucide-react';

export default function MockTestResult() {
  const { attemptId } = useParams<{ attemptId: string }>();

  const { data, isLoading } = useQuery({
    queryKey: ['mock-test-result', attemptId],
    queryFn: () => mockTestApi.getResult(attemptId!).then((res) => res.data),
    enabled: !!attemptId,
  });

  const attempt = data?.attempt;
  const answers = data?.answers || [];
  const grade = data?.grade;
  const percentage = parseFloat(data?.percentage || '0');

  const getGradeColor = (g: string) => {
    const colors: Record<string, string> = {
      A1: 'bg-green-500',
      A2: 'bg-green-400',
      B1: 'bg-blue-400',
      B2: 'bg-blue-300',
      C1: 'bg-yellow-400',
      C2: 'bg-yellow-300',
      D: 'bg-orange-300',
      E: 'bg-red-400',
    };
    return colors[g] || 'bg-gray-400';
  };

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto space-y-6">
        <Skeleton className="h-32" />
        <Skeleton className="h-96" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link to="/dashboard">
          <Button variant="ghost" size="icon">
            <ChevronLeft className="h-5 w-5" />
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold">Mock Test Result</h1>
          <p className="text-muted-foreground">
            GSEB Format • {new Date(attempt?.completedAt).toLocaleDateString()}
          </p>
        </div>
      </div>

      {/* Score Card */}
      <Card className="bg-primary text-primary-foreground">
        <CardContent className="p-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="text-center md:text-left">
              <p className="text-primary-foreground/80 mb-1">Your Score</p>
              <div className="text-5xl font-bold">
                {attempt?.scoredMarks?.toFixed(1)} / {attempt?.totalMarks}
              </div>
              <p className="text-2xl mt-2">{percentage}%</p>
            </div>
            
            <div className="flex items-center gap-6">
              {/* Grade Badge */}
              <div className={`w-24 h-24 rounded-full ${getGradeColor(grade)} flex items-center justify-center text-white text-4xl font-bold shadow-lg`}>
                {grade}
              </div>
              
              <div className="text-center">
                <Award className="h-8 w-8 mx-auto mb-2" />
                <p className="text-sm text-primary-foreground/80">MCQ Correct</p>
                <p className="text-xl font-bold">{attempt?.mcqCorrect} / {attempt?.mcqTotal}</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Section-wise Performance */}
      {data?.sectionScores && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              Section-wise Performance
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {Object.entries(data.sectionScores).map(([section, scores]: [string, any]) => (
                <div key={section} className="text-center p-4 bg-muted rounded-lg">
                  <p className="text-sm text-muted-foreground mb-1">Section {section}</p>
                  <p className="text-2xl font-bold">{scores.marks}</p>
                  <p className="text-xs text-muted-foreground">
                    {scores.correct}/{scores.total} correct
                  </p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Grade Scale */}
      <Card>
        <CardHeader>
          <CardTitle>GSEB Grade Scale</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-4 md:grid-cols-8 gap-2">
            {[
              { grade: 'A1', range: '91-100%' },
              { grade: 'A2', range: '81-90%' },
              { grade: 'B1', range: '71-80%' },
              { grade: 'B2', range: '61-70%' },
              { grade: 'C1', range: '51-60%' },
              { grade: 'C2', range: '41-50%' },
              { grade: 'D', range: '33-40%' },
              { grade: 'E', range: '<33%' },
            ].map((g) => (
              <div
                key={g.grade}
                className={`text-center p-2 rounded-lg ${
                  grade === g.grade ? 'bg-primary text-primary-foreground' : 'bg-muted'
                }`}
              >
                <p className="font-bold">{g.grade}</p>
                <p className="text-xs opacity-80">{g.range}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Question Review */}
      <Card>
        <CardHeader>
          <CardTitle>Question Review</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {answers.map((answer: any, index: number) => (
              <div key={answer.id} className="border rounded-lg p-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-sm text-muted-foreground">Q{index + 1}</span>
                      <Badge variant="outline">Section {answer.gsebSection || 'A'}</Badge>
                      <Badge variant="secondary">{answer.question.marks} Marks</Badge>
                    </div>
                    <p className="font-medium">{answer.question.questionEn}</p>
                    
                    {/* MCQ Result */}
                    {answer.question.type === 'mcq' && (
                      <div className="mt-3 space-y-2">
                        <div className="flex items-center gap-2">
                          <span className="text-sm text-muted-foreground">Your answer:</span>
                          {answer.isCorrect ? (
                            <span className="flex items-center gap-1 text-green-600">
                              <CheckCircle className="h-4 w-4" />
                              Correct
                            </span>
                          ) : (
                            <span className="flex items-center gap-1 text-red-600">
                              <XCircle className="h-4 w-4" />
                              Incorrect
                            </span>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Subjective Result */}
                    {(answer.question.type === 'short' || answer.question.type === 'long') && (
                      <div className="mt-3">
                        <div className="flex items-center gap-2">
                          <span className="text-sm text-muted-foreground">Self-assessment:</span>
                          <Badge className={
                            answer.selfAssessment === 'correct' ? 'bg-green-100 text-green-700' :
                            answer.selfAssessment === 'partial' ? 'bg-yellow-100 text-yellow-700' :
                            'bg-red-100 text-red-700'
                          }>
                            {answer.selfAssessment === 'correct' ? 'Correct' :
                             answer.selfAssessment === 'partial' ? 'Partial' : 'Incorrect'}
                          </Badge>
                          <span className="text-sm font-medium">
                            ({answer.selfMarks?.toFixed(1)} / {answer.question.marks} marks)
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Actions */}
      <div className="flex gap-4">
        <Link to="/subjects" className="flex-1">
          <Button variant="outline" className="w-full">
            <BookOpen className="h-4 w-4 mr-2" />
            Practice More
          </Button>
        </Link>
        <Link to="/dashboard" className="flex-1">
          <Button className="w-full">
            <RotateCcw className="h-4 w-4 mr-2" />
            Back to Dashboard
          </Button>
        </Link>
      </div>
    </div>
  );
}
