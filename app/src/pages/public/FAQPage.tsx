import { useState } from 'react';
import { Link } from 'react-router-dom';
import { GraduationCap, ChevronDown, ArrowLeft, HelpCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function FAQPage() {
    const [openIndex, setOpenIndex] = useState<number | null>(0);

    const faqs = [
        {
            q: 'How do I register?',
            a: "Click on the Register button on the homepage and fill in your details including your name, email, and mobile number. You'll receive a verification email to activate your account.",
        },
        {
            q: 'Is this platform free?',
            a: 'Yes, ShikhshaPath is completely free for all students. We believe in making quality education accessible to everyone.',
        },
        {
            q: 'How do I take a mock test?',
            a: 'Go to the Mock Test section, select your subject and scope (chapter, unit, or full subject), choose the variant (full or mini), and click Generate Paper. You can then start the test.',
        },
        {
            q: 'What is the exam pattern?',
            a: 'Our mock tests follow the exact GSEB exam pattern with Section A (MCQ - 1 mark), Section B1 (Short - 2 marks), Section B2 (Short - 3 marks), and Section C (Long - 5 marks).',
        },
        {
            q: 'How does the streak system work?',
            a: 'Your streak increases for each day you complete at least one exam or practice session. If you miss a day, your streak resets to 1.',
        },
        {
            q: 'Can I practice in Gujarati?',
            a: 'Yes! ShikhshaPath supports both English and Gujarati. You can switch the language using the language switcher in the navigation bar.',
        },
        {
            q: 'How do I track my progress?',
            a: 'Visit your Dashboard to see your total exams, average score, streak days, and recent activity. The Analytics section provides detailed performance insights.',
        },
        {
            q: 'What is the AI chatbot for?',
            a: 'Our AI chatbot can help answer your study-related doubts, explain concepts, and provide additional practice recommendations in both English and Gujarati.',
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
                        <div className="w-16 h-16 rounded-2xl student-gradient mx-auto mb-6 flex items-center justify-center shadow-xl">
                            <HelpCircle className="h-8 w-8 text-white" />
                        </div>
                        <h1 className="text-4xl md:text-5xl font-display font-bold mb-4">
                            Frequently Asked <span className="gradient-text">Questions</span>
                        </h1>
                        <p className="text-lg text-muted-foreground">
                            Find answers to common questions about ShikhshaPath
                        </p>
                    </div>
                </div>
            </section>

            {/* FAQ Accordion */}
            <section className="py-16">
                <div className="container mx-auto px-4 md:px-6 max-w-2xl">
                    <div className="space-y-3">
                        {faqs.map((faq, i) => (
                            <div
                                key={i}
                                className={`bg-card rounded-2xl border transition-all duration-300 overflow-hidden ${openIndex === i
                                        ? 'border-primary/30 shadow-lg shadow-primary/5'
                                        : 'border-border/50 hover:border-primary/20'
                                    }`}
                            >
                                <button
                                    className="w-full px-6 py-5 text-left flex justify-between items-center gap-4 focus:outline-none transition-colors"
                                    onClick={() => setOpenIndex(openIndex === i ? null : i)}
                                >
                                    <span className="font-display font-semibold text-[15px]">{faq.q}</span>
                                    <ChevronDown
                                        className={`h-5 w-5 text-muted-foreground flex-shrink-0 transition-transform duration-300 ${openIndex === i ? 'rotate-180 text-primary' : ''
                                            }`}
                                    />
                                </button>
                                <div
                                    className={`grid transition-all duration-300 ${openIndex === i ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                                        }`}
                                >
                                    <div className="overflow-hidden">
                                        <p className="px-6 pb-5 text-muted-foreground text-sm leading-relaxed">{faq.a}</p>
                                    </div>
                                </div>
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
