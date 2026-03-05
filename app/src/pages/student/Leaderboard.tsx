import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api/client';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Trophy, Medal, Star, Timer, Zap, Loader2, Award } from 'lucide-react';
import { getStreamLabel } from '@/lib/utils/stream';
import { useAuth } from '@/contexts/AuthContext';

interface LeaderboardEntry {
    studentId: string;
    fullName: string;
    totalScore: number;
    streakDays: number;
}

export default function Leaderboard() {
    const { user } = useAuth();

    const { data: response, isLoading } = useQuery<{ leaderboard: LeaderboardEntry[] }>({
        queryKey: ['leaderboard'],
        queryFn: async () => {
            const res = await api.get('/student/leaderboard');
            return res.data;
        },
    });

    if (isLoading) {
        return (
            <div className="flex justify-center items-center py-20">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        );
    }

    const students = response?.leaderboard || [];

    return (
        <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex justify-between items-end">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Top Learners</h1>
                    <p className="text-muted-foreground mt-2">
                        Compete with your peers across Gujarat!
                    </p>
                </div>
                <Trophy className="h-10 w-10 text-yellow-500" />
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Statewide {getStreamLabel(user?.stream)} Leaderboard</CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                    <div className="divide-y">
                        {students.length === 0 ? (
                            <div className="p-8 text-center text-muted-foreground">
                                No activity reported yet. Complete exams to appear here!
                            </div>
                        ) : (
                            students.map((student, index) => {
                                const isMe = student.studentId === user?.id;

                                return (
                                    <div
                                        key={student.studentId}
                                        className={`flex items-center p-4 transition-colors ${isMe ? 'bg-primary/5 hover:bg-primary/10' : 'hover:bg-muted/50'}`}
                                    >
                                        <div className="w-12 text-center font-bold text-lg text-muted-foreground">
                                            {index === 0 && <span className="text-yellow-500 flex justify-center"><Trophy className="h-6 w-6" /></span>}
                                            {index === 1 && <span className="text-slate-400 flex justify-center"><Medal className="h-6 w-6" /></span>}
                                            {index === 2 && <span className="text-amber-600 flex justify-center"><Award className="h-6 w-6" /></span>}
                                            {index > 2 && `#${index + 1}`}
                                        </div>

                                        <div className="flex-1 ml-4">
                                            <div className="font-semibold text-lg flex items-center">
                                                {student.fullName}
                                                {isMe && <span className="ml-2 text-xs bg-primary text-primary-foreground px-2 py-0.5 rounded-full">You</span>}
                                            </div>
                                        </div>

                                        <div className="text-right flex flex-col items-end">
                                            <div className="font-bold text-xl text-primary">{student.totalScore} <span className="text-sm font-normal text-muted-foreground">pts</span></div>
                                            <div className="text-sm text-amber-500 flex items-center">
                                                🔥 {student.streakDays} day streak
                                            </div>
                                        </div>
                                    </div>
                                );
                            })
                        )}
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
