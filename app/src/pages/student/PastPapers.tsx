import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api/client';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Download, FileText, Loader2 } from 'lucide-react';

interface Subject {
    nameEn: string;
    nameGu: string;
}

interface PastPaper {
    id: string;
    year: string;
    totalMarks: number;
    durationMinutes: number;
    pdfStoragePath: string;
    subject: Subject;
}

export default function PastPapers() {
    const { data: response, isLoading, error } = useQuery<{ pastPapers: PastPaper[] }>({
        queryKey: ['past-papers'],
        queryFn: async () => {
            const res = await api.get('/student/past-papers');
            return res.data;
        },
    });

    const papers = response?.pastPapers || [];

    if (isLoading) {
        return (
            <div className="flex justify-center items-center py-20">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        );
    }

    if (error) {
        return (
            <div className="text-center text-red-500 p-8">
                Failed to load past papers.
            </div>
        );
    }

    return (
        <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex justify-between items-end">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">GSEB Past Board Papers</h1>
                    <p className="text-muted-foreground mt-2">
                        Download official board exam papers from previous years for your stream.
                    </p>
                </div>
            </div>

            {papers.length === 0 ? (
                <Card className="border-dashed bg-muted/50">
                    <CardContent className="flex flex-col items-center justify-center h-48 text-center text-muted-foreground">
                        <FileText className="h-10 w-10 mb-4 text-muted-foreground/50" />
                        <p>No past papers available securely for your stream yet.</p>
                    </CardContent>
                </Card>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {papers.map((paper) => (
                        <Card key={paper.id} className="hover:shadow-md transition-all group">
                            <CardHeader className="pb-3">
                                <div className="flex justify-between items-start mb-2">
                                    <div className="p-2 bg-primary/10 text-primary rounded-lg group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                                        <FileText className="h-5 w-5" />
                                    </div>
                                    <span className="text-sm font-semibold bg-primary/10 text-primary px-2 py-1 rounded-full">
                                        {paper.year}
                                    </span>
                                </div>
                                <CardTitle className="text-xl">{paper.subject.nameEn}</CardTitle>
                                <CardDescription>
                                    {paper.totalMarks} Marks • {paper.durationMinutes} Mins
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <Button
                                    className="w-full mt-4"
                                    variant="outline"
                                    onClick={() => window.open(`http://localhost:5000/files/${paper.pdfStoragePath}`, "_blank")}
                                >
                                    <Download className="w-4 h-4 mr-2" />
                                    Download PDF
                                </Button>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            )}
        </div>
    );
}
