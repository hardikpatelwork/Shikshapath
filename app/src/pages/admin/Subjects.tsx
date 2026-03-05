import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adminApi } from '@/lib/api/client';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { toast } from 'sonner';
import {
    BookOpen,
    Plus,
    Layers,
    FileText,
    Edit,
} from 'lucide-react';

export default function AdminSubjects() {
    const queryClient = useQueryClient();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingSubject, setEditingSubject] = useState<any>(null);
    const [formData, setFormData] = useState({
        nameEn: '',
        nameGu: '',
        stream: 'science_a',
        medium: 'both'
    });
    const { data, isLoading } = useQuery({
        queryKey: ['admin-subjects'],
        queryFn: () => adminApi.getSubjects().then((res) => res.data).catch(() => ({ subjects: [] })),
    });

    const subjects = data?.subjects || data || [];

    const subjectColors = [
        'from-violet-500 to-purple-600',
        'from-cyan-500 to-blue-600',
        'from-emerald-500 to-green-600',
        'from-pink-500 to-rose-600',
        'from-amber-500 to-orange-600',
        'from-indigo-500 to-blue-600',
    ];

    const subjectMutation = useMutation({
        mutationFn: (data: any) =>
            editingSubject
                ? adminApi.updateSubject(editingSubject.id, data)
                : adminApi.createSubject(data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['admin-subjects'] });
            toast.success(editingSubject ? 'Subject updated!' : 'Subject created!');
            setIsModalOpen(false);
        },
        onError: () => toast.error('Something went wrong')
    });

    const handleOpenModal = (subject: any = null) => {
        if (subject) {
            setEditingSubject(subject);
            setFormData({
                nameEn: subject.nameEn || '',
                nameGu: subject.nameGu || '',
                stream: subject.stream || 'science_a',
                medium: subject.medium || 'both'
            });
        } else {
            setEditingSubject(null);
            setFormData({ nameEn: '', nameGu: '', stream: 'science_a', medium: 'both' });
        }
        setIsModalOpen(true);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        subjectMutation.mutate(formData);
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-display font-bold">Subjects & Chapters</h1>
                    <p className="text-muted-foreground mt-1">
                        Manage curriculum structure and content organization
                    </p>
                </div>
                <Button
                    onClick={() => handleOpenModal()}
                    className="admin-gradient text-white border-0 gap-2 font-semibold shadow-lg hover:shadow-xl transition-all"
                >
                    <Plus className="h-4 w-4" />
                    Add Subject
                </Button>
            </div>

            {/* Subjects Grid */}
            {isLoading ? (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
                    {[1, 2, 3, 4, 5, 6].map((i) => <Skeleton key={i} className="h-48 rounded-2xl" />)}
                </div>
            ) : (Array.isArray(subjects) && subjects.length > 0) ? (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
                    {subjects.map((subject: any, index: number) => (
                        <Card key={subject.id} className="border-border/50 hover:shadow-xl transition-all duration-300 hover:-translate-y-1 group overflow-hidden">
                            <div className={`h-2 w-full bg-gradient-to-r ${subjectColors[index % subjectColors.length]}`} />
                            <CardContent className="p-6">
                                <div className="flex items-start justify-between mb-4">
                                    <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${subjectColors[index % subjectColors.length]} flex items-center justify-center shadow-lg`}>
                                        <BookOpen className="h-5 w-5 text-white" />
                                    </div>
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        className="h-8 w-8 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity"
                                        onClick={() => handleOpenModal(subject)}
                                    >
                                        <Edit className="h-3.5 w-3.5" />
                                    </Button>
                                </div>

                                <h3 className="font-display font-bold text-lg mb-1">
                                    {subject.nameEn || subject.name}
                                </h3>
                                {subject.nameGu && (
                                    <p className="text-sm text-muted-foreground mb-4">{subject.nameGu}</p>
                                )}

                                <div className="flex items-center gap-4 text-xs text-muted-foreground">
                                    <span className="flex items-center gap-1">
                                        <Layers className="h-3 w-3" /> {subject.unitCount || 0} Units
                                    </span>
                                    <span className="flex items-center gap-1">
                                        <FileText className="h-3 w-3" /> {subject.chapterCount || 0} Chapters
                                    </span>
                                </div>

                                <div className="flex items-center gap-2 mt-4 pt-4 border-t border-border/50">
                                    <span className={`text-[10px] uppercase font-bold tracking-wider px-2.5 py-1 rounded-full ${subject.stream?.startsWith('science')
                                        ? 'bg-cyan-100 text-cyan-700 dark:bg-cyan-500/20 dark:text-cyan-400'
                                        : subject.stream === 'commerce'
                                            ? 'bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-400'
                                            : 'bg-violet-100 text-violet-700 dark:bg-violet-500/20 dark:text-violet-400'
                                        }`}>
                                        {subject.stream === 'science_a' ? 'A Group (Maths)'
                                            : subject.stream === 'science_b' ? 'B Group (Bio)'
                                                : subject.stream === 'science_ab' ? 'A&B Group'
                                                    : subject.stream || 'All Streams'}
                                    </span>
                                    <span className="text-[10px] uppercase font-bold tracking-wider px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400">
                                        {subject.medium === 'en' ? 'English' : subject.medium === 'gu' ? 'Gujarati' : 'Both'}
                                    </span>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            ) : (
                <Card className="border-border/50">
                    <CardContent className="py-16 text-center">
                        <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center mx-auto mb-4">
                            <BookOpen className="h-8 w-8 text-muted-foreground/50" />
                        </div>
                        <h3 className="font-display font-semibold text-lg mb-1">No Subjects Yet</h3>
                        <p className="text-muted-foreground text-sm mb-6 max-w-sm mx-auto">
                            Create subjects to organize your question bank and content structure.
                        </p>
                        <Button onClick={() => handleOpenModal()} className="admin-gradient text-white border-0 gap-2 font-semibold shadow-lg">
                            <Plus className="h-4 w-4" />
                            Create First Subject
                        </Button>
                    </CardContent>
                </Card>
            )}

            <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>{editingSubject ? 'Edit Subject' : 'Add New Subject'}</DialogTitle>
                        <DialogDescription>
                            Configure the subject details and targeting.
                        </DialogDescription>
                    </DialogHeader>

                    <form onSubmit={handleSubmit} className="space-y-4 pt-4">
                        <div className="space-y-2">
                            <Label>Subject Name (English)</Label>
                            <Input
                                required
                                value={formData.nameEn}
                                onChange={(e) => setFormData({ ...formData, nameEn: e.target.value })}
                                placeholder="e.g. Accountancy"
                            />
                        </div>

                        <div className="space-y-2">
                            <Label>Subject Name (Gujarati)</Label>
                            <Input
                                value={formData.nameGu}
                                onChange={(e) => setFormData({ ...formData, nameGu: e.target.value })}
                                placeholder="e.g. નામાનાં મૂળતત્ત્વો"
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label>Stream</Label>
                                <Select value={formData.stream} onValueChange={(val) => setFormData({ ...formData, stream: val })}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select Stream..." />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="commerce">Commerce</SelectItem>
                                        <SelectItem value="arts">Arts</SelectItem>
                                        <SelectItem value="science_a">Science - A Group (Maths)</SelectItem>
                                        <SelectItem value="science_b">Science - B Group (Biology)</SelectItem>
                                        <SelectItem value="science_ab">Science - A&B Group</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-2">
                                <Label>Language Medium</Label>
                                <Select value={formData.medium} onValueChange={(val) => setFormData({ ...formData, medium: val })}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select Medium..." />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="both">Both</SelectItem>
                                        <SelectItem value="en">English Only</SelectItem>
                                        <SelectItem value="gu">Gujarati Only</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>

                        <DialogFooter className="mt-6">
                            <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)}>
                                Cancel
                            </Button>
                            <Button type="submit" disabled={subjectMutation.isPending}>
                                {subjectMutation.isPending ? 'Saving...' : 'Save Subject'}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </div>
    );
}
