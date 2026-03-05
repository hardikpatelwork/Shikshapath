import { Link } from 'react-router-dom';
import { GraduationCap, Mail, Phone, MapPin, Clock, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function ContactPage() {
    const contactInfo = [
        { icon: Mail, label: 'Email', value: 'support@shikhshapath.in', gradient: 'from-violet-500 to-purple-600' },
        { icon: Phone, label: 'Phone', value: '+91 98765 43210', gradient: 'from-cyan-500 to-blue-600' },
        { icon: MapPin, label: 'Address', value: 'Gujarat, India', gradient: 'from-pink-500 to-rose-600' },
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
                            <span className="gradient-text">Contact Us</span>
                        </h1>
                        <p className="text-lg text-muted-foreground">
                            For any queries, reach out to us through the channels below.
                        </p>
                    </div>
                </div>
            </section>

            {/* Contact Cards */}
            <section className="py-16">
                <div className="container mx-auto px-4 md:px-6 max-w-2xl">
                    <div className="space-y-4">
                        {contactInfo.map((item) => {
                            const Icon = item.icon;
                            return (
                                <div key={item.label} className="flex items-center gap-4 p-5 bg-card rounded-2xl border border-border/50 hover:shadow-xl transition-all duration-300 hover:-translate-y-0.5">
                                    <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${item.gradient} flex items-center justify-center shadow-lg flex-shrink-0`}>
                                        <Icon className="h-5 w-5 text-white" />
                                    </div>
                                    <div>
                                        <p className="text-sm text-muted-foreground font-medium">{item.label}</p>
                                        <p className="font-semibold">{item.value}</p>
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    {/* Business Hours */}
                    <div className="mt-8 p-6 bg-card rounded-2xl border border-border/50">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center shadow-lg">
                                <Clock className="h-4 w-4 text-white" />
                            </div>
                            <h3 className="font-display font-bold text-lg">Business Hours</h3>
                        </div>
                        <div className="text-muted-foreground space-y-1 ml-13">
                            <p>Monday — Saturday: <span className="text-foreground font-medium">9:00 AM — 6:00 PM</span></p>
                            <p>Sunday: <span className="text-foreground font-medium">Closed</span></p>
                        </div>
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
