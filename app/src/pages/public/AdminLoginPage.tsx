import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Shield, Loader2, Eye, EyeOff, Lock, Server, Users, Sparkles } from 'lucide-react';

export default function AdminLoginPage() {
    const navigate = useNavigate();
    const { adminLogin } = useAuth();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);

        try {
            await adminLogin(email, password);
            navigate('/admin');
        } catch (err: any) {
            setError(err.response?.data?.error || err.message || 'Failed to login. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex">
            {/* Left Panel — Dark Admin Branding */}
            <div className="hidden lg:flex lg:w-1/2 admin-sidebar-gradient relative overflow-hidden items-center justify-center p-12">
                {/* Gradient mesh */}
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(16,185,129,0.15)_0%,transparent_50%)]" />
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_80%,rgba(14,165,233,0.1)_0%,transparent_50%)]" />

                {/* Grid pattern */}
                <div className="absolute inset-0 opacity-5" style={{
                    backgroundImage: 'linear-gradient(rgba(255,255,255,.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.1) 1px, transparent 1px)',
                    backgroundSize: '50px 50px'
                }} />

                {/* Floating shapes */}
                <div className="absolute top-20 left-16 w-20 h-20 rounded-2xl bg-emerald-500/10 rotate-12 animate-float border border-emerald-500/10" />
                <div className="absolute bottom-32 right-20 w-16 h-16 rounded-full bg-cyan-500/10 animate-float-delayed border border-cyan-500/10" />

                <div className="relative z-10 max-w-md text-white">
                    <div className="flex items-center gap-3 mb-8">
                        <div className="w-14 h-14 rounded-2xl bg-emerald-500/20 backdrop-blur-sm flex items-center justify-center border border-emerald-500/20">
                            <Shield className="h-8 w-8 text-emerald-400" />
                        </div>
                        <div>
                            <h1 className="font-display text-2xl font-bold">Admin Portal</h1>
                            <p className="text-sm text-white/50 font-medium">ShikhshaPath Management</p>
                        </div>
                    </div>

                    <h2 className="text-3xl font-display font-bold mb-4 leading-tight text-white/90">
                        Manage your platform with confidence
                    </h2>
                    <p className="text-white/50 mb-8 leading-relaxed">
                        Access the admin dashboard to manage students, questions, content, and platform analytics.
                    </p>

                    <div className="space-y-4">
                        {[
                            { icon: Users, text: 'Student management & analytics' },
                            { icon: Server, text: 'Question bank & content control' },
                            { icon: Lock, text: 'Secure admin access only' },
                        ].map(({ icon: Icon, text }, i) => (
                            <div key={i} className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-lg bg-emerald-500/15 flex items-center justify-center border border-emerald-500/10">
                                    <Icon className="h-4 w-4 text-emerald-400" />
                                </div>
                                <span className="text-sm text-white/70 font-medium">{text}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Right Panel — Form */}
            <div className="flex-1 flex items-center justify-center p-6 bg-background relative">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(16,185,129,0.05)_0%,transparent_70%)]" />

                <div className="w-full max-w-md relative z-10">
                    {/* Mobile logo */}
                    <div className="flex justify-center mb-8 lg:hidden">
                        <div className="flex items-center gap-2.5">
                            <div className="w-10 h-10 rounded-xl bg-slate-900 flex items-center justify-center">
                                <Shield className="h-5 w-5 text-emerald-400" />
                            </div>
                            <span className="font-display font-bold text-xl">Admin Portal</span>
                        </div>
                    </div>

                    {/* Form card */}
                    <div className="glass-card p-8 rounded-2xl">
                        <div className="text-center mb-8">
                            <div className="w-12 h-12 rounded-xl admin-gradient mx-auto mb-4 flex items-center justify-center shadow-lg">
                                <Shield className="h-6 w-6 text-white" />
                            </div>
                            <h2 className="text-2xl font-display font-bold">Admin Sign In</h2>
                            <p className="text-muted-foreground mt-1">Access the management dashboard</p>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-5">
                            {error && (
                                <Alert variant="destructive" className="rounded-xl">
                                    <AlertDescription>{error}</AlertDescription>
                                </Alert>
                            )}

                            <div className="space-y-2">
                                <Label htmlFor="admin-email" className="text-sm font-semibold">Admin Email</Label>
                                <Input
                                    id="admin-email"
                                    type="email"
                                    placeholder="admin@shikhshapath.in"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                    disabled={isLoading}
                                    className="h-11 rounded-xl bg-background/50"
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="admin-password" className="text-sm font-semibold">Password</Label>
                                <div className="relative">
                                    <Input
                                        id="admin-password"
                                        type={showPassword ? 'text' : 'password'}
                                        placeholder="Enter admin password"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        required
                                        disabled={isLoading}
                                        className="h-11 rounded-xl bg-background/50 pr-10"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                                    >
                                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                    </button>
                                </div>
                            </div>

                            <Button
                                type="submit"
                                className="w-full h-11 admin-gradient text-white border-0 font-semibold shadow-lg hover:shadow-xl transition-all rounded-xl"
                                disabled={isLoading}
                            >
                                {isLoading ? (
                                    <>
                                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                        Authenticating...
                                    </>
                                ) : (
                                    'Sign In to Admin'
                                )}
                            </Button>

                            <div className="text-center text-sm text-muted-foreground space-x-2">
                                <Link to="/login" className="hover:text-primary font-medium transition-colors">
                                    Student Login
                                </Link>
                                <span>•</span>
                                <Link to="/" className="hover:text-primary font-medium transition-colors">
                                    Back to Home
                                </Link>
                            </div>
                        </form>
                    </div>

                    {/* Demo credentials */}
                    <div className="mt-6 glass-card p-4 rounded-xl">
                        <div className="flex items-center gap-2 mb-2">
                            <Sparkles className="h-4 w-4 text-emerald-500" />
                            <p className="font-semibold text-sm">Demo Admin Credentials</p>
                        </div>
                        <div className="text-sm text-muted-foreground">
                            <p>Email: <span className="font-mono text-xs bg-muted px-1.5 py-0.5 rounded">admin@shikhshapath.in</span> / Password: <span className="font-mono text-xs bg-muted px-1.5 py-0.5 rounded">Admin@1234</span></p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
