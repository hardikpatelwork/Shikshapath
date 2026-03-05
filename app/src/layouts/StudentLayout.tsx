import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useTheme } from '@/contexts/ThemeContext';
import { LanguageSwitcher } from '@/components/LanguageSwitcher';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  BookOpen,
  Home,
  MessageCircle,
  Bookmark,
  BarChart3,
  User,
  LogOut,
  Moon,
  Sun,
  Menu,
  GraduationCap,
  Trophy,
  FileText,
  X,
  ChevronDown,
} from 'lucide-react';
import { useState } from 'react';

export default function StudentLayout() {
  const { user, logout } = useAuth();
  const { isDarkMode, toggleDarkMode } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const navigation = [
    { name: 'Dashboard', href: '/dashboard', icon: Home },
    { name: 'Practice', href: '/subjects', icon: BookOpen },
    { name: 'AI Tutor', href: '/chatbot', icon: MessageCircle },
    { name: 'Leaderboard', href: '/leaderboard', icon: Trophy },
    { name: 'Board Papers', href: '/past-papers', icon: FileText },
    { name: 'Bookmarks', href: '/bookmarks', icon: Bookmark },
    { name: 'Analytics', href: '/analytics', icon: BarChart3 },
  ];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="student-theme min-h-screen bg-background relative overflow-hidden">
      {/* Decorative Background */}
      <div className="fixed inset-0 -z-10 pointer-events-none mesh-gradient" />

      {/* Header */}
      <header className="sticky top-0 z-50 w-full backdrop-blur-xl bg-background/70 border-b border-border/50">
        <div className="container mx-auto">
          <div className="flex h-16 items-center px-4 md:px-6 justify-between">
            {/* Logo */}
            <Link to="/dashboard" className="flex items-center gap-2.5 mr-8 group">
              <div className="student-gradient p-2 rounded-xl text-white shadow-lg group-hover:shadow-xl group-hover:scale-105 transition-all">
                <GraduationCap className="h-5 w-5" />
              </div>
              <div className="flex flex-col">
                <span className="font-display font-bold text-lg tracking-tight leading-none">ShikhshaPath</span>
                <span className="text-[9px] text-muted-foreground uppercase tracking-[0.2em] font-semibold mt-0.5">Student Portal</span>
              </div>
            </Link>

            {/* Desktop Navigation */}
            <nav className="hidden lg:flex items-center gap-0.5 flex-1">
              {navigation.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.href ||
                  (item.href === '/subjects' && location.pathname.startsWith('/subjects'));
                return (
                  <Link
                    key={item.name}
                    to={item.href}
                    className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${isActive
                      ? 'student-gradient text-white shadow-md'
                      : 'text-muted-foreground hover:text-foreground hover:bg-accent'
                      }`}
                  >
                    <Icon className="h-4 w-4" />
                    {item.name}
                  </Link>
                );
              })}
            </nav>

            {/* Right side actions */}
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="icon"
                onClick={toggleDarkMode}
                className="hidden sm:flex h-9 w-9 rounded-xl"
              >
                {isDarkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </Button>

              <div className="hidden sm:block">
                <LanguageSwitcher />
              </div>

              <DropdownMenu>
                <DropdownMenuTrigger className="flex items-center gap-2 h-9 px-3 rounded-xl border-2 border-primary/20 hover:border-primary/40 hover:bg-accent transition-all focus:outline-none cursor-pointer">
                  <div className="flex h-6 w-6 items-center justify-center rounded-lg student-gradient text-white font-bold text-xs flex-shrink-0">
                    {user?.fullName?.charAt(0).toUpperCase() || 'U'}
                  </div>
                  <span className="hidden sm:block text-sm font-semibold max-w-[100px] truncate">{user?.fullName}</span>
                  <ChevronDown className="h-3.5 w-3.5 text-muted-foreground flex-shrink-0" />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-64 rounded-2xl p-2">
                  <div className="flex items-center gap-3 p-3 mb-1 rounded-xl bg-muted/50">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl student-gradient text-white font-bold shadow-md">
                      {user?.fullName?.charAt(0).toUpperCase() || 'U'}
                    </div>
                    <div className="flex flex-col min-w-0">
                      <span className="text-sm font-bold truncate">{user?.fullName}</span>
                      <span className="text-xs text-muted-foreground truncate">{user?.email}</span>
                    </div>
                  </div>
                  <DropdownMenuItem className="rounded-xl cursor-pointer py-2.5" onClick={() => navigate('/profile')}>
                    <User className="mr-3 h-4 w-4" /> Profile
                  </DropdownMenuItem>
                  <DropdownMenuItem className="rounded-xl cursor-pointer py-2.5" onClick={() => navigate('/analytics')}>
                    <BarChart3 className="mr-3 h-4 w-4" /> Analytics
                  </DropdownMenuItem>
                  <DropdownMenuSeparator className="my-1" />
                  <DropdownMenuItem className="rounded-xl cursor-pointer py-2.5 text-destructive focus:text-destructive" onClick={handleLogout}>
                    <LogOut className="mr-3 h-4 w-4" /> Logout
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>

              <Button
                variant="ghost"
                size="icon"
                className="lg:hidden h-9 w-9 rounded-xl"
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              >
                {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </Button>
            </div>
          </div>
        </div>

        {/* Mobile Navigation */}
        {isMobileMenuOpen && (
          <div className="lg:hidden border-t border-border/50 bg-background/95 backdrop-blur-xl">
            <nav className="container mx-auto p-3 space-y-0.5">
              {navigation.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.href;
                return (
                  <Link
                    key={item.name}
                    to={item.href}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${isActive
                      ? 'student-gradient text-white'
                      : 'text-muted-foreground hover:bg-accent hover:text-foreground'
                      }`}
                  >
                    <Icon className="h-5 w-5" />
                    {item.name}
                  </Link>
                );
              })}
              <div className="flex items-center gap-2 px-4 pt-3 border-t border-border/50 mt-2">
                <Button variant="ghost" size="sm" onClick={toggleDarkMode} className="gap-2 sm:hidden">
                  {isDarkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                  {isDarkMode ? 'Light Mode' : 'Dark Mode'}
                </Button>
              </div>
            </nav>
          </div>
        )}
      </header>

      {/* Main content */}
      <main className="container mx-auto py-8 px-4 md:px-6">
        <div className="animate-fade-in-up">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
