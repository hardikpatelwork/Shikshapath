import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { bookmarkApi } from '@/lib/api/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Bookmark, Trash2, BookOpen, ChevronRight } from 'lucide-react';
import { toast } from 'sonner';

export default function Bookmarks() {
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['bookmarks'],
    queryFn: () => bookmarkApi.getAll().then((res) => res.data),
  });

  const removeMutation = useMutation({
    mutationFn: (questionId: string) => bookmarkApi.remove(questionId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bookmarks'] });
      toast.success('Bookmark removed');
    },
    onError: () => {
      toast.error('Failed to remove bookmark');
    },
  });

  const bookmarks = data?.bookmarks || [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">Bookmarked Questions</h1>
        <p className="text-muted-foreground mt-1">
          Review questions you've saved for later
        </p>
      </div>

      {/* Bookmarks List */}
      {isLoading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
      ) : bookmarks.length > 0 ? (
        <div className="space-y-4">
          {bookmarks.map((bookmark: any) => (
            <Card key={bookmark.id}>
              <CardContent className="p-6">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <Badge variant="outline">
                        {bookmark.question.type.toUpperCase()}
                      </Badge>
                      <Badge variant="secondary">
                        {bookmark.question.marks} Marks
                      </Badge>
                      <span className="text-sm text-muted-foreground">
                        {bookmark.question.subject?.nameEn}
                      </span>
                    </div>
                    <p className="font-medium">{bookmark.question.questionEn}</p>
                    {bookmark.question.chapter && (
                      <p className="text-sm text-muted-foreground mt-1">
                        {bookmark.question.chapter.nameEn}
                      </p>
                    )}
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => removeMutation.mutate(bookmark.question.id)}
                    disabled={removeMutation.isPending}
                  >
                    <Trash2 className="h-4 w-4 text-red-500" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="p-12 text-center">
          <Bookmark className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-medium mb-2">No bookmarks yet</h3>
          <p className="text-muted-foreground mb-4">
            Bookmark questions during practice to review them later.
          </p>
          <Link to="/subjects">
            <Button>
              <BookOpen className="h-4 w-4 mr-2" />
              Start Practicing
            </Button>
          </Link>
        </Card>
      )}
    </div>
  );
}
