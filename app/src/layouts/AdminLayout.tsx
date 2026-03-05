import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  LayoutDashboard,
  Users,
  HelpCircle,
  FileText,
  LogOut,
  Menu,
  Shield,
  ChevronLeft,
  Bell,
  Search,
  BookOpen,
  Settings,
  X,
} from 'lucide-react';
import { useState } from 'react';

export default function AdminLayout() {
  const { user, adminLogout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  const navigation = [
    { name: 'Dashboard', href: '/admin', icon: LayoutDashboard },
    { name: 'Students', href: '/admin/students', icon: Users },
    { name: 'Question Bank', href: '/admin/questions', icon: HelpCircle },
    { name: 'Past Papers', href: '/admin/past-papers', icon: FileText },
    { name: 'Subjects', href: '/admin/subjects', icon: BookOpen },
  ];

  const handleLogout = () => {
    adminLogout();
    navigate('/admin-login');
  };

  const SidebarContent = () => (
    <div className="flex h-full flex-col">
      {/* Sidebar header */}
      <div className="flex h-16 items-center px-5 border-b border-white/5">
        <Link to="/admin" className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl admin-gradient flex items-center justify-center shadow-lg">
            <Shield className="h-5 w-5 text-white" />
          </div>
          {isSidebarOpen && (
            <div className="flex flex-col">
              <span className="font-display font-bold text-white text-sm leading-none">ShikhshaPath</span>
              <span className="text-[10px] text-emerald-400/80 font-semibold uppercase tracking-widest mt-0.5">Admin</span>
            </div>
          )}
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        <p className={`text-[10px] uppercase tracking-widest text-slate-500 font-semibold mb-3 ${isSidebarOpen ? 'px-3' : 'text-center'}`}>
          {isSidebarOpen ? 'Management' : '—'}
        </p>
        {navigation.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.href;
          return (
            <Link
              key={item.name}
              to={item.href}
              onClick={() => setIsMobileSidebarOpen(false)}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 group ${isActive
                ? 'bg-emerald-500/15 text-emerald-400 shadow-lg shadow-emerald-500/5'
                : 'text-slate-400 hover:text-white hover:bg-white/5'
                }`}
              title={!isSidebarOpen ? item.name : undefined}
            >
              <Icon className={`h-4.5 w-4.5 flex-shrink-0 ${isActive ? 'text-emerald-400' : 'group-hover:text-white'}`} />
              {isSidebarOpen && <span>{item.name}</span>}
            </Link>
          );
        })}
      </nav>

      {/* Sidebar footer */}
      <div className="border-t border-white/5 p-4">
        <div className={`flex items-center ${isSidebarOpen ? 'gap-3' : 'justify-center'}`}>
          <div className="w-9 h-9 rounded-xl admin-gradient flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
            {user?.fullName?.charAt(0).toUpperCase() || 'A'}
          </div>
          {isSidebarOpen && (
            <div className="flex flex-col flex-1 min-w-0">
              <span className="text-sm font-semibold text-white truncate">{user?.fullName}</span>
              <span className="text-[11px] text-slate-500 capitalize">{user?.role}</span>
            </div>
          )}
          {isSidebarOpen && (
            <Button variant="ghost" size="icon" onClick={handleLogout} className="text-slate-400 hover:text-red-400 hover:bg-red-500/10 h-8 w-8">
              <LogOut className="h-4 w-4" />
            </Button>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div className="admin-theme min-h-screen bg-background flex">
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:flex flex-col transition-all duration-300 admin-sidebar-gradient border-r border-white/5 ${isSidebarOpen ? 'w-64' : 'w-[72px]'
          }`}
      >
        <SidebarContent />
      </aside>

      {/* Mobile Sidebar Overlay */}
      {isMobileSidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setIsMobileSidebarOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-64 admin-sidebar-gradient shadow-2xl">
            <div className="absolute top-4 right-4">
              <Button variant="ghost" size="icon" onClick={() => setIsMobileSidebarOpen(false)} className="text-slate-400 hover:text-white">
                <X className="h-5 w-5" />
              </Button>
            </div>
            <SidebarContent />
          </aside>
        </div>
      )}

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <header className="sticky top-0 z-40 flex h-16 items-center border-b bg-background/80 backdrop-blur-xl px-4 lg:px-6 gap-4">
          {/* Mobile menu */}
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsMobileSidebarOpen(true)}
            className="lg:hidden"
          >
            <Menu className="h-5 w-5" />
          </Button>

          {/* Desktop collapse toggle */}
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="hidden lg:flex h-8 w-8"
          >
            <ChevronLeft className={`h-4 w-4 transition-transform ${isSidebarOpen ? '' : 'rotate-180'}`} />
          </Button>

          {/* Search bar */}
          <div className="hidden md:flex items-center gap-2 flex-1 max-w-md">
            <div className="relative w-full">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search students, questions..."
                className="w-full h-9 pl-9 pr-4 rounded-xl border border-border bg-muted/50 text-sm outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
              />
            </div>
          </div>

          {/* Right side */}
          <div className="ml-auto flex items-center gap-3">
            <Button variant="ghost" size="icon" className="relative h-9 w-9 rounded-xl">
              <Bell className="h-4 w-4" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-emerald-500 rounded-full" />
            </Button>

            <Link to="/dashboard" className="text-sm text-muted-foreground hover:text-foreground font-medium transition-colors">
              Student View
            </Link>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="relative h-9 w-9 rounded-xl p-0 overflow-hidden border border-border/50">
                  <div className="flex h-full w-full items-center justify-center admin-gradient text-white font-bold text-sm">
                    {user?.fullName?.charAt(0).toUpperCase() || 'A'}
                  </div>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56 rounded-xl p-1.5">
                <div className="px-3 py-2 mb-1">
                  <p className="text-sm font-semibold">{user?.fullName}</p>
                  <p className="text-xs text-muted-foreground">{user?.email}</p>
                </div>
                <DropdownMenuSeparator />
                <DropdownMenuItem className="rounded-lg cursor-pointer py-2" onClick={() => navigate('/admin')}>
                  <LayoutDashboard className="mr-2 h-4 w-4" /> Dashboard
                </DropdownMenuItem>
                <DropdownMenuItem className="rounded-lg cursor-pointer py-2" onClick={() => navigate('/admin/settings')}>
                  <Settings className="mr-2 h-4 w-4" /> Settings
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem className="rounded-lg cursor-pointer py-2 text-destructive focus:text-destructive" onClick={handleLogout}>
                  <LogOut className="mr-2 h-4 w-4" /> Logout
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            <Button
              variant="ghost"
              onClick={handleLogout}
              className="hidden sm:flex text-red-500 hover:text-red-600 hover:bg-red-500/10 h-9 rounded-xl"
            >
              <LogOut className="h-4 w-4 mr-2" />
              Logout
            </Button>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 p-4 lg:p-6 overflow-auto">
          <div className="animate-fade-in-up">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
