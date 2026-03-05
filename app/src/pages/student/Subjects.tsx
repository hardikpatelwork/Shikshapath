import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { contentApi } from '@/lib/api/client';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import { BookOpen, ChevronRight, GraduationCap, Beaker, Calculator, Building2, Palette, FlaskConical } from 'lucide-react';

const streamIcons: Record<string, React.ElementType> = {
  science_a: Calculator,
  science_b: FlaskConical,
  science_ab: Beaker,
  commerce: Building2,
  arts: Palette,
};

const streamLabels: Record<string, string> = {
  science_a: 'Science - A Group (Maths)',
  science_b: 'Science - B Group (Biology)',
  science_ab: 'Science - A&B',
  commerce: 'Commerce',
  arts: 'Arts',
};

export default function Subjects() {
  const { data, isLoading } = useQuery({
    queryKey: ['subjects'],
    queryFn: () => contentApi.getSubjects().then((res) => res.data),
  });

  const subjects = data?.subjects || [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">Subjects</h1>
        <p className="text-muted-foreground mt-1">
          Select a subject to start practicing
        </p>
      </div>

      {/* Subjects Grid */}
      {isLoading ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-48" />
          ))}
        </div>
      ) : subjects.length > 0 ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {subjects.map((subject: any) => {
            const Icon = streamIcons[subject.stream] || BookOpen;
            return (
              <Link key={subject.id} to={`/subjects/${subject.id}/chapters`}>
                <Card className="hover:shadow-lg transition-all cursor-pointer h-full group">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center text-3xl">
                        {subject.icon || <Icon className="h-7 w-7 text-primary" />}
                      </div>
                      <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                        <ChevronRight className="h-5 w-5 text-primary" />
                      </div>
                    </div>
                    <CardTitle className="mt-4">{subject.nameEn}</CardTitle>
                    <CardDescription>{subject.nameGu}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <GraduationCap className="h-4 w-4" />
                      <span>{streamLabels[subject.stream] || subject.stream}</span>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>
      ) : (
        <Card className="p-12 text-center">
          <BookOpen className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-medium mb-2">No subjects available</h3>
          <p className="text-muted-foreground">
            Subjects for your stream will be added soon.
          </p>
        </Card>
      )}

      {/* Info Card */}
      <Card className="bg-muted/50">
        <CardContent className="p-6">
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
              <BookOpen className="h-5 w-5 text-primary" />
            </div>
            <div>
              <h3 className="font-semibold mb-1">How to practice?</h3>
              <p className="text-sm text-muted-foreground">
                Select a subject above to view its chapters. You can practice by chapter,
                unit, or take a full mock test. All questions are aligned with the GSEB curriculum.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
