import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { GraduationCap, Loader2, Eye, EyeOff, Sparkles, BookOpen, MessageCircle, BarChart3 } from 'lucide-react';

export default function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuth();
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
      await login(email, password);
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to login. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Left Panel — Branding */}
      <div className="hidden lg:flex lg:w-1/2 student-gradient relative overflow-hidden items-center justify-center p-12">
        {/* Mesh overlay */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.15)_0%,transparent_50%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_80%,rgba(255,255,255,0.1)_0%,transparent_50%)]" />

        {/* Floating shapes */}
        <div className="absolute top-20 left-16 w-20 h-20 rounded-2xl bg-white/10 rotate-12 animate-float" />
        <div className="absolute bottom-32 right-20 w-16 h-16 rounded-full bg-white/10 animate-float-delayed" />
        <div className="absolute top-1/2 right-12 w-10 h-10 rounded-xl bg-white/5 -rotate-6 animate-float-slow" />

        <div className="relative z-10 max-w-md text-white">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-14 h-14 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center">
              <GraduationCap className="h-8 w-8" />
            </div>
            <div>
              <h1 className="font-display text-2xl font-bold">ShikhshaPath</h1>
              <p className="text-sm text-white/70 font-medium">GSEB Class 12</p>
            </div>
          </div>

          <h2 className="text-3xl font-display font-bold mb-4 leading-tight">
            Your journey to exam success starts here
          </h2>
          <p className="text-white/70 mb-8 leading-relaxed">
            Practice with thousands of questions, take mock tests, and get AI-powered doubt clearing — all in one place.
          </p>

          <div className="space-y-4">
            {[
              { icon: BookOpen, text: '10,000+ practice questions' },
              { icon: MessageCircle, text: 'AI tutor in Gujarati & English' },
              { icon: BarChart3, text: 'Detailed performance analytics' },
            ].map(({ icon: Icon, text }, i) => (
              <div key={i} className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-white/15 flex items-center justify-center">
                  <Icon className="h-4 w-4" />
                </div>
                <span className="text-sm text-white/90 font-medium">{text}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right Panel — Form */}
      <div className="flex-1 flex items-center justify-center p-6 bg-background relative">
        <div className="absolute inset-0 mesh-gradient opacity-30" />

        <div className="w-full max-w-md relative z-10">
          {/* Mobile logo */}
          <div className="flex justify-center mb-8 lg:hidden">
            <Link to="/" className="flex items-center gap-2.5">
              <div className="student-gradient p-2 rounded-xl text-white shadow-lg">
                <GraduationCap className="h-6 w-6" />
              </div>
              <span className="font-display font-bold text-2xl">ShikhshaPath</span>
            </Link>
          </div>

          {/* Form card */}
          <div className="glass-card p-8 rounded-2xl">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-display font-bold">Welcome back</h2>
              <p className="text-muted-foreground mt-1">Sign in to continue your preparation</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              {error && (
                <Alert variant="destructive" className="rounded-xl">
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              <div className="space-y-2">
                <Label htmlFor="email" className="text-sm font-semibold">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="h-11 rounded-xl bg-background/50"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="password" className="text-sm font-semibold">Password</Label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="h-11 rounded-xl bg-background/50 pr-10"
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="absolute right-0 top-0 h-full px-3 text-muted-foreground hover:text-foreground"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </Button>
                </div>
              </div>

              <div className="flex items-center justify-end">
                <Link to="/forgot-password" className="text-sm text-primary hover:underline font-medium">
                  Forgot password?
                </Link>
              </div>

              <Button
                type="submit"
                className="w-full h-11 student-gradient text-white border-0 font-semibold shadow-lg hover:shadow-xl transition-all rounded-xl"
                disabled={isLoading}
              >
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Signing in...
                  </>
                ) : (
                  'Sign In'
                )}
              </Button>

              <p className="text-sm text-center text-muted-foreground">
                Don't have an account?{' '}
                <Link to="/register" className="text-primary hover:underline font-semibold">
                  Create one
                </Link>
              </p>
            </form>
          </div>

          {/* Demo credentials */}
          <div className="mt-6 glass-card p-4 rounded-xl">
            <div className="flex items-center gap-2 mb-2">
              <Sparkles className="h-4 w-4 text-primary" />
              <p className="font-semibold text-sm">Demo Credentials</p>
            </div>
            <div className="space-y-1 text-sm text-muted-foreground">
              <p>Student: <span className="font-mono text-xs bg-muted px-1.5 py-0.5 rounded">student@shikhshapath.in</span> / <span className="font-mono text-xs bg-muted px-1.5 py-0.5 rounded">Student@1234</span></p>
            </div>
          </div>

          {/* Links */}
          <div className="mt-4 flex justify-center gap-4 text-sm">
            <Link to="/about" className="text-muted-foreground hover:text-primary transition-colors font-medium">About</Link>
            <Link to="/contact" className="text-muted-foreground hover:text-primary transition-colors font-medium">Contact</Link>
            <Link to="/faq" className="text-muted-foreground hover:text-primary transition-colors font-medium">FAQ</Link>
            <Link to="/admin-login" className="text-muted-foreground hover:text-primary transition-colors font-medium">Admin</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
