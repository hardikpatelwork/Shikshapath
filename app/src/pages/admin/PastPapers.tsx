import { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { Filter, Eye, Download, Search, Upload, FileText, Trash2, Calendar, BookOpen } from 'lucide-react';
import apiClient, { adminApi } from '@/lib/api/client';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';

export default function AdminPastPapers() {
    const [searchQuery, setSearchQuery] = useState('');
    const [showUploadDialog, setShowUploadDialog] = useState(false);
    const [uploadData, setUploadData] = useState({
        subjectId: '',
        year: '2024',
        medium: 'en',
        totalMarks: 100,
        durationMinutes: 180
    });

    const { data, isLoading, refetch } = useQuery({
        queryKey: ['admin-past-papers'],
        queryFn: () => adminApi.getDashboard().then(() => apiClient.get('/admin/past-papers').then((res) => res.data).catch(() => ({ papers: [] }))),
    });

    const { data: subjectsData } = useQuery({
        queryKey: ['admin-subjects'],
        queryFn: () => adminApi.getSubjects().then((res) => res.data),
    });

    const uploadMutation = useMutation({
        mutationFn: (data: any) => adminApi.createPastPaper({ ...data, questionIds: [] }),
        onSuccess: () => {
            toast.success('Past paper created successfully! You can now add questions to it.');
            setShowUploadDialog(false);
            refetch();
        },
        onError: () => toast.error('Failed to create past paper')
    });

    const handleUploadSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        uploadMutation.mutate(uploadData);
    };

    const papers = data?.papers || [];
    const filteredPapers = papers.filter((paper: any) =>
        paper.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        paper.subject?.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-display font-bold">Past Papers</h1>
                    <p className="text-muted-foreground mt-1">
                        Manage and upload previous year board exam papers
                    </p>
                </div>
                <Button
                    className="admin-gradient text-white border-0 gap-2 font-semibold shadow-lg hover:shadow-xl transition-all"
                    onClick={() => setShowUploadDialog(true)}
                >
                    <Upload className="h-4 w-4" />
                    Create/Upload Paper
                </Button>
            </div>

            {/* Search & Filter */}
            <Card className="border-border/50">
                <CardContent className="p-4">
                    <div className="flex flex-col md:flex-row gap-3">
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <Input
                                placeholder="Search papers by title, subject..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="pl-9 h-10 rounded-xl"
                            />
                        </div>
                        <Button variant="outline" className="gap-2 rounded-xl">
                            <Filter className="h-4 w-4" /> Filter
                        </Button>
                    </div>
                </CardContent>
            </Card>

            {/* Papers List */}
            {isLoading ? (
                <div className="space-y-4">
                    {[1, 2, 3].map((i) => <Skeleton key={i} className="h-24 rounded-2xl" />)}
                </div>
            ) : filteredPapers.length > 0 ? (
                <div className="space-y-3">
                    {filteredPapers.map((paper: any) => (
                        <Card key={paper.id} className="border-border/50 hover:shadow-lg transition-all duration-300">
                            <CardContent className="p-5">
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center shadow-lg">
                                        <FileText className="h-5 w-5 text-white" />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <h3 className="font-semibold truncate">{paper.title}</h3>
                                        <div className="flex items-center gap-3 text-xs text-muted-foreground mt-1">
                                            <span className="flex items-center gap-1">
                                                <BookOpen className="h-3 w-3" /> {paper.subject || 'General'}
                                            </span>
                                            <span className="flex items-center gap-1">
                                                <Calendar className="h-3 w-3" /> {paper.year || '2024'}
                                            </span>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${paper.isPublished
                                            ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400'
                                            : 'bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-400'
                                            }`}>
                                            {paper.isPublished ? 'Published' : 'Draft'}
                                        </span>
                                        <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg">
                                            <Eye className="h-4 w-4" />
                                        </Button>
                                        <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg">
                                            <Download className="h-4 w-4" />
                                        </Button>
                                        <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg text-destructive hover:text-destructive">
                                            <Trash2 className="h-4 w-4" />
                                        </Button>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            ) : (
                <Card className="border-border/50">
                    <CardContent className="py-16 text-center">
                        <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center mx-auto mb-4">
                            <FileText className="h-8 w-8 text-muted-foreground/50" />
                        </div>
                        <h3 className="font-display font-semibold text-lg mb-1">No Past Papers Yet</h3>
                        <p className="text-muted-foreground text-sm mb-6 max-w-sm mx-auto">
                            Upload previous year board exam papers for students to practice and prepare effectively.
                        </p>
                        <Button className="admin-gradient text-white border-0 gap-2 font-semibold shadow-lg" onClick={() => setShowUploadDialog(true)}>
                            <Upload className="h-4 w-4" />
                            Create First Data Container
                        </Button>
                    </CardContent>
                </Card>
            )}

            <Dialog open={showUploadDialog} onOpenChange={setShowUploadDialog}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Create Past Paper Container</DialogTitle>
                        <DialogDescription>
                            Create a holder for a past paper. You can upload/assign questions to it later.
                        </DialogDescription>
                    </DialogHeader>

                    <form onSubmit={handleUploadSubmit} className="space-y-4 pt-4">
                        <div className="space-y-2">
                            <Label>Subject</Label>
                            <Select value={uploadData.subjectId} onValueChange={(val) => setUploadData({ ...uploadData, subjectId: val })}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select Subject" />
                                </SelectTrigger>
                                <SelectContent>
                                    {subjectsData?.subjects?.map((s: any) => (
                                        <SelectItem key={s.id} value={s.id}>{s.nameEn}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label>Year (e.g. 2024)</Label>
                                <Input required value={uploadData.year} onChange={(e) => setUploadData({ ...uploadData, year: e.target.value })} />
                            </div>
                            <div className="space-y-2">
                                <Label>Medium</Label>
                                <Select value={uploadData.medium} onValueChange={(val) => setUploadData({ ...uploadData, medium: val })}>
                                    <SelectTrigger><SelectValue /></SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="en">English</SelectItem>
                                        <SelectItem value="gu">Gujarati</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <Label>Total Marks</Label>
                                <Input type="number" required value={uploadData.totalMarks} onChange={(e) => setUploadData({ ...uploadData, totalMarks: parseInt(e.target.value) })} />
                            </div>
                            <div className="space-y-2">
                                <Label>Duration (Minutes)</Label>
                                <Input type="number" required value={uploadData.durationMinutes} onChange={(e) => setUploadData({ ...uploadData, durationMinutes: parseInt(e.target.value) })} />
                            </div>
                        </div>

                        <DialogFooter className="mt-6">
                            <Button type="button" variant="outline" onClick={() => setShowUploadDialog(false)}>Cancel</Button>
                            <Button type="submit" disabled={uploadMutation.isPending || !uploadData.subjectId}>
                                {uploadMutation.isPending ? 'Saving...' : 'Create Paper Container'}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </div>
    );
}
