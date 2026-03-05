import { Link } from 'react-router-dom';
import { GraduationCap, BookOpen, MessageCircle, Target, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function AboutPage() {
    const values = [
        {
            icon: BookOpen,
            title: 'Practice Exams',
            description: 'Access thousands of chapter-wise and subject-wise questions to strengthen your concepts.',
            gradient: 'from-violet-500 to-purple-600',
        },
        {
            icon: Target,
            title: 'Mock Tests',
            description: 'Take full-length mock tests that follow the exact GSEB exam pattern and structure.',
            gradient: 'from-pink-500 to-rose-600',
        },
        {
            icon: MessageCircle,
            title: 'AI Doubt Solving',
            description: 'Get instant answers to your doubts with our AI-powered chatbot in Gujarati & English.',
            gradient: 'from-cyan-500 to-blue-600',
        },
    ];

    return (
        <div className="min-h-screen bg-background">
            {/* Nav */}
            <nav className="sticky top-0 z-50 backdrop-blur-xl bg-background/70 border-b border-border/50">
                <div className="container mx-auto flex h-16 items-center justify-between px-4 md:px-6">
                    <Link to="/" className="flex items-center gap-2.5">
                        <div className="student-gradient p-2 rounded-xl text-white shadow-lg">
                            <GraduationCap className="h-5 w-5" />
                        </div>
                        <span className="font-display font-bold text-xl">ShikhshaPath</span>
                    </Link>
                    <div className="flex items-center gap-3">
                        <Link to="/">
                            <Button variant="ghost" size="sm" className="gap-2">
                                <ArrowLeft className="h-4 w-4" /> Home
                            </Button>
                        </Link>
                        <Link to="/login">
                            <Button size="sm" className="student-gradient text-white border-0 font-semibold">Login</Button>
                        </Link>
                    </div>
                </div>
            </nav>

            {/* Hero */}
            <section className="py-20 relative">
                <div className="absolute inset-0 mesh-gradient" />
                <div className="container mx-auto px-4 md:px-6 relative z-10">
                    <div className="max-w-3xl mx-auto text-center">
                        <h1 className="text-4xl md:text-5xl font-display font-bold mb-4">
                            About <span className="gradient-text">ShikhshaPath</span>
                        </h1>
                        <p className="text-lg text-muted-foreground leading-relaxed">
                            ShikhshaPath is a comprehensive online learning platform designed specifically for
                            GSEB Class 12 students. We provide practice exams, mock tests, and AI-powered
                            doubt solving to help students excel in their studies.
                        </p>
                    </div>
                </div>
            </section>

            {/* Mission */}
            <section className="py-16 bg-card/50 border-y border-border/50">
                <div className="container mx-auto px-4 md:px-6">
                    <div className="max-w-3xl mx-auto text-center">
                        <h2 className="text-2xl font-display font-bold mb-4">Our Mission</h2>
                        <p className="text-lg text-muted-foreground leading-relaxed">
                            To make quality education accessible to all students in Gujarat and beyond.
                            We believe that every student deserves the best resources to achieve their academic goals.
                        </p>
                    </div>
                </div>
            </section>

            {/* Values */}
            <section className="py-16">
                <div className="container mx-auto px-4 md:px-6">
                    <div className="grid md:grid-cols-3 gap-6">
                        {values.map((value) => {
                            const Icon = value.icon;
                            return (
                                <div key={value.title} className="bg-card rounded-2xl border border-border/50 p-6 hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
                                    <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${value.gradient} flex items-center justify-center mb-4 shadow-lg`}>
                                        <Icon className="h-5 w-5 text-white" />
                                    </div>
                                    <h3 className="font-display font-semibold text-lg mb-2">{value.title}</h3>
                                    <p className="text-muted-foreground text-sm leading-relaxed">{value.description}</p>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* Why Choose */}
            <section className="py-16 bg-card/50 border-y border-border/50">
                <div className="container mx-auto px-4 md:px-6 max-w-3xl">
                    <h2 className="text-2xl font-display font-bold mb-6 text-center">Why Choose ShikhshaPath?</h2>
                    <div className="space-y-3">
                        {[
                            'Comprehensive question bank covering all subjects',
                            'Detailed explanations for every question',
                            'Track your progress with analytics',
                            'Compete with peers on the leaderboard',
                            'Available in both English and Gujarati',
                        ].map((item, i) => (
                            <div key={i} className="flex items-center gap-3 p-3 rounded-xl bg-card border border-border/50">
                                <div className="w-6 h-6 rounded-full student-gradient flex items-center justify-center flex-shrink-0">
                                    <span className="text-white text-xs font-bold">{i + 1}</span>
                                </div>
                                <span className="text-sm font-medium">{item}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="py-8 border-t border-border/50">
                <div className="container mx-auto px-4 md:px-6 text-center text-sm text-muted-foreground">
                    © 2026 ShikhshaPath.in — GSEB Class 12 Exam Practice Platform
                </div>
            </footer>
        </div>
    );
}
