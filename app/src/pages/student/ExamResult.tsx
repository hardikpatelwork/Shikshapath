import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { examApi } from '@/lib/api/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import {
  CheckCircle,
  XCircle,
  AlertCircle,
  ChevronLeft,
  RotateCcw,
  BookOpen,
  Award,
} from 'lucide-react';

export default function ExamResult() {
  const { attemptId } = useParams<{ attemptId: string }>();

  const { data, isLoading } = useQuery({
    queryKey: ['exam-result', attemptId],
    queryFn: () => examApi.getResult(attemptId!).then((res) => res.data),
    enabled: !!attemptId,
  });

  const attempt = data?.attempt;
  const answers = data?.answers || [];
  const percentage = attempt?.totalMarks 
    ? ((attempt.scoredMarks / attempt.totalMarks) * 100).toFixed(2) 
    : 0;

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
          <h1 className="text-3xl font-bold">Exam Result</h1>
          <p className="text-muted-foreground">
            {attempt?.subject?.nameEn} • {new Date(attempt?.completedAt).toLocaleDateString()}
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
            <div className="flex items-center gap-4">
              <div className="text-center px-6 py-4 bg-primary-foreground/10 rounded-lg">
                <Award className="h-8 w-8 mx-auto mb-2" />
                <p className="text-sm text-primary-foreground/80">MCQ Correct</p>
                <p className="text-xl font-bold">{attempt?.mcqCorrect} / {attempt?.mcqTotal}</p>
              </div>
            </div>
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
                      <Badge variant="outline">{answer.question.type.toUpperCase()}</Badge>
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
                        {!answer.isCorrect && (
                          <div className="text-sm">
                            <span className="text-muted-foreground">Correct answer: </span>
                            <span className="font-medium">
                              {String.fromCharCode(65 + answer.question.correctOption)}
                            </span>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Subjective Result */}
                    {(answer.question.type === 'short' || answer.question.type === 'long') && (
                      <div className="mt-3 space-y-2">
                        <div className="p-3 bg-green-50 rounded">
                          <p className="text-sm text-green-800 font-medium mb-1">Model Answer:</p>
                          <p className="text-sm text-green-700">{answer.question.modelAnswerEn}</p>
                        </div>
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
