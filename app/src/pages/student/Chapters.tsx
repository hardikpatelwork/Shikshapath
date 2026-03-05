import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useQuery, useMutation } from '@tanstack/react-query';
import { contentApi, examApi, mockTestApi } from '@/lib/api/client';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  BookOpen,
  Play,
  FileText,
  ChevronLeft,
  CheckCircle,
  AlertCircle,
  Clock,
  Award,
} from 'lucide-react';
import { toast } from 'sonner';

export default function Chapters() {
  const { subjectId } = useParams<{ subjectId: string }>();
  const navigate = useNavigate();
  const [selectedChapter, setSelectedChapter] = useState<any>(null);
  const [showMockDialog, setShowMockDialog] = useState(false);
  const [mockFeasibility, setMockFeasibility] = useState<any>(null);

  const { data: chaptersData, isLoading: chaptersLoading } = useQuery({
    queryKey: ['chapters', subjectId],
    queryFn: () => contentApi.getChapters(subjectId!).then((res) => res.data),
    enabled: !!subjectId,
  });

  const { data: subjectData } = useQuery({
    queryKey: ['subject', subjectId],
    queryFn: () => contentApi.getSubjects().then((res) => ({
      subject: res.data.subjects.find((s: any) => s.id === subjectId)
    })),
    enabled: !!subjectId,
  });

  const startPracticeMutation = useMutation({
    mutationFn: (data: { chapterId: string; mode: 'practice' | 'timed' }) =>
      examApi.start({
        subjectId: subjectId!,
        chapterId: data.chapterId,
        mode: data.mode,
        questionTypes: ['mcq', 'very_short', 'short', 'long', 'very_long'],
      }),
    onSuccess: (res) => {
      navigate(`/exam/${res.data.attemptId}`);
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.error || 'Failed to start practice');
    },
  });

  const checkMockFeasibilityMutation = useMutation({
    mutationFn: (chapterId: string) =>
      mockTestApi.checkFeasibility({
        scope: 'chapter',
        subjectId: subjectId!,
        chapterId,
      }),
    onSuccess: (res) => {
      setMockFeasibility(res.data);
      setShowMockDialog(true);
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.error || 'Failed to check mock test feasibility');
    },
  });

  const startMockTestMutation = useMutation({
    mutationFn: (data: { chapterId: string; variant: 'full_100' | 'mini' }) =>
      mockTestApi.start({
        scope: 'chapter',
        subjectId: subjectId!,
        chapterId: data.chapterId,
        variant: data.variant,
        mode: 'timed',
      }),
    onSuccess: (res) => {
      setShowMockDialog(false);
      navigate(`/mock-test/${res.data.attemptId}`);
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.error || 'Failed to start mock test');
    },
  });

  const chapters = chaptersData?.chapters || [];
  const subject = subjectData?.subject;

  const handlePractice = (chapterId: string) => {
    startPracticeMutation.mutate({ chapterId, mode: 'practice' });
  };

  const handleMockTest = (chapter: any) => {
    setSelectedChapter(chapter);
    checkMockFeasibilityMutation.mutate(chapter.id);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link to="/subjects">
          <Button variant="ghost" size="icon">
            <ChevronLeft className="h-5 w-5" />
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold">{subject?.nameEn || 'Subject'}</h1>
          <p className="text-muted-foreground">Select a chapter to practice</p>
        </div>
      </div>

      {/* Chapters Grid */}
      {chaptersLoading ? (
        <div className="grid md:grid-cols-2 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-40" />
          ))}
        </div>
      ) : chapters.length > 0 ? (
        <div className="grid md:grid-cols-2 gap-6">
          {chapters.map((chapter: any, index: number) => (
            <Card key={chapter.id} className="group">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="text-sm text-muted-foreground mb-1">
                      Chapter {index + 1}
                    </div>
                    <CardTitle className="text-lg">{chapter.nameEn}</CardTitle>
                    <CardDescription>{chapter.nameGu}</CardDescription>
                  </div>
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                    <BookOpen className="h-5 w-5 text-primary" />
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1"
                    onClick={() => handlePractice(chapter.id)}
                    disabled={startPracticeMutation.isPending}
                  >
                    <Play className="h-4 w-4 mr-2" />
                    Practice
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    className="flex-1"
                    onClick={() => handleMockTest(chapter)}
                    disabled={checkMockFeasibilityMutation.isPending}
                  >
                    <Award className="h-4 w-4 mr-2" />
                    Mock Test
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="p-12 text-center">
          <BookOpen className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-medium mb-2">No chapters available</h3>
          <p className="text-muted-foreground">
            Chapters for this subject will be added soon.
          </p>
        </Card>
      )}

      {/* Mock Test Dialog */}
      <Dialog open={showMockDialog} onOpenChange={setShowMockDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Mock Test - {selectedChapter?.nameEn}</DialogTitle>
            <DialogDescription>
              Check if this chapter has enough questions for a mock test.
            </DialogDescription>
          </DialogHeader>

          {mockFeasibility && (
            <div className="space-y-4">
              {/* Section-wise available vs required */}
              <div className="space-y-2">
                {mockFeasibility.counts && Object.entries(mockFeasibility.counts as Record<string, number>).map(([sec, have]) => {
                  const need = mockFeasibility.required?.[sec] ?? 0;
                  const ok = have >= need;
                  const labels: Record<string, string> = { A: 'MCQ (1m)', B: 'Very Short (1m)', C: 'Short (2m)', D: 'Long (3m)', E: 'Detail (4m)' };
                  return (
                    <div key={sec} className="flex items-center justify-between text-sm px-3 py-2 rounded-lg bg-muted">
                      <span className="font-semibold">Section {sec} — {labels[sec] ?? sec}</span>
                      <span className={ok ? 'text-green-600 font-bold' : 'text-red-500 font-bold'}>
                        {have} / {need} {ok ? '✓' : '✗'}
                      </span>
                    </div>
                  );
                })}
              </div>
              <div className="text-xs text-muted-foreground text-right">Total marks: {mockFeasibility.totalMarks ?? 100}</div>

              {mockFeasibility.canGenerateFull ? (
                <div className="flex items-center gap-2 text-green-600 bg-green-50 p-3 rounded-lg">
                  <CheckCircle className="h-5 w-5" />
                  <span>Full 100-mark mock test can be generated!</span>
                </div>
              ) : mockFeasibility.canGenerateMini ? (
                <div className="flex items-center gap-2 text-yellow-600 bg-yellow-50 p-3 rounded-lg">
                  <AlertCircle className="h-5 w-5" />
                  <span>Mini mock test can be generated</span>
                </div>
              ) : (
                <div className="flex items-center gap-2 text-red-600 bg-red-50 p-3 rounded-lg">
                  <AlertCircle className="h-5 w-5" />
                  <span>Not enough questions for a mock test</span>
                </div>
              )}
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowMockDialog(false)}>
              Cancel
            </Button>
            {mockFeasibility?.canGenerateFull && (
              <Button
                onClick={() =>
                  startMockTestMutation.mutate({
                    chapterId: selectedChapter.id,
                    variant: 'full_100',
                  })
                }
                disabled={startMockTestMutation.isPending}
              >
                <Clock className="h-4 w-4 mr-2" />
                Start Full Mock (3 hrs)
              </Button>
            )}
            {mockFeasibility?.canGenerateMini && !mockFeasibility?.canGenerateFull && (
              <Button
                onClick={() =>
                  startMockTestMutation.mutate({
                    chapterId: selectedChapter.id,
                    variant: 'mini',
                  })
                }
                disabled={startMockTestMutation.isPending}
              >
                <Clock className="h-4 w-4 mr-2" />
                Start Mini Mock (1.5 hrs)
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
