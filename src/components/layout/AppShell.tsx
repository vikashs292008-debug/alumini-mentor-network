import React, { useState, useEffect, useMemo } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Newspaper,
  Users,
  GraduationCap,
  Briefcase,
  Award,
  Rocket,
  CheckSquare,
  Timer,
  Target,
  Flame,
  Brain,
  Compass,
  BookOpen,
  Calendar,
  Globe,
  Sparkles,
  QrCode,
  MessagesSquare,
  ShieldQuestion,
  ArrowLeftRight,
  Code,
  FileText,
  Video,
  Building2,
  Bell,
  MessageSquare,
  BarChart3,
  Settings,
  User,
  Search,
  PanelLeftClose,
  PanelLeftOpen,
  Menu,
  X,
  LogOut,
  CheckCheck,
  ChevronDown,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { demoStore } from '../../services/demoStore';
import { CommandPalette } from '../common/CommandPalette';
import { ThemeToggle } from '../common/ThemeToggle';

interface NavItem {
  label: string;
  path: string;
  icon: React.ElementType;
  badge?: number;
}

interface NavGroup {
  title: string;
  items: NavItem[];
}

const ROUTE_TITLES: Record<string, string> = {
  '/student/dashboard': 'Student Command Center',
  '/mentor/dashboard': 'Alumni Mentor Hub',
  '/admin/dashboard': 'Governance & Moderation',
  '/feed': 'Campus Community Feed',
  '/network': 'My Network',
  '/mentors': 'Alumni Directory',
  '/jobs': 'Jobs & Internships',
  '/referrals': 'Alumni Referral Desk',
  '/opportunities': 'Opportunity Radar',
  '/projects': 'Project Showcase',
  '/tasks': 'Task Kanban Board',
  '/focus': 'Focus Mode & Pomodoro',
  '/goals': 'Career Goals',
  '/habits': 'Habit & XP Heatmap',
  '/planner': 'AI Daily Planner',
  '/calendar': 'Smart Calendar',
  '/vault': 'Knowledge Vault',
  '/roadmap': 'AI Career GPS',
  '/resume-review': 'AI Resume ATS Analyzer',
  '/interview-prep': 'AI Mock Interview Arena',
  '/consultation-room': '1:1 Video & AI Scribe Room',
  '/universe': '3D Global Alumni Globe',
  '/galaxy': 'Connection Galaxy',
  '/passport': 'Career Passport & QR ID',
  '/startups': 'Startups & Co-Founders',
  '/rooms': 'Discussion Rooms',
  '/doubts': 'Anonymous Doubt Box',
  '/skill-exchange': 'Reverse Mentorship',
  '/stories': 'Alumni Career Stories',
  '/squads': 'Campus Study Squads',
  '/drives': 'Campus Placement Drives',
  '/onboarding': 'Personalized Onboarding',
  '/analytics': 'Impact Analytics',
  '/companies': 'Partner Companies',
  '/events': 'Campus Events',
  '/notifications': 'Notification Center',
  '/settings': 'Account Settings',
  '/student/profile': 'Student Profile',
  '/mentor/profile': 'Mentor Profile',
  '/student/messages': 'Messages',
  '/mentor/messages': 'Mentor Messages',
};

const STANDALONE_PATHS = ['/', '/landing', '/login', '/signup', '/forgot-password'];

export const AppShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, profile, role, signOut } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isCommandOpen, setIsCommandOpen] = useState(false);
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsCommandOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Close mobile drawer on navigation
  useEffect(() => {
    setMobileOpen(false);
    setIsNotifOpen(false);
    setIsProfileOpen(false);
  }, [location.pathname]);

  const isStandalone = STANDALONE_PATHS.includes(location.pathname);

  const state = demoStore.getState();
  const unreadNotifications = state.notifications.filter(
    (n) => n.recipient_id === user?.id && !n.read_at
  );
  const pendingInvites = user ? demoStore.getPendingInvitations(user.id).length : 0;
  const openTasksCount = user
    ? demoStore.getTasks(user.id).filter((t) => t.status !== 'completed').length
    : 0;

  const dashboardPath =
    role === 'admin'
      ? '/admin/dashboard'
      : role === 'mentor'
        ? '/mentor/dashboard'
        : '/student/dashboard';

  const messagesPath = role === 'mentor' ? '/mentor/messages' : '/student/messages';
  const profilePath = role === 'mentor' ? '/mentor/profile' : '/student/profile';

  const navGroups: NavGroup[] = useMemo(() => {
    if (role === 'admin') {
      return [
        {
          title: 'Governance',
          items: [
            ...(user ? [{ label: 'Admin Control Center', path: '/admin/dashboard', icon: ShieldCheck }] : []),
            { label: 'Community Feed', path: '/feed', icon: Newspaper },
            { label: 'College Analytics', path: '/analytics', icon: BarChart3 },
            { label: 'Placement Drives', path: '/drives', icon: Building2 },
            { label: 'Events & Programs', path: '/events', icon: Calendar },
            { label: 'Job Moderation', path: '/opportunities', icon: Briefcase },
          ],
        },
        {
          title: 'Campus Directory',
          items: [
            { label: 'Mentors & Directory', path: '/mentors', icon: GraduationCap },
            { label: 'Campus Network', path: '/network', icon: Users, badge: pendingInvites > 0 ? pendingInvites : undefined },
            ...(user ? [{ label: 'Messages', path: messagesPath, icon: MessageSquare }] : []),
            { label: 'Partner Companies', path: '/companies', icon: Building2 },
          ],
        },
        {
          title: 'Account',
          items: [
            ...(user ? [{ label: 'My Profile', path: profilePath, icon: User }] : []),
            { label: 'Notifications', path: '/notifications', icon: Bell, badge: unreadNotifications.length > 0 ? unreadNotifications.length : undefined },
            { label: 'Settings', path: '/settings', icon: Settings },
          ],
        },
      ];
    }

    if (role === 'mentor') {
      return [
        {
          title: 'Mentorship Hub',
          items: [
            ...(user ? [{ label: 'Mentor Dashboard', path: '/mentor/dashboard', icon: LayoutDashboard }] : []),
            { label: 'Community Feed', path: '/feed', icon: Newspaper },
            { label: '1:1 Video Room', path: '/consultation-room', icon: Video },
            { label: 'Referrals Desk', path: '/referrals', icon: Award },
            { label: 'Post Opportunity', path: '/opportunities', icon: Briefcase },
            { label: 'Discussion Rooms', path: '/rooms', icon: MessagesSquare },
            { label: 'Skill Exchange', path: '/skill-exchange', icon: ArrowLeftRight },
            { label: 'Answer Student Doubts', path: '/doubts', icon: ShieldQuestion },
          ],
        },
        {
          title: 'Campus & Network',
          items: [
            { label: 'Alumni Directory', path: '/mentors', icon: GraduationCap },
            { label: 'Campus Network', path: '/network', icon: Users, badge: pendingInvites > 0 ? pendingInvites : undefined },
            ...(user ? [{ label: 'Messages', path: messagesPath, icon: MessageSquare }] : []),
            { label: 'Placement Drives', path: '/drives', icon: Building2 },
            { label: 'Events & Programs', path: '/events', icon: Calendar },
            { label: 'Impact Analytics', path: '/analytics', icon: BarChart3 },
            { label: 'Companies', path: '/companies', icon: Building2 },
          ],
        },
        {
          title: 'Account',
          items: [
            ...(user ? [{ label: 'My Profile', path: profilePath, icon: User }] : []),
            { label: 'Notifications', path: '/notifications', icon: Bell, badge: unreadNotifications.length > 0 ? unreadNotifications.length : undefined },
            { label: 'Settings', path: '/settings', icon: Settings },
          ],
        },
      ];
    }

    const workspaceItems: NavItem[] = [
      ...(user ? [{ label: 'Dashboard', path: dashboardPath, icon: LayoutDashboard }] : []),
      { label: 'Community Feed', path: '/feed', icon: Newspaper },
      { label: 'Daily Planner', path: '/planner', icon: Brain },
      { label: 'Tasks Kanban', path: '/tasks', icon: CheckSquare, badge: openTasksCount > 0 ? openTasksCount : undefined },
      { label: 'Focus Mode', path: '/focus', icon: Timer },
      { label: 'Smart Calendar', path: '/calendar', icon: Calendar },
      { label: 'Knowledge Vault', path: '/vault', icon: BookOpen },
    ];

    const studentCareerItems: NavItem[] = [
      { label: 'AI Career GPS', path: '/roadmap', icon: Compass },
      { label: 'Resume ATS', path: '/resume-review', icon: FileText },
      { label: 'Mock Interviews', path: '/interview-prep', icon: Code },
      { label: '1:1 Video Room', path: '/consultation-room', icon: Video },
      { label: 'Goals & OKRs', path: '/goals', icon: Target },
      { label: 'Habit Heatmap', path: '/habits', icon: Flame },
      { label: 'Onboarding Wizard', path: '/onboarding', icon: Sparkles },
    ];

    const networkItems: NavItem[] = [
      { label: 'Alumni Directory', path: '/mentors', icon: GraduationCap },
      { label: 'My Network', path: '/network', icon: Users, badge: pendingInvites > 0 ? pendingInvites : undefined },
      ...(user ? [{ label: 'Messages', path: messagesPath, icon: MessageSquare }] : []),
      { label: '3D Alumni Globe', path: '/universe', icon: Globe },
      { label: 'Connection Galaxy', path: '/galaxy', icon: Sparkles },
      { label: 'Jobs & Internships', path: '/jobs', icon: Briefcase },
      { label: 'Placement Drives', path: '/drives', icon: Building2 },
      { label: 'Referrals Desk', path: '/referrals', icon: Award },
      { label: 'Study Squads', path: '/squads', icon: Users },
      { label: 'Startups & Co-Founders', path: '/startups', icon: Rocket },
      { label: 'Project Showcase', path: '/projects', icon: Code },
      { label: 'Discussion Rooms', path: '/rooms', icon: MessagesSquare },
      { label: 'Anonymous Doubts', path: '/doubts', icon: ShieldQuestion },
      { label: 'Reverse Mentorship', path: '/skill-exchange', icon: ArrowLeftRight },
      { label: 'Alumni Stories', path: '/stories', icon: Award },
      { label: 'Companies', path: '/companies', icon: Building2 },
    ];

    const personalItems: NavItem[] = [
      { label: 'Career Passport', path: '/passport', icon: QrCode },
      ...(user ? [{ label: 'My Profile', path: profilePath, icon: User }] : []),
      { label: 'Notifications', path: '/notifications', icon: Bell, badge: unreadNotifications.length > 0 ? unreadNotifications.length : undefined },
      { label: 'Settings', path: '/settings', icon: Settings },
    ];

    return [
      { title: 'Workspace', items: workspaceItems },
      { title: 'Career & AI', items: studentCareerItems },
      { title: 'Network', items: networkItems },
      { title: 'Personal', items: personalItems },
    ];
  }, [user, role, dashboardPath, messagesPath, profilePath, openTasksCount, pendingInvites, unreadNotifications.length]);

  if (isStandalone) {
    return <>{children}</>;
  }

  const pageTitle = ROUTE_TITLES[location.pathname] || 'AlumniConnect Workspace';

  const roleBadgeLabel =
    role === 'admin' ? 'Admin' : role === 'mentor' ? 'Verified Mentor' : user ? 'Student' : 'Guest';

  const roleAccentClasses =
    role === 'admin'
      ? 'text-[#22D3EE] border-[#22D3EE]/30 bg-[#22D3EE]/10'
      : role === 'mentor'
        ? 'text-[#C4B5FD] border-[#8B5CF6]/40 bg-[#8B5CF6]/15'
        : 'text-[#C7FF4A] border-[#C7FF4A]/30 bg-[#C7FF4A]/10';

  const renderSidebarContent = (isMobile = false) => (
    <div className="flex flex-col h-full bg-[#070709] border-r border-[#262626]">
      {/* Sidebar Header */}
      <div className="h-14 px-3 flex items-center justify-between border-b border-[#262626] shrink-0">
        <Link to={user ? dashboardPath : '/'} className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#7C3AED]/25 via-[#141414] to-[#06B6D4]/20 border border-[#8B5CF6]/40 flex items-center justify-center shrink-0">
            <GraduationCap className="w-4 h-4 text-[#C7FF4A]" />
          </div>
          {(!collapsed || isMobile) && (
            <div className="min-w-0">
              <div className="text-sm font-bold text-white tracking-tight truncate">AlumniConnect</div>
              <div className="text-[9px] font-mono uppercase tracking-wider text-[#71717A] truncate">
                Atria • TECH VORTEX
              </div>
            </div>
          )}
        </Link>
        {isMobile ? (
          <button
            onClick={() => setMobileOpen(false)}
            className="p-1.5 rounded-lg text-[#A1A1AA] hover:text-white hover:bg-[#141414]"
            aria-label="Close navigation"
          >
            <X className="w-4 h-4" />
          </button>
        ) : (
          <button
            onClick={() => setCollapsed((c) => !c)}
            className="hidden lg:inline-flex p-1.5 rounded-lg text-[#71717A] hover:text-white hover:bg-[#141414] transition-colors cursor-pointer"
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <PanelLeftOpen className="w-4 h-4" /> : <PanelLeftClose className="w-4 h-4" />}
          </button>
        )}
      </div>

      {/* Role Workspace Banner */}
      {(!collapsed || isMobile) && (
        <div className="px-3 pt-3 pb-1 shrink-0">
          <div className="px-2.5 py-2 rounded-xl bg-[#0C0C0C] border border-[#262626] flex items-center justify-between gap-2">
            <span className="text-[10px] font-mono uppercase tracking-wider text-[#A1A1AA]">Portal</span>
            <span className={`px-2 py-0.5 rounded-md text-[10px] font-mono font-bold border ${roleAccentClasses}`}>
              {roleBadgeLabel}
            </span>
          </div>
        </div>
      )}

      {/* Navigation Groups */}
      <nav className="flex-1 overflow-y-auto px-2.5 py-3 space-y-5">
        {navGroups.map((group) => (
          <div key={group.title} className="space-y-1">
            {(!collapsed || isMobile) && (
              <div className="px-2.5 text-[10px] font-mono font-bold uppercase tracking-widest text-[#52525B]">
                {group.title}
              </div>
            )}
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.path;
                return (
                  <Link
                    key={item.path + item.label}
                    to={item.path}
                    title={collapsed && !isMobile ? item.label : undefined}
                    className={`flex items-center justify-between gap-2.5 px-2.5 py-2 rounded-xl text-xs font-medium transition-all ${
                      isActive
                        ? 'bg-gradient-to-r from-[#8B5CF6]/20 via-[#141414] to-[#06B6D4]/10 text-[#C7FF4A] border border-[#8B5CF6]/40 font-semibold shadow-xs'
                        : 'text-[#A1A1AA] hover:text-white hover:bg-[#141414] border border-transparent'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-[#C7FF4A]' : 'text-[#71717A]'}`} />
                      {(!collapsed || isMobile) && <span className="truncate">{item.label}</span>}
                    </div>
                    {(!collapsed || isMobile) && item.badge !== undefined && (
                      <span className="px-1.5 py-0.5 rounded-md bg-[#141414] border border-[#262626] text-[10px] font-mono font-bold text-[#C7FF4A]">
                        {item.badge}
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* AI Copilot Shortcut */}
      <div className="p-2.5 border-t border-[#262626] shrink-0">
        <button
          type="button"
          onClick={() => window.dispatchEvent(new CustomEvent('alumniconnect:open-copilot'))}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-gradient-to-r from-[#7C3AED]/20 to-[#06B6D4]/15 hover:from-[#7C3AED]/30 hover:to-[#06B6D4]/25 border border-[#8B5CF6]/40 text-xs font-semibold text-white transition-all cursor-pointer"
          title="Open Antigravity AI Copilot (Ctrl+J)"
        >
          <Sparkles className="w-4 h-4 text-[#C7FF4A] shrink-0" />
          {(!collapsed || isMobile) && (
            <>
              <span className="truncate">Antigravity AI</span>
              <kbd className="ml-auto text-[9px] font-mono px-1.5 py-0.5 rounded bg-[#050505] border border-[#262626] text-[#A1A1AA]">
                ⌘J
              </kbd>
            </>
          )}
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#050505] text-[#F5F5F5]">
      <CommandPalette isOpen={isCommandOpen} onClose={() => setIsCommandOpen(false)} />

      {/* Desktop Collapsible Sidebar */}
      <aside
        className={`hidden lg:block shrink-0 sticky top-0 h-screen transition-all duration-200 ${
          collapsed ? 'w-[68px]' : 'w-64'
        }`}
      >
        {renderSidebarContent(false)}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="fixed inset-0 bg-black/70 backdrop-blur-xs" onClick={() => setMobileOpen(false)} />
          <aside className="relative w-72 max-w-[85vw] h-full z-10">{renderSidebarContent(true)}</aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Command Header */}
        <header className="sticky top-0 z-30 h-14 bg-[#050505]/90 backdrop-blur-xl border-b border-[#262626] px-3 sm:px-6 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-xl bg-[#0C0C0C] border border-[#262626] text-[#A1A1AA] hover:text-white cursor-pointer"
              aria-label="Open menu"
            >
              <Menu className="w-4 h-4" />
            </button>
            <h2 className="text-sm sm:text-base font-bold text-white tracking-tight truncate">{pageTitle}</h2>
            <span className={`hidden sm:inline-flex px-2 py-0.5 rounded-md text-[10px] font-mono font-bold border ${roleAccentClasses}`}>
              {roleBadgeLabel}
            </span>
          </div>

          {/* Center Global Search Trigger */}
          <button
            type="button"
            onClick={() => setIsCommandOpen(true)}
            className="hidden md:flex items-center justify-between gap-4 w-72 lg:w-80 px-3 py-1.5 rounded-xl bg-[#0C0C0C] hover:bg-[#141414] border border-[#262626] hover:border-[#8B5CF6]/50 text-xs text-[#71717A] hover:text-white transition-all cursor-pointer"
          >
            <span className="flex items-center gap-2 truncate">
              <Search className="w-3.5 h-3.5 text-[#22D3EE]" />
              <span>Search mentors, jobs, tools...</span>
            </span>
            <kbd className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#141414] border border-[#262626] text-[#A1A1AA]">
              Ctrl+K
            </kbd>
          </button>

          {/* Right Controls */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setIsCommandOpen(true)}
              className="md:hidden p-2 rounded-xl bg-[#0C0C0C] border border-[#262626] text-[#A1A1AA] hover:text-white cursor-pointer"
              title="Search (Ctrl+K)"
            >
              <Search className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => window.dispatchEvent(new CustomEvent('alumniconnect:open-copilot'))}
              className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-[#0C0C0C] hover:bg-[#141414] border border-[#8B5CF6]/40 text-xs font-semibold text-[#C4B5FD] hover:text-white transition-all cursor-pointer"
              title="Open Gemini 3 Flash Copilot (Ctrl+J)"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#C7FF4A]" />
              <span>Ask AI</span>
            </button>

            <ThemeToggle />

            {user ? (
              <>
                <div className="relative">
                  <button
                    type="button"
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
                      <div className="absolute right-0 mt-2 w-80 bg-[#0C0C0C] rounded-2xl shadow-2xl border border-[#262626] py-2 z-50">
                        <div className="flex items-center justify-between px-4 py-2 border-b border-[#262626]">
                          <span className="text-xs font-bold text-white">Notifications</span>
                          {unreadNotifications.length > 0 && (
                            <button
                              onClick={() => demoStore.markAllNotificationsAsRead(user.id)}
                              className="text-[11px] text-[#C7FF4A] hover:underline flex items-center gap-1 font-mono cursor-pointer"
                            >
                              <CheckCheck className="w-3.5 h-3.5" /> Mark read
                            </button>
                          )}
                        </div>
                        <div className="max-h-72 overflow-y-auto divide-y divide-[#1C1C1C]">
                          {state.notifications.filter((n) => n.recipient_id === user?.id).length === 0 ? (
                            <div className="p-4 text-center text-xs text-[#A1A1AA]">No notifications yet.</div>
                          ) : (
                            state.notifications
                              .filter((n) => n.recipient_id === user?.id)
                              .slice(0, 6)
                              .map((n) => (
                                <div
                                  key={n.id}
                                  onClick={() => {
                                    demoStore.markNotificationAsRead(n.id);
                                    setIsNotifOpen(false);
                                  }}
                                  className={`p-3 text-xs hover:bg-[#141414] cursor-pointer ${
                                    !n.read_at ? 'bg-[#141414]/80 border-l-2 border-[#C7FF4A]' : ''
                                  }`}
                                >
                                  <div className="font-semibold text-white mb-0.5">{n.title}</div>
                                  <p className="text-[#A1A1AA] line-clamp-2">{n.body}</p>
                                </div>
                              ))
                          )}
                        </div>
                      </div>
                    </>
                  )}
                </div>

                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setIsProfileOpen(!isProfileOpen)}
                    className="flex items-center gap-2 p-1 pr-2 rounded-xl bg-[#0C0C0C] hover:bg-[#141414] border border-[#262626] transition-all cursor-pointer"
                  >
                    <img
                      src={
                        profile?.avatar_path ||
                        'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150'
                      }
                      alt={profile?.full_name || 'User'}
                      className="w-7 h-7 rounded-lg object-cover border border-[#262626]"
                    />
                    <span className="hidden sm:block text-xs font-semibold text-white max-w-[110px] truncate">
                      {profile?.full_name?.split(' ')[0] || 'Account'}
                    </span>
                    <ChevronDown className="w-3.5 h-3.5 text-[#A1A1AA]" />
                  </button>
                  {isProfileOpen && (
                    <>
                      <div className="fixed inset-0 z-40" onClick={() => setIsProfileOpen(false)} />
                      <div className="absolute right-0 mt-2 w-60 bg-[#0C0C0C] rounded-2xl shadow-2xl border border-[#262626] py-2 z-50">
                        <div className="px-4 py-2.5 border-b border-[#262626]">
                          <p className="text-xs font-bold text-white truncate">{profile?.full_name}</p>
                          <p className="text-[11px] text-[#A1A1AA] truncate font-mono">{profile?.email}</p>
                        </div>
                        <div className="py-1 text-xs">
                          <Link
                            to={dashboardPath}
                            onClick={() => setIsProfileOpen(false)}
                            className="block px-4 py-2 text-white hover:bg-[#141414]"
                          >
                            My Dashboard
                          </Link>
                          <Link
                            to={`/in/${user.id}`}
                            onClick={() => setIsProfileOpen(false)}
                            className="block px-4 py-2 text-[#C7FF4A] hover:bg-[#141414] font-semibold"
                          >
                            Public Profile
                          </Link>
                          <Link
                            to={profilePath}
                            onClick={() => setIsProfileOpen(false)}
                            className="block px-4 py-2 text-[#A1A1AA] hover:text-white hover:bg-[#141414]"
                          >
                            Edit Profile
                          </Link>
                          <Link
                            to="/settings"
                            onClick={() => setIsProfileOpen(false)}
                            className="block px-4 py-2 text-[#A1A1AA] hover:text-white hover:bg-[#141414]"
                          >
                            Settings
                          </Link>
                        </div>
                        <div className="border-t border-[#262626] pt-1">
                          <button
                            onClick={() => {
                              setIsProfileOpen(false);
                              signOut();
                              navigate('/');
                            }}
                            className="w-full text-left px-4 py-2 text-xs text-rose-400 hover:bg-rose-500/10 flex items-center gap-2 cursor-pointer"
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
                <Link to="/login" className="px-3 py-1.5 text-xs font-bold text-[#A1A1AA] hover:text-white">
                  Sign In
                </Link>
                <Link
                  to="/signup"
                  className="px-3 py-1.5 text-xs font-bold bg-[#C7FF4A] text-[#050505] rounded-xl"
                >
                  Join
                </Link>
              </div>
            )}
          </div>
        </header>

        {/* Page Body */}
        <div className="flex-1 min-w-0 flex flex-col">{children}</div>
      </div>
    </div>
  );
};
