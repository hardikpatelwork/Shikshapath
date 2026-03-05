import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import {
  GraduationCap,
  BookOpen,
  MessageCircle,
  BarChart3,
  CheckCircle,
  ArrowRight,
  Star,
  Sparkles,
  Users,
  Trophy,
  Zap,
  FileText,
  Shield,
  Globe,
  Brain,
  Clock,
  Target,
} from 'lucide-react';

export default function LandingPage() {
  const features = [
    {
      icon: BookOpen,
      titleEn: 'Smart Practice',
      titleGu: 'સ્માર્ટ પ્રેક્ટિસ',
      descEn: 'Chapter-wise MCQ practice with instant feedback and detailed model answers.',
      descGu: 'અધ્યાય-મુજબ MCQ પ્રેક્ટિસ, તાત્કાલિક ફીડબૅક અને વિગતવાર ઉત્તરો સાથે.',
      gradient: 'from-[#6C47FF] to-[#8B6FFF]',
      bg: 'bg-[#6C47FF]/10',
    },
    {
      icon: Target,
      titleEn: 'Mock Tests',
      titleGu: 'મોક ટેસ્ટ',
      descEn: 'Full GSEB-format mock tests (100 marks) with section-wise scoring and grades.',
      descGu: 'GSEB ફોર્મેટ મોક ટેસ્ટ (100 ગુણ) – વિભાગ-વાર સ્કોર અને ગ્રેડ સાથે.',
      gradient: 'from-[#00BFA6] to-[#00D4B8]',
      bg: 'bg-[#00BFA6]/10',
    },
    {
      icon: Brain,
      titleEn: 'AI Doubt Solver',
      titleGu: 'AI ડાઉટ સૉલ્વર',
      descEn: 'Get doubts cleared 24/7 with AI support in both Gujarati & English.',
      descGu: '24/7 AI સહાય – ગુજરાતી અને અંગ્રેજી બંને ભાષામાં શંકા દૂર કરો.',
      gradient: 'from-[#FFD60A] to-[#FFA500]',
      bg: 'bg-[#FFD60A]/10',
    },
    {
      icon: BarChart3,
      titleEn: 'Deep Analytics',
      titleGu: 'ઊંડું વિશ્લેષણ',
      descEn: 'Track progress and identify weak areas with subject-wise performance insights.',
      descGu: 'વિષય-વાર પ્રગતિ ટ્રૅક કરો અને નબળા ક્ષેત્રો ઓળખો.',
      gradient: 'from-[#6C47FF] to-[#00BFA6]',
      bg: 'bg-gradient-to-br from-[#6C47FF]/10 to-[#00BFA6]/10',
    },
  ];

  const stats = [
    { value: '10,000+', labelEn: 'Practice Questions', labelGu: 'પ્રેક્ટિસ પ્રશ્નો', icon: Zap, color: 'text-[#6C47FF]', bg: 'bg-[#6C47FF]/10' },
    { value: '50+', labelEn: 'Mock Tests', labelGu: 'મોક ટેસ્ટ', icon: FileText, color: 'text-[#00BFA6]', bg: 'bg-[#00BFA6]/10' },
    { value: '5+', labelEn: 'Years of Papers', labelGu: 'વર્ષના પ્રશ્નપત્રો', icon: Trophy, color: 'text-[#FFD60A]', bg: 'bg-[#FFD60A]/10' },
    { value: '2', labelEn: 'Languages', labelGu: 'ભાષાઓ', icon: Globe, color: 'text-[#6C47FF]', bg: 'bg-[#6C47FF]/10' },
  ];

  const benefits = [
    { en: 'GSEB-aligned curriculum for Science, Commerce & Arts streams', gu: 'GSEB અભ્યાસક્રમ – વિજ્ઞાન, વ્યાપાર અને કળા પ્રવાહ' },
    { en: 'Instant feedback on MCQs with detailed explanations', gu: 'MCQ પર તાત્કાલિક ફીડબૅક – વિગતવાર સ્પષ્ટતા સાથે' },
    { en: 'Model answers for subjective questions with self-assessment', gu: 'વ્યક્તિગત પ્રશ્નો માટે નમૂના જવાબ – સ્વ-મૂલ્યાંકન સાથે' },
    { en: 'Bilingual support: Gujarati and English', gu: 'ગુજરાતી અને અંગ્રેજી – બન્ને ભાષામાં સ્upportert' },
    { en: 'Track your progress with detailed analytics & leaderboard', gu: 'વિગતવાર analytics અને leaderboard વડે પ્રગતિ ટ્રૅક કરો' },
    { en: 'AI-powered doubt clearance available 24/7', gu: 'AI-powered 24/7 ડાઉટ ક્લિઅરન્સ' },
  ];

  const streams = [
    { en: 'Science A (PCM)', gu: 'વિજ્ઞાન A (PCM)', color: 'bg-[#6C47FF]/10 text-[#6C47FF] border-[#6C47FF]/20' },
    { en: 'Science B (PCB)', gu: 'વિજ્ઞાન B (PCB)', color: 'bg-[#00BFA6]/10 text-[#00BFA6] border-[#00BFA6]/20' },
    { en: 'Commerce', gu: 'વ્યાપાર', color: 'bg-[#FFD60A]/10 text-amber-700 border-[#FFD60A]/30' },
    { en: 'Arts', gu: 'કળા', color: 'bg-[#6C47FF]/10 text-[#6C47FF] border-[#6C47FF]/20' },
  ];

  return (
    <div className="min-h-screen bg-background overflow-hidden">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 backdrop-blur-xl bg-background/80 border-b border-border/50">
        <div className="container mx-auto flex h-16 items-center justify-between px-4 md:px-6">
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="student-gradient p-2 rounded-xl text-white shadow-lg group-hover:shadow-xl group-hover:scale-105 transition-all">
              <GraduationCap className="h-5 w-5" />
            </div>
            <div>
              <span className="font-display font-bold text-lg tracking-tight leading-none block">ShikhshaPath</span>
              <span className="text-[9px] text-muted-foreground font-semibold tracking-widest uppercase">શિક્ષા પથ</span>
            </div>
          </Link>

          <div className="hidden md:flex items-center gap-6">
            <Link to="/about" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">About</Link>
            <Link to="/faq" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">FAQ</Link>
            <Link to="/contact" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">Contact</Link>
          </div>

          <div className="flex items-center gap-3">
            <Link to="/login">
              <Button variant="ghost" className="font-semibold text-sm">Login / લોગિન</Button>
            </Link>
            <Link to="/register">
              <Button className="student-gradient text-white border-0 font-semibold shadow-lg hover:shadow-xl transition-all hover:scale-105 text-sm">
                Get Started
              </Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 lg:pt-40 lg:pb-32">
        <div className="absolute inset-0 mesh-gradient" />

        {/* Floating decorative blobs */}
        <div className="absolute top-28 left-[8%] w-24 h-24 rounded-3xl bg-[#6C47FF]/8 rotate-12 animate-float hidden lg:block" />
        <div className="absolute top-44 right-[12%] w-20 h-20 rounded-full bg-[#00BFA6]/8 animate-float-delayed hidden lg:block" />
        <div className="absolute bottom-16 left-[18%] w-14 h-14 rounded-2xl bg-[#FFD60A]/8 -rotate-12 animate-float-slow hidden lg:block" />
        <div className="absolute bottom-28 right-[8%] w-28 h-28 rounded-3xl bg-[#6C47FF]/6 rotate-6 animate-float hidden lg:block" />

        <div className="container mx-auto relative z-10 px-4 md:px-6">
          <div className="max-w-4xl mx-auto text-center">

            {/* Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 text-primary text-sm font-semibold mb-6 animate-fade-in-up">
              <Sparkles className="h-4 w-4" />
              <span>GSEB Class 12 · ધોરણ 12 બોર્ડ પ્રિપેરેશન</span>
            </div>

            {/* Bilingual headline */}
            <h1 className="text-4xl md:text-6xl lg:text-7xl font-display font-bold tracking-tight mb-4 animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
              <span className="gradient-text">Master Your Exams</span>
            </h1>
            <p className="text-2xl md:text-3xl font-display font-semibold text-muted-foreground mb-6 animate-fade-in-up" style={{ animationDelay: '0.15s' }}>
              પરીક્ષામાં સફળ થાઓ
            </p>

            {/* Bilingual tagline */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mb-10 animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
              <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-[#6C47FF]/10 border border-[#6C47FF]/20">
                <div className="w-2 h-2 rounded-full bg-[#6C47FF]" />
                <span className="text-sm font-semibold text-[#6C47FF]">Practice · Practice · Practice</span>
              </div>
              <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-[#00BFA6]/10 border border-[#00BFA6]/20">
                <div className="w-2 h-2 rounded-full bg-[#00BFA6]" />
                <span className="text-sm font-semibold text-[#00BFA6]">પ્રેક્ટિસ · પ્રગતિ · સફળતા</span>
              </div>
            </div>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center animate-fade-in-up" style={{ animationDelay: '0.3s' }}>
              <Link to="/register">
                <Button size="lg" className="student-gradient text-white border-0 gap-2 text-base px-8 h-12 font-semibold shadow-xl hover:shadow-2xl transition-all hover:scale-105">
                  Start Free / મફત શરૂ કરો
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link to="/login">
                <Button size="lg" variant="outline" className="text-base px-8 h-12 font-semibold border-border/60">
                  Sign In / સાઇન ઇન
                </Button>
              </Link>
            </div>

            {/* Social proof */}
            <div className="mt-12 flex items-center justify-center gap-6 animate-fade-in-up" style={{ animationDelay: '0.4s' }}>
              <div className="flex -space-x-2">
                {['A', 'R', 'P', 'K', 'N'].map((letter, i) => (
                  <div key={i} className="w-9 h-9 rounded-full border-2 border-background student-gradient flex items-center justify-center text-white text-xs font-bold shadow-md">
                    {letter}
                  </div>
                ))}
              </div>
              <div className="text-left">
                <div className="flex items-center gap-0.5">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <Star key={i} className="h-4 w-4 fill-[#FFD60A] text-[#FFD60A]" />
                  ))}
                </div>
                <p className="text-xs text-muted-foreground mt-0.5">1000+ Gujarat students · ગુજરાત વિદ્યાર્થીઓ</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Streams Section */}
      <section className="py-8 border-y border-border/50 bg-card/40 backdrop-blur-sm">
        <div className="container mx-auto px-4 md:px-6">
          <div className="flex flex-wrap items-center justify-center gap-3">
            <span className="text-sm font-semibold text-muted-foreground mr-2">All streams · તમામ પ્રવાહ:</span>
            {streams.map((s) => (
              <span key={s.en} className={`px-4 py-1.5 rounded-full border text-sm font-semibold ${s.color}`}>
                {s.en} · {s.gu}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="relative py-16 bg-card/30">
        <div className="container mx-auto px-4 md:px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-10">
            {stats.map((stat) => {
              const Icon = stat.icon;
              return (
                <div key={stat.labelEn} className="text-center group">
                  <div className={`inline-flex items-center justify-center w-12 h-12 rounded-2xl ${stat.bg} ${stat.color} mb-3 group-hover:scale-110 transition-transform`}>
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="text-3xl lg:text-4xl font-display font-bold gradient-text">{stat.value}</div>
                  <div className="text-sm font-semibold text-foreground/80 mt-0.5">{stat.labelEn}</div>
                  <div className="text-xs text-muted-foreground">{stat.labelGu}</div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 relative">
        <div className="absolute inset-0 mesh-gradient opacity-60" />
        <div className="container mx-auto relative z-10 px-4 md:px-6">

          <div className="text-center max-w-2xl mx-auto mb-16">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 text-primary text-xs font-semibold mb-4 uppercase tracking-wider">
              Features · વિશેષતાઓ
            </div>
            <h2 className="text-3xl md:text-4xl font-display font-bold mb-3">
              Everything to <span className="gradient-text">Excel</span>
            </h2>
            <p className="text-muted-foreground text-lg font-medium">સફળ થવા માટે જે જોઈએ તે બધું</p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <div
                  key={feature.titleEn}
                  className="group relative bg-card rounded-2xl border border-border/50 p-6 hover:shadow-2xl hover:border-primary/20 transition-all duration-500 hover:-translate-y-2"
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  <div className={`w-13 h-13 w-12 h-12 rounded-2xl bg-gradient-to-br ${feature.gradient} flex items-center justify-center mb-5 shadow-lg group-hover:scale-110 transition-transform`}>
                    <Icon className="h-6 w-6 text-white" />
                  </div>
                  <h3 className="font-display font-bold text-base mb-0.5">{feature.titleEn}</h3>
                  <p className="text-xs font-semibold text-muted-foreground mb-3">{feature.titleGu}</p>
                  <p className="text-muted-foreground text-sm leading-relaxed">{feature.descEn}</p>
                  <p className="text-muted-foreground/70 text-xs leading-relaxed mt-2">{feature.descGu}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-24 bg-card/40">
        <div className="container mx-auto px-4 md:px-6">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 text-primary text-xs font-semibold mb-4 uppercase tracking-wider">
                Why ShikhshaPath · કેમ ShikhshaPath?
              </div>
              <h2 className="text-3xl md:text-4xl font-display font-bold mb-3">
                Your Path to <span className="gradient-text">Success</span>
              </h2>
              <p className="text-lg text-muted-foreground font-medium mb-8">સફળતાનો માર્ગ</p>
              <div className="space-y-4">
                {benefits.map((benefit, index) => (
                  <div key={index} className="flex items-start gap-3 group">
                    <div className="mt-0.5 w-6 h-6 rounded-full student-gradient flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform shadow-sm">
                      <CheckCircle className="h-3.5 w-3.5 text-white" />
                    </div>
                    <div>
                      <span className="text-foreground/85 text-sm leading-relaxed block">{benefit.en}</span>
                      <span className="text-muted-foreground text-xs">{benefit.gu}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right side visual */}
            <div className="relative">
              <div className="aspect-square rounded-3xl bg-gradient-to-br from-[#6C47FF]/15 via-transparent to-[#00BFA6]/15 p-8 flex items-center justify-center border border-primary/10 relative overflow-hidden">

                {/* Floating stat cards */}
                <div className="absolute top-8 left-8 bg-card rounded-2xl p-4 shadow-2xl animate-float border border-border/50">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-[#00BFA6]/10 flex items-center justify-center">
                      <CheckCircle className="h-5 w-5 text-[#00BFA6]" />
                    </div>
                    <div>
                      <p className="font-bold text-xs text-muted-foreground">MCQ Score</p>
                      <p className="text-[#00BFA6] font-bold text-xl">92%</p>
                    </div>
                  </div>
                </div>

                <div className="absolute top-8 right-8 bg-card rounded-2xl p-4 shadow-2xl animate-float-delayed border border-border/50">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-[#FFD60A]/15 flex items-center justify-center">
                      <Trophy className="h-5 w-5 text-amber-500" />
                    </div>
                    <div>
                      <p className="font-bold text-xs text-muted-foreground">Rank / ક્રમ</p>
                      <p className="text-amber-500 font-bold text-xl">#3</p>
                    </div>
                  </div>
                </div>

                <div className="absolute bottom-10 left-8 bg-card rounded-2xl p-4 shadow-2xl animate-float-slow border border-border/50">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-[#6C47FF]/10 flex items-center justify-center">
                      <Clock className="h-5 w-5 text-[#6C47FF]" />
                    </div>
                    <div>
                      <p className="font-bold text-xs text-muted-foreground">Streak / સ્ટ્રીક</p>
                      <p className="text-[#6C47FF] font-bold text-xl">21 days</p>
                    </div>
                  </div>
                </div>

                <div className="text-center relative z-10">
                  <div className="w-28 h-28 rounded-3xl student-gradient mx-auto mb-5 flex items-center justify-center shadow-2xl glow-purple">
                    <GraduationCap className="h-14 w-14 text-white" />
                  </div>
                  <p className="text-3xl font-display font-bold gradient-text">શિક્ષા પથ</p>
                  <p className="text-muted-foreground font-semibold mt-1 text-sm">Path of Learning</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 relative overflow-hidden">
        <div className="absolute inset-0 mesh-gradient" />
        <div className="container mx-auto relative z-10 px-4 md:px-6">
          <div className="max-w-3xl mx-auto text-center student-gradient rounded-3xl p-12 md:p-16 shadow-2xl glow-purple relative overflow-hidden">
            <div className="absolute inset-0 shimmer rounded-3xl" />
            <div className="relative z-10">
              <h2 className="text-3xl md:text-4xl font-display font-bold text-white mb-2">
                Ready to Start?
              </h2>
              <p className="text-white/80 text-xl font-semibold mb-6">
                શરૂ કરવા તૈયાર છો?
              </p>
              <p className="text-white/70 mb-8 text-base">
                Join thousands of GSEB Class 12 students · હજારો GSEB વિદ્યાર્થીઓ સાથે જોડાઓ
              </p>
              <Link to="/register">
                <Button size="lg" className="bg-white text-[#6C47FF] hover:bg-white/90 font-bold text-base px-8 h-12 shadow-xl gap-2">
                  Create Free Account / ફ્રી એકાઉન્ટ બનાવો
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border/50 py-12 bg-card/40">
        <div className="container mx-auto px-4 md:px-6">
          <div className="grid md:grid-cols-3 gap-8 items-center">
            <div className="flex items-center gap-2.5">
              <div className="student-gradient p-2 rounded-xl text-white shadow-lg">
                <GraduationCap className="h-5 w-5" />
              </div>
              <div>
                <span className="font-display font-bold text-lg block">ShikhshaPath</span>
                <span className="text-xs text-muted-foreground">શિક્ષા પથ</span>
              </div>
            </div>
            <p className="text-sm text-muted-foreground text-center">
              © 2026 ShikhshaPath.in — GSEB Class 12 Exam Practice Platform
            </p>
            <div className="flex flex-wrap gap-4 text-sm text-muted-foreground md:justify-end">
              <Link to="/about" className="hover:text-foreground transition-colors font-medium">About</Link>
              <Link to="/contact" className="hover:text-foreground transition-colors font-medium">Contact</Link>
              <Link to="/faq" className="hover:text-foreground transition-colors font-medium">FAQ</Link>
              <Link to="/admin-login" className="hover:text-foreground transition-colors font-medium flex items-center gap-1">
                <Shield className="h-3 w-3" /> Admin
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
