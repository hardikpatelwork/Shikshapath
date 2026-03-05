import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation } from '@tanstack/react-query';
import { mockTestApi } from '@/lib/api/client';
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
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  FileText,
} from 'lucide-react';
import { toast } from 'sonner';
import CryptoJS from 'crypto-js';

const MCQ_KEY = import.meta.env.VITE_MCQ_ENCRYPTION_KEY || '32-char-secret-key-here-change';

interface Question {
  id: string;
  type: 'mcq' | 'short' | 'long';
  section: string;
  questionEn: string;
  questionGu: string;
  options?: string[];
  correctAnswerEncrypted?: string;
  marks: number;
}

export default function MockTest() {
  const { attemptId } = useParams<{ attemptId: string }>();
  const navigate = useNavigate();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, any>>({});
  const [showSubmitDialog, setShowSubmitDialog] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState<number | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['mock-test', attemptId],
    queryFn: () => mockTestApi.getAttempt(attemptId!).then((res) => res.data),
    enabled: !!attemptId,
  });

  const attempt = data?.attempt;
  const questions: Question[] = data?.questions || [];
  const structure = data?.structure;
  const currentQuestion = questions[currentIndex];

  // Timer
  useEffect(() => {
    if (attempt?.timeAllowedSec && attempt?.status === 'in_progress') {
      setTimeRemaining(attempt.timeAllowedSec);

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

  const startSubjectiveMutation = useMutation({
    mutationFn: () => mockTestApi.startSubjective(attemptId!),
    onSuccess: () => {
      // Need to refetch data to update attempt state and reset timer
      window.location.reload();
    }
  });

  const submitAnswerMutation = useMutation({
    mutationFn: (data: { questionId: string; answer: string }) =>
      mockTestApi.submitAnswer(attemptId!, data),
  });

  const completeMockMutation = useMutation({
    mutationFn: () => mockTestApi.complete(attemptId!),
    onSuccess: () => {
      navigate(`/mock-test/${attemptId}/result`);
    },
    onError: () => {
      toast.error('Failed to submit mock test');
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
        ? currentQuestion.marks * 0.6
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
    if (attempt?.mockTestPhase === 'mcq') {
      startSubjectiveMutation.mutate();
    } else {
      completeMockMutation.mutate();
      setShowSubmitDialog(false);
    }
  };

  const formatTime = (seconds: number) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hrs}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const getSectionName = (section: string) => {
    const names: Record<string, string> = {
      A: 'Section A (MCQ)',
      B1: 'Section B1 (Short - 2 marks)',
      B2: 'Section B2 (Short - 3 marks)',
      C: 'Section C (Long - 5 marks)',
    };
    return names[section] || section;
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
        <div className="flex items-center gap-4">
          <Button variant="ghost" onClick={() => navigate('/subjects')}>
            <ChevronLeft className="h-4 w-4 mr-2" />
            Exit
          </Button>
          <div>
            <h1 className="text-xl font-bold">GSEB Mock Test</h1>
            <p className="text-sm text-muted-foreground">
              {structure && `${structure.sectionA.count} MCQ + ${structure.sectionB1.count + structure.sectionB2.count} Short + ${structure.sectionC.count} Long`}
            </p>
          </div>
        </div>

        {timeRemaining !== null && (
          <div className={`flex items-center gap-2 px-4 py-2 rounded-full font-mono ${timeRemaining < 600 ? 'bg-red-100 text-red-700' : 'bg-muted'
            }`}>
            <Clock className="h-4 w-4" />
            {formatTime(timeRemaining)}
          </div>
        )}

        <Button variant={attempt?.mockTestPhase === 'mcq' ? 'default' : 'outline'} onClick={() => setShowSubmitDialog(true)}>
          {attempt?.mockTestPhase === 'mcq' ? 'Submit Section A (MCQs)' : 'Submit Test'}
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
          {/* Section Badge */}
          <Badge variant="secondary" className="text-sm">
            <FileText className="h-3 w-3 mr-1" />
            {getSectionName(currentQuestion.section)}
          </Badge>

          {/* Question */}
          <div>
            <Badge variant="outline" className="mb-3">
              {currentQuestion.marks} Marks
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
                    className={`w-full p-4 rounded-lg border text-left transition-all ${showCorrect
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
            </div>
          )}

          {/* Subjective Answer */}
          {attempt?.mockTestPhase === 'subjective' && (currentQuestion.type === 'short' || currentQuestion.type === 'long') && (
            <div className="space-y-4">
              {!currentAnswer?.submitted ? (
                <div className="space-y-3">
                  <textarea
                    className="w-full p-4 border rounded-lg min-h-[200px]"
                    placeholder="Write your answer here..."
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
                  {/* Self Assessment */}
                  {!currentAnswer?.selfAssessment ? (
                    <div className="space-y-3">
                      <p className="font-medium">Rate your answer:</p>
                      <div className="flex flex-col gap-3">
                        <div className="grid grid-cols-3 gap-2">
                          <Button
                            variant="outline"
                            onClick={() => handleSelfAssessment('correct')}
                            className="bg-green-50 hover:bg-green-100"
                          >
                            <CheckCircle className="h-4 w-4 mr-2 text-green-600" />
                            Full {currentQuestion.marks} Marks
                          </Button>
                          <Button
                            variant="outline"
                            onClick={() => handleSelfAssessment('partial')}
                            className="bg-yellow-50 hover:bg-yellow-100"
                          >
                            <AlertCircle className="h-4 w-4 mr-2 text-yellow-600" />
                            Half {(currentQuestion.marks * 0.5).toFixed(1)} Marks
                          </Button>
                          <Button
                            variant="outline"
                            onClick={() => handleSelfAssessment('incorrect')}
                            className="bg-red-50 hover:bg-red-100"
                          >
                            <XCircle className="h-4 w-4 mr-2 text-red-600" />
                            0 Marks
                          </Button>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium">Or enter custom marks:</span>
                          <input type="number"
                            max={currentQuestion.marks}
                            min={0}
                            step={0.5}
                            className="border rounded px-2 py-1 w-24 text-sm"
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                const val = parseFloat(e.currentTarget.value);
                                if (!isNaN(val) && val >= 0 && val <= currentQuestion.marks) {
                                  setAnswers((prev) => ({
                                    ...prev,
                                    [currentQuestion.id]: {
                                      ...prev[currentQuestion.id],
                                      selfAssessment: 'partial',
                                      selfMarks: val,
                                    },
                                  }));
                                }
                              }
                            }}
                            placeholder={`Max ${currentQuestion.marks}`}
                          />
                          <span className="text-xs text-muted-foreground">(Press Enter to save)</span>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between bg-green-50 p-3 rounded-lg border border-green-200">
                      <div className="flex items-center gap-2 text-green-700">
                        <CheckCircle className="h-5 w-5" />
                        <span className="font-medium">Self-assessment recorded: {currentAnswer.selfMarks} / {currentQuestion.marks} marks</span>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {attempt?.mockTestPhase === 'mcq' && currentQuestion.type !== 'mcq' && (
            <div className="py-12 text-center text-muted-foreground border-2 border-dashed rounded-xl">
              <p>This is a Subjective question.</p>
              <p className="text-sm">You must complete & submit Section A (MCQs) before you can view and answer subjective questions.</p>
            </div>
          )}

          {attempt?.mockTestPhase === 'subjective' && currentQuestion.type === 'mcq' && (
            <div className="py-12 text-center text-muted-foreground border-2 border-dashed rounded-xl">
              <p>This MCQ section is now locked.</p>
              <p className="text-sm">Your answer: <b>{currentAnswer?.answer ? String.fromCharCode(65 + parseInt(currentAnswer.answer)) : 'Unanswered'}</b></p>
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
          <ChevronLeft className="h-4 w-4 ml-2 rotate-180" />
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
                  className={`w-10 h-10 rounded-lg font-medium transition-colors ${isCurrent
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
            <DialogTitle>{attempt?.mockTestPhase === 'mcq' ? 'Finish MCQ Section?' : 'Submit Mock Test?'}</DialogTitle>
            <DialogDescription>
              {attempt?.mockTestPhase === 'mcq'
                ? 'Are you sure you want to finish Section A? You will NOT be able to change your MCQ answers after this. The timer for the subjective section will start immediately.'
                : 'Are you sure you want to submit? This will end your mock test session.'}
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <p className="text-sm text-muted-foreground">
              Questions answered: {Object.keys(answers).length} of {questions.length}
            </p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowSubmitDialog(false)}>
              Continue Test
            </Button>
            <Button onClick={handleSubmit} disabled={completeMockMutation.isPending}>
              {attempt?.mockTestPhase === 'mcq' ? 'Start Subjective Section' : (completeMockMutation.isPending ? 'Submitting...' : 'Submit Test')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
