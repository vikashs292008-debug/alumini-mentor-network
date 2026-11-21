import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  Users,
  Briefcase,
  MessageSquare,
  Bell,
  LayoutDashboard,
  LogOut,
  ChevronDown,
  GraduationCap,
  Building2,
  Menu,
  X,
  Newspaper,
  CheckCheck,
  Search,
  FileText,
  Code,
  CheckSquare,
  Target,
  Flame,
  Timer,
  Award,
  Rocket,
  Video,
  Wrench,
  Globe,
  QrCode,
  ShieldQuestion,
  MessagesSquare,
  ArrowLeftRight,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { demoStore } from '../../services/demoStore';
import { CommandPalette } from '../common/CommandPalette';
import { ThemeToggle } from '../common/ThemeToggle';

export const Navbar: React.FC = () => {
  const {
    user,
    profile,
    role,
    signOut,
  } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isToolsOpen, setIsToolsOpen] = useState(false);
  const [isCommandOpen, setIsCommandOpen] = useState(false);

  // Keyboard shortcut Ctrl+K / Cmd+K listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsCommandOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Subscribe to notifications & network invites
  const state = demoStore.getState();
  const unreadNotifications = state.notifications.filter(
    (n) => n.recipient_id === user?.id && !n.read_at
  );
  const pendingInvites = user ? demoStore.getPendingInvitations(user.id).length : 0;

  const getDashboardLink = () => {
    if (role === 'admin') return '/admin/dashboard';
    if (role === 'mentor') return '/mentor/dashboard';
    return '/student/dashboard';
  };

  const getMessagesLink = () => {
    if (role === 'mentor') return '/mentor/messages';
    return '/student/messages';
  };

  const navLinks = [
    { label: 'Home', path: '/feed', icon: Newspaper },
    { label: 'Network', path: '/network', icon: Users, badge: pendingInvites > 0 ? pendingInvites : undefined },
    { label: 'Mentors', path: '/mentors', icon: GraduationCap },
    { label: 'Jobs', path: '/jobs', icon: Briefcase },
    { label: 'Referrals', path: '/referrals', icon: Award },
    { label: 'Projects', path: '/projects', icon: Rocket },
    { label: 'Productivity', path: '/tasks', icon: CheckSquare },
  ];

  const toolsLinks = [
    ...(user
      ? [
          { label: 'My Dashboard', path: getDashboardLink(), icon: LayoutDashboard },
          { label: 'Messages', path: getMessagesLink(), icon: MessageSquare },
        ]
      : []),
    { label: '3D Alumni Globe', path: '/universe', icon: Globe },
    { label: 'Connection Galaxy', path: '/galaxy', icon: Sparkles },
    { label: 'Career Passport (QR ID)', path: '/passport', icon: QrCode },
    { label: 'Startups & Co-Founders', path: '/startups', icon: Rocket },
    { label: 'Discussion Rooms', path: '/rooms', icon: MessagesSquare },
    { label: 'Anonymous Doubts', path: '/doubts', icon: ShieldQuestion },
    { label: 'Reverse Mentorship', path: '/skill-exchange', icon: ArrowLeftRight },
    { label: 'Alumni Stories', path: '/stories', icon: Award },
    { label: 'AI Onboarding Wizard', path: '/onboarding', icon: Target },
    { label: 'AI Interview Simulator', path: '/interview-prep', icon: Code },
    { label: 'Resume ATS Scanner', path: '/resume-review', icon: FileText },
    { label: '1:1 Consultation Room', path: '/consultation-room', icon: Video },
    { label: 'Companies Directory', path: '/companies', icon: Building2 },
    { label: 'Notifications', path: '/notifications', icon: Bell },
    { label: 'Career Roadmap', path: '/roadmap', icon: Target },
    { label: 'Habit Heatmap', path: '/habits', icon: Flame },
    { label: 'Focus Timer', path: '/focus', icon: Timer },
  ];

  const handleMarkAllRead = () => {
    if (user?.id) {
      demoStore.markAllNotificationsAsRead(user.id);
    }
  };

  if (['/', '/login', '/signup', '/forgot-password'].includes(location.pathname) && !user) {
    return null;
  }

  return (
    <>
      <CommandPalette isOpen={isCommandOpen} onClose={() => setIsCommandOpen(false)} />

      <header className="sticky top-0 z-40 w-full bg-[#050505]/95 backdrop-blur-xl border-b border-[#262626] transition-colors">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 gap-2 min-w-0">
            {/* Logo & Institutional Brand */}
            <div className="flex items-center gap-2 shrink-0">
              <Link to={user ? '/feed' : '/'} className="flex items-center gap-2.5 group">
                <div className="w-9 h-9 rounded-xl bg-[#141414] border border-[#262626] flex items-center justify-center text-[#C7FF4A] group-hover:border-[#C7FF4A]/60 transition-all shadow-sm">
                  <GraduationCap className="w-5 h-5 text-[#C7FF4A]" />
                </div>
                <div className="flex flex-col">
                  <span className="text-sm sm:text-base font-bold tracking-tight text-white leading-none group-hover:text-[#C7FF4A] transition-colors">
                    AlumniConnect
                  </span>
                  <span className="hidden sm:block text-[9px] font-mono font-medium text-[#A1A1AA] tracking-wider uppercase mt-0.5">
                    Atria Institute • TECH VORTEX
                  </span>
                </div>
              </Link>
            </div>

            {/* Quick Command Palette Trigger (2XL) */}
            <button
              onClick={() => setIsCommandOpen(true)}
              className="hidden 2xl:flex items-center gap-2 px-3 py-1.5 bg-[#0C0C0C] hover:bg-[#141414] text-[#A1A1AA] hover:text-white rounded-xl text-xs border border-[#262626] hover:border-[#C7FF4A]/40 transition-all shrink-0 cursor-pointer"
              title="Search platform (Ctrl+K)"
            >
              <Search className="w-3.5 h-3.5 text-[#C7FF4A]" />
              <span>Search...</span>
              <kbd className="text-[10px] bg-[#141414] border border-[#262626] px-1.5 py-0.5 rounded text-[#A1A1AA] font-mono">
                ⌘K
              </kbd>
            </button>

            {/* Desktop Navigation Links */}
            <nav className="hidden lg:flex items-center gap-0.5 xl:gap-1 min-w-0">
              {navLinks.map((link) => {
                const Icon = link.icon;
                const isActive = location.pathname === link.path;
                return (
                  <Link
                    key={link.path}
                    to={link.path}
                    className={`flex flex-col items-center justify-center px-2.5 py-1.5 rounded-xl text-[11px] font-medium transition-all whitespace-nowrap ${
                      isActive
                        ? 'bg-[#141414] text-[#C7FF4A] border border-[#C7FF4A]/30 font-semibold'
                        : 'text-[#A1A1AA] hover:text-white hover:bg-[#141414]'
                    }`}
                  >
                    <div className="relative">
                      <Icon className={`w-4 h-4 mb-0.5 ${isActive ? 'text-[#C7FF4A]' : 'text-[#A1A1AA]'}`} />
                      {'badge' in link && (link as any).badge && (
                        <span className="absolute -top-1.5 -right-2 px-1 bg-rose-600 text-white rounded-full text-[9px] font-bold leading-tight">
                          {(link as any).badge}
                        </span>
                      )}
                    </div>
                    <span>{link.label}</span>
                  </Link>
                );
              })}

              {/* Tools & Workspace Dropdown */}
              <div className="relative">
                <button
                  onClick={() => setIsToolsOpen(!isToolsOpen)}
                  className={`flex flex-col items-center justify-center px-2.5 py-1.5 rounded-xl text-[11px] font-medium transition-all whitespace-nowrap cursor-pointer ${
                    toolsLinks.some((t) => t.path === location.pathname)
                      ? 'bg-[#141414] text-[#C7FF4A] border border-[#C7FF4A]/30 font-semibold'
                      : 'text-[#A1A1AA] hover:text-white hover:bg-[#141414]'
                  }`}
                >
                  <div className="flex items-center gap-0.5 mb-0.5">
                    <Wrench className="w-4 h-4" />
                    <ChevronDown className="w-3 h-3" />
                  </div>
                  <span>Tools</span>
                </button>

                {isToolsOpen && (
                  <>
                    <div
                      className="fixed inset-0 z-40"
                      onClick={() => setIsToolsOpen(false)}
                    />
                    <div className="absolute right-0 mt-2 w-64 bg-[#0C0C0C] rounded-2xl shadow-2xl border border-[#262626] py-2 z-50 animate-fade-scale">
                      <div className="px-4 py-2 border-b border-[#262626]">
                        <span className="text-[10px] font-mono uppercase tracking-wider text-[#C7FF4A] font-bold">
                          Career &amp; Productivity Suite
                        </span>
                      </div>
                      <div className="py-1">
                        {toolsLinks.map((tool) => {
                          const ToolIcon = tool.icon;
                          const isToolActive = location.pathname === tool.path;
                          return (
                            <Link
                              key={tool.path}
                              to={tool.path}
                              onClick={() => setIsToolsOpen(false)}
                              className={`flex items-center gap-2.5 px-4 py-2 text-xs transition-colors ${
                                isToolActive
                                  ? 'bg-[#141414] text-[#C7FF4A] font-semibold'
                                  : 'text-[#A1A1AA] hover:text-white hover:bg-[#141414]'
                              }`}
                            >
                              <ToolIcon className="w-4 h-4 shrink-0" />
                              <span>{tool.label}</span>
                            </Link>
                          );
                        })}
                      </div>
                    </div>
                  </>
                )}
              </div>
            </nav>

            {/* Right Controls */}
            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={() => setIsCommandOpen(true)}
                className="2xl:hidden p-2 text-[#A1A1AA] hover:text-[#C7FF4A] rounded-xl bg-[#0C0C0C] hover:bg-[#141414] border border-[#262626] transition-colors cursor-pointer"
                title="Search platform (Ctrl+K)"
              >
                <Search className="w-4 h-4" />
              </button>

              <ThemeToggle />

              {user ? (
                <>
                  {/* Notifications Popover Toggle */}
                  <div className="relative">
                    <button
                      onClick={() => setIsNotifOpen(!isNotifOpen)}
                      className="relative p-2 text-[#A1A1AA] hover:text-[#C7FF4A] rounded-xl bg-[#0C0C0C] hover:bg-[#141414] border border-[#262626] transition-colors cursor-pointer"
                      title="Notifications"
                    >
                      <Bell className="w-4 h-4" />
                      {unreadNotifications.length > 0 && (
                        <span className="absolute -top-1 -right-1 w-4 h-4 bg-rose-600 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                          {unreadNotifications.length}
                        </span>
                      )}
                    </button>

                    {isNotifOpen && (
                      <>
                        <div className="fixed inset-0 z-40" onClick={() => setIsNotifOpen(false)} />
                        <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-[#0C0C0C] rounded-2xl shadow-2xl border border-[#262626] py-2 z-50 animate-fade-scale">
                          <div className="flex items-center justify-between px-4 py-2.5 border-b border-[#262626]">
                            <span className="text-sm font-bold text-white">Notifications</span>
                            {unreadNotifications.length > 0 && (
                              <button
                                onClick={handleMarkAllRead}
                                className="text-xs text-[#C7FF4A] hover:underline flex items-center gap-1 font-mono font-medium cursor-pointer"
                              >
                                <CheckCheck className="w-3.5 h-3.5" /> Mark all read
                              </button>
                            )}
                          </div>
                          <div className="max-h-72 overflow-y-auto divide-y divide-[#1C1C1C]">
                            {state.notifications.filter((n) => n.recipient_id === user?.id).length === 0 ? (
                              <div className="p-4 text-center text-xs text-[#A1A1AA]">No notifications yet.</div>
                            ) : (
                              state.notifications
                                .filter((n) => n.recipient_id === user?.id)
                                .slice(0, 8)
                                .map((n) => (
                                  <div
                                    key={n.id}
                                    onClick={() => {
                                      demoStore.markNotificationAsRead(n.id);
                                      setIsNotifOpen(false);
                                    }}
                                    className={`p-3 text-xs hover:bg-[#141414] cursor-pointer transition-colors ${
                                      !n.read_at ? 'bg-[#141414]/80 border-l-2 border-[#C7FF4A]' : ''
                                    }`}
                                  >
                                    <div className="flex items-center justify-between mb-1">
                                      <span className="font-semibold text-white">{n.title}</span>
                                      <span className="text-[10px] text-[#71717A] font-mono">
                                        {new Date(n.created_at).toLocaleDateString()}
                                      </span>
                                    </div>
                                    <p className="text-[#A1A1AA] leading-relaxed">{n.body}</p>
                                  </div>
                                ))
                            )}
                          </div>
                        </div>
                      </>
                    )}
                  </div>

                  {/* User Profile Dropdown */}
                  <div className="relative">
                    <button
                      onClick={() => setIsProfileOpen(!isProfileOpen)}
                      className="flex items-center gap-2 p-1 pr-2 rounded-xl bg-[#0C0C0C] hover:bg-[#141414] border border-[#262626] hover:border-[#C7FF4A]/40 transition-all cursor-pointer"
                    >
                      <img
                        src={
                          profile?.avatar_path ||
                          'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150'
                        }
                        alt={profile?.full_name || 'User'}
                        className="w-7 h-7 rounded-lg object-cover border border-[#262626]"
                      />
                      <ChevronDown className="w-3.5 h-3.5 text-[#A1A1AA] hidden sm:block" />
                    </button>

                    {isProfileOpen && (
                      <>
                        <div className="fixed inset-0 z-40" onClick={() => setIsProfileOpen(false)} />
                        <div className="absolute right-0 mt-2 w-64 bg-[#0C0C0C] rounded-2xl shadow-2xl border border-[#262626] py-2 z-50 animate-fade-scale">
                          <div className="px-4 py-2.5 border-b border-[#262626]">
                            <p className="text-sm font-bold text-white truncate">{profile?.full_name}</p>
                            <p className="text-xs text-[#A1A1AA] truncate font-mono">{profile?.email}</p>
                            <div className="mt-2">
                              <span className="inline-block px-2 py-0.5 rounded text-[10px] font-mono uppercase font-bold bg-[#141414] text-[#C7FF4A] border border-[#262626]">
                                {role === 'admin' ? 'Administrator' : role === 'mentor' ? 'Alumni Mentor' : 'Student'}
                              </span>
                            </div>
                          </div>

                          <div className="py-1">
                            <Link
                              to={user ? `/in/${user.id}` : '/profile'}
                              onClick={() => setIsProfileOpen(false)}
                              className="block px-4 py-2 text-xs text-[#C7FF4A] hover:bg-[#141414] font-bold"
                            >
                              Public Profile
                            </Link>
                            <Link
                              to={getDashboardLink()}
                              onClick={() => setIsProfileOpen(false)}
                              className="block px-4 py-2 text-xs text-white hover:bg-[#141414] font-medium"
                            >
                              My Dashboard
                            </Link>
                            <div className="border-t border-[#262626] my-1">
                              <span className="block px-4 py-1 text-[10px] font-bold text-[#71717A] uppercase tracking-wider font-mono">
                                Productivity Suite
                              </span>
                              <Link
                                to="/tasks"
                                onClick={() => setIsProfileOpen(false)}
                                className="block px-4 py-1.5 text-xs text-[#A1A1AA] hover:text-white hover:bg-[#141414]"
                              >
                                Kanban Task Manager
                              </Link>
                              <Link
                                to="/focus"
                                onClick={() => setIsProfileOpen(false)}
                                className="block px-4 py-1.5 text-xs text-[#A1A1AA] hover:text-white hover:bg-[#141414]"
                              >
                                Focus Mode &amp; Pomodoro
                              </Link>
                              <Link
                                to="/goals"
                                onClick={() => setIsProfileOpen(false)}
                                className="block px-4 py-1.5 text-xs text-[#A1A1AA] hover:text-white hover:bg-[#141414]"
                              >
                                Goals &amp; Milestones
                              </Link>
                              <Link
                                to="/habits"
                                onClick={() => setIsProfileOpen(false)}
                                className="block px-4 py-1.5 text-xs text-[#A1A1AA] hover:text-white hover:bg-[#141414]"
                              >
                                Habit Activity Heatmap
                              </Link>
                              <Link
                                to="/planner"
                                onClick={() => setIsProfileOpen(false)}
                                className="block px-4 py-1.5 text-xs text-[#A1A1AA] hover:text-white hover:bg-[#141414]"
                              >
                                AI Daily Planner
                              </Link>
                              <Link
                                to="/roadmap"
                                onClick={() => setIsProfileOpen(false)}
                                className="block px-4 py-1.5 text-xs text-[#A1A1AA] hover:text-white hover:bg-[#141414]"
                              >
                                Career Roadmap
                              </Link>
                              <Link
                                to="/vault"
                                onClick={() => setIsProfileOpen(false)}
                                className="block px-4 py-1.5 text-xs text-[#A1A1AA] hover:text-white hover:bg-[#141414]"
                              >
                                Knowledge Vault
                              </Link>
                              <Link
                                to="/calendar"
                                onClick={() => setIsProfileOpen(false)}
                                className="block px-4 py-1.5 text-xs text-[#A1A1AA] hover:text-white hover:bg-[#141414]"
                              >
                                Smart Calendar
                              </Link>
                            </div>
                            <Link
                              to={role === 'mentor' ? '/mentor/profile' : '/student/profile'}
                              onClick={() => setIsProfileOpen(false)}
                              className="block px-4 py-2 text-xs text-[#A1A1AA] hover:text-white hover:bg-[#141414] font-medium"
                            >
                              View &amp; Edit Profile
                            </Link>
                            <Link
                              to="/analytics"
                              onClick={() => setIsProfileOpen(false)}
                              className="block px-4 py-2 text-xs text-[#A1A1AA] hover:text-white hover:bg-[#141414] font-medium"
                            >
                              Network Telemetry
                            </Link>
                            <Link
                              to="/settings"
                              onClick={() => setIsProfileOpen(false)}
                              className="block px-4 py-2 text-xs text-[#A1A1AA] hover:text-white hover:bg-[#141414] font-medium"
                            >
                              Account Settings
                            </Link>
                          </div>

                          <div className="border-t border-[#262626] pt-1">
                            <button
                              onClick={() => {
                                setIsProfileOpen(false);
                                signOut();
                                navigate('/');
                              }}
                              className="w-full text-left px-4 py-2 text-xs text-red-400 hover:bg-red-500/10 flex items-center gap-2 font-medium cursor-pointer"
                            >
                              <LogOut className="w-3.5 h-3.5" /> Sign Out
                            </button>
                          </div>
                        </div>
                      </>
                    )}
                  </div>
                </>
              ) : (
                <div className="flex items-center gap-2">
                  <Link
                    to="/login"
                    className="px-3 py-1.5 text-xs font-bold text-[#A1A1AA] hover:text-white transition-colors"
                  >
                    Sign In
                  </Link>
                  <Link
                    to="/signup"
                    className="px-3.5 py-1.5 text-xs font-bold text-[#050505] bg-[#C7FF4A] hover:bg-[#b8f53a] rounded-xl transition-colors"
                  >
                    Create Account
                  </Link>
                </div>
              )}

              {/* Mobile / Tablet Hamburger Button */}
              <button
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className="lg:hidden p-2 text-[#A1A1AA] hover:text-white rounded-xl bg-[#0C0C0C] hover:bg-[#141414] border border-[#262626] cursor-pointer"
              >
                {isMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile / Tablet Drawer */}
        {isMenuOpen && (
          <div className="lg:hidden border-t border-[#262626] bg-[#0C0C0C] px-4 pt-3 pb-5 space-y-3 max-h-[80vh] overflow-y-auto">
            <button
              onClick={() => {
                setIsMenuOpen(false);
                setIsCommandOpen(true);
              }}
              className="w-full flex items-center justify-between px-3 py-2.5 bg-[#141414] border border-[#262626] rounded-xl text-xs text-[#A1A1AA] font-medium"
            >
              <div className="flex items-center gap-2">
                <Search className="w-4 h-4 text-[#C7FF4A]" />
                <span>Search everything...</span>
              </div>
              <span className="text-[10px] bg-[#050505] px-1.5 py-0.5 rounded border border-[#262626] font-mono">
                ⌘K
              </span>
            </button>

            <div className="grid grid-cols-2 gap-2">
              {[...navLinks, ...toolsLinks].map((link) => {
                const Icon = link.icon;
                const isActive = location.pathname === link.path;
                return (
                  <Link
                    key={link.path}
                    to={link.path}
                    onClick={() => setIsMenuOpen(false)}
                    className={`flex items-center gap-2 px-3 py-2.5 rounded-xl text-xs font-medium ${
                      isActive
                        ? 'bg-[#141414] text-[#C7FF4A] border border-[#C7FF4A]/40 font-semibold'
                        : 'text-[#A1A1AA] hover:text-white hover:bg-[#141414] border border-[#1C1C1C]'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="truncate">{link.label}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        )}
      </header>
    </>
  );
};
