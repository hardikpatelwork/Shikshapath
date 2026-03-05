import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation } from '@tanstack/react-query';
import { examApi } from '@/lib/api/client';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  ChevronLeft,
  ChevronRight,
  Clock,
  CheckCircle,
  XCircle,
  BookOpen,
  Flag,
  AlertCircle,
} from 'lucide-react';
import { toast } from 'sonner';
import CryptoJS from 'crypto-js';

const MCQ_KEY = import.meta.env.VITE_MCQ_ENCRYPTION_KEY || '32-char-secret-key-here-change';

interface Question {
  id: string;
  type: 'mcq' | 'short' | 'long';
  questionEn: string;
  questionGu: string;
  options?: string[];
  correctAnswerEncrypted?: string;
  explanationEn?: string;
  explanationGu?: string;
  modelAnswerEn?: string;
  modelAnswerGu?: string;
  marks: number;
  gsebSection?: string;
}

export default function Exam() {
  const { attemptId } = useParams<{ attemptId: string }>();
  const navigate = useNavigate();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, any>>({});
  const [showSubmitDialog, setShowSubmitDialog] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState<number | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['exam', attemptId],
    queryFn: () => examApi.getAttempt(attemptId!).then((res) => res.data),
    enabled: !!attemptId,
  });

  const attempt = data?.attempt;
  const questions: Question[] = data?.questions || [];
  const currentQuestion = questions[currentIndex];

  // Timer
  useEffect(() => {
    if (attempt?.timeAllowedSec && attempt?.status === 'in_progress') {
      const elapsed = attempt?.timeTakenSec || 0;
      setTimeRemaining(attempt.timeAllowedSec - elapsed);

      const timer = setInterval(() => {
        setTimeRemaining((prev) => {
          if (prev === null || prev <= 0) {
            clearInterval(timer);
            handleSubmit();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

      return () => clearInterval(timer);
    }
  }, [attempt]);

  const submitAnswerMutation = useMutation({
    mutationFn: (data: { questionId: string; answer: string }) =>
      examApi.submitAnswer(attemptId!, data),
  });

  const completeExamMutation = useMutation({
    mutationFn: () => examApi.complete(attemptId!),
    onSuccess: () => {
      navigate(`/exam/${attemptId}/result`);
    },
    onError: () => {
      toast.error('Failed to submit exam');
    },
  });

  const decryptAnswer = (encrypted: string): number => {
    try {
      const decrypted = CryptoJS.AES.decrypt(encrypted, MCQ_KEY);
      return parseInt(decrypted.toString(CryptoJS.enc.Utf8));
    } catch {
      return -1;
    }
  };

  const handleMCQAnswer = (optionIndex: number) => {
    if (answers[currentQuestion.id]?.submitted) return;

    const isCorrect = currentQuestion.correctAnswerEncrypted
      ? optionIndex === decryptAnswer(currentQuestion.correctAnswerEncrypted)
      : false;

    const newAnswer = {
      answer: optionIndex.toString(),
      isCorrect,
      submitted: true,
    };

    setAnswers((prev) => ({ ...prev, [currentQuestion.id]: newAnswer }));

    // Submit to server
    submitAnswerMutation.mutate({
      questionId: currentQuestion.id,
      answer: optionIndex.toString(),
    });
  };

  const handleSubjectiveSubmit = () => {
    if (answers[currentQuestion.id]?.submitted) return;

    const newAnswer = {
      answer: answers[currentQuestion.id]?.answer || '',
      submitted: true,
    };

    setAnswers((prev) => ({ ...prev, [currentQuestion.id]: newAnswer }));

    submitAnswerMutation.mutate({
      questionId: currentQuestion.id,
      answer: newAnswer.answer,
    });
  };

  const handleSelfAssessment = (assessment: 'correct' | 'partial' | 'incorrect') => {
    const marks = assessment === 'correct' 
      ? currentQuestion.marks 
      : assessment === 'partial' 
        ? currentQuestion.marks * 0.5 
        : 0;

    setAnswers((prev) => ({
      ...prev,
      [currentQuestion.id]: {
        ...prev[currentQuestion.id],
        selfAssessment: assessment,
        selfMarks: marks,
      },
    }));
  };

  const handleSubmit = () => {
    completeExamMutation.mutate();
    setShowSubmitDialog(false);
  };

  const formatTime = (seconds: number) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hrs}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto space-y-6">
        <Skeleton className="h-16" />
        <Skeleton className="h-96" />
      </div>
    );
  }

  if (!currentQuestion) {
    return (
      <div className="text-center py-12">
        <AlertCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
        <p>No questions found</p>
      </div>
    );
  }

  const currentAnswer = answers[currentQuestion.id];
  const progress = ((currentIndex + 1) / questions.length) * 100;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <Button variant="ghost" onClick={() => navigate('/subjects')}>
          <ChevronLeft className="h-4 w-4 mr-2" />
          Exit
        </Button>
        
        {timeRemaining !== null && (
          <div className={`flex items-center gap-2 px-4 py-2 rounded-full font-mono ${
            timeRemaining < 600 ? 'bg-red-100 text-red-700' : 'bg-muted'
          }`}>
            <Clock className="h-4 w-4" />
            {formatTime(timeRemaining)}
          </div>
        )}

        <Button variant="outline" onClick={() => setShowSubmitDialog(true)}>
          Submit
        </Button>
      </div>

      {/* Progress */}
      <div className="space-y-2">
        <div className="flex justify-between text-sm">
          <span>Question {currentIndex + 1} of {questions.length}</span>
          <span>{progress.toFixed(0)}%</span>
        </div>
        <Progress value={progress} className="h-2" />
      </div>

      {/* Question Card */}
      <Card>
        <CardContent className="p-6 space-y-6">
          {/* Question */}
          <div>
            <Badge variant="outline" className="mb-3">
              {currentQuestion.type.toUpperCase()} • {currentQuestion.marks} Marks
            </Badge>
            <h2 className="text-lg font-medium">{currentQuestion.questionEn}</h2>
            {currentQuestion.questionGu && (
              <p className="text-muted-foreground mt-2">{currentQuestion.questionGu}</p>
            )}
          </div>

          {/* MCQ Options */}
          {currentQuestion.type === 'mcq' && currentQuestion.options && (
            <div className="space-y-3">
              {currentQuestion.options.map((option, index) => {
                const isSelected = currentAnswer?.answer === index.toString();
                const isCorrect = currentAnswer?.isCorrect;
                const showCorrect = currentAnswer?.submitted && isCorrect && isSelected;
                const showWrong = currentAnswer?.submitted && !isCorrect && isSelected;

                return (
                  <button
                    key={index}
                    onClick={() => handleMCQAnswer(index)}
                    disabled={currentAnswer?.submitted}
                    className={`w-full p-4 rounded-lg border text-left transition-all ${
                      showCorrect
                        ? 'bg-green-50 border-green-500'
                        : showWrong
                        ? 'bg-red-50 border-red-500'
                        : isSelected
                        ? 'bg-primary/10 border-primary'
                        : 'hover:bg-muted'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="w-8 h-8 rounded-full bg-muted flex items-center justify-center font-medium">
                        {String.fromCharCode(65 + index)}
                      </span>
                      <span>{option}</span>
                      {showCorrect && <CheckCircle className="h-5 w-5 text-green-500 ml-auto" />}
                      {showWrong && <XCircle className="h-5 w-5 text-red-500 ml-auto" />}
                    </div>
                  </button>
                );
              })}

              {/* Explanation */}
              {currentAnswer?.submitted && (
                <div className="mt-4 p-4 bg-blue-50 rounded-lg">
                  <h4 className="font-medium text-blue-900 mb-2">Explanation</h4>
                  <p className="text-blue-800">{currentQuestion.explanationEn}</p>
                  {currentQuestion.explanationGu && (
                    <p className="text-blue-700 mt-2">{currentQuestion.explanationGu}</p>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Subjective Answer */}
          {(currentQuestion.type === 'short' || currentQuestion.type === 'long') && (
            <div className="space-y-4">
              {!currentAnswer?.submitted ? (
                <div className="space-y-3">
                  <textarea
                    className="w-full p-4 border rounded-lg min-h-[150px]"
                    placeholder="Type your answer here..."
                    value={currentAnswer?.answer || ''}
                    onChange={(e) =>
                      setAnswers((prev) => ({
                        ...prev,
                        [currentQuestion.id]: { ...prev[currentQuestion.id], answer: e.target.value },
                      }))
                    }
                  />
                  <Button onClick={handleSubjectiveSubmit} className="w-full">
                    Submit Answer
                  </Button>
                </div>
              ) : (
                <div className="space-y-4">
                  {/* Model Answer */}
                  <div className="p-4 bg-green-50 rounded-lg">
                    <h4 className="font-medium text-green-900 mb-2">Model Answer</h4>
                    <p className="text-green-800">{currentQuestion.modelAnswerEn}</p>
                    {currentQuestion.modelAnswerGu && (
                      <p className="text-green-700 mt-2">{currentQuestion.modelAnswerGu}</p>
                    )}
                  </div>

                  {/* Self Assessment */}
                  {!currentAnswer?.selfAssessment ? (
                    <div className="space-y-3">
                      <p className="font-medium">How would you rate your answer?</p>
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          onClick={() => handleSelfAssessment('correct')}
                          className="flex-1 bg-green-50 hover:bg-green-100"
                        >
                          <CheckCircle className="h-4 w-4 mr-2 text-green-600" />
                          Correct
                        </Button>
                        <Button
                          variant="outline"
                          onClick={() => handleSelfAssessment('partial')}
                          className="flex-1 bg-yellow-50 hover:bg-yellow-100"
                        >
                          <AlertCircle className="h-4 w-4 mr-2 text-yellow-600" />
                          Partial
                        </Button>
                        <Button
                          variant="outline"
                          onClick={() => handleSelfAssessment('incorrect')}
                          className="flex-1 bg-red-50 hover:bg-red-100"
                        >
                          <XCircle className="h-4 w-4 mr-2 text-red-600" />
                          Incorrect
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 text-green-600">
                      <CheckCircle className="h-5 w-5" />
                      <span>Self-assessment recorded</span>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Navigation */}
      <div className="flex justify-between">
        <Button
          variant="outline"
          onClick={() => setCurrentIndex((prev) => Math.max(0, prev - 1))}
          disabled={currentIndex === 0}
        >
          <ChevronLeft className="h-4 w-4 mr-2" />
          Previous
        </Button>
        <Button
          onClick={() => setCurrentIndex((prev) => Math.min(questions.length - 1, prev + 1))}
          disabled={currentIndex === questions.length - 1}
        >
          Next
          <ChevronRight className="h-4 w-4 ml-2" />
        </Button>
      </div>

      {/* Question Navigator */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-wrap gap-2">
            {questions.map((q, index) => {
              const answer = answers[q.id];
              const isAnswered = answer?.submitted;
              const isCurrent = index === currentIndex;

              return (
                <button
                  key={q.id}
                  onClick={() => setCurrentIndex(index)}
                  className={`w-10 h-10 rounded-lg font-medium transition-colors ${
                    isCurrent
                      ? 'bg-primary text-primary-foreground'
                      : isAnswered
                      ? 'bg-green-100 text-green-700'
                      : 'bg-muted hover:bg-muted/80'
                  }`}
                >
                  {index + 1}
                </button>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Submit Dialog */}
      <Dialog open={showSubmitDialog} onOpenChange={setShowSubmitDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Submit Exam?</DialogTitle>
            <DialogDescription>
              Are you sure you want to submit? You cannot change your answers after submission.
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <p className="text-sm text-muted-foreground">
              Questions answered: {Object.keys(answers).length} of {questions.length}
            </p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowSubmitDialog(false)}>
              Continue Exam
            </Button>
            <Button onClick={handleSubmit} disabled={completeExamMutation.isPending}>
              {completeExamMutation.isPending ? 'Submitting...' : 'Submit Exam'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
