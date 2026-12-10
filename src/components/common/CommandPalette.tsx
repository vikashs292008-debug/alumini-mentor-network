import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  Users,
  Briefcase,
  Calendar,
  Code,
  FileText,
  TrendingUp,
  LayoutDashboard,
  ShieldCheck,
  ArrowRight,
  Award,
  Rocket,
  Video,
  Flame,
  Target,
  Timer,
} from 'lucide-react';
import { demoStore } from '../../services/demoStore';
import { useAuth } from '../../context/AuthContext';

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({ isOpen, onClose }) => {
  const [query, setQuery] = useState('');
  const navigate = useNavigate();
  const { role } = useAuth();
  const state = demoStore.getState();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const q = query.toLowerCase();

  const mentors = state.mentorProfiles
    .filter((m) => m.verification_status === 'approved')
    .map((mp) => {
      const p = state.profiles.find((prof) => prof.id === mp.profile_id);
      return {
        id: mp.profile_id,
        name: p?.full_name || '',
        company: mp.current_company,
        designation: mp.designation,
        skills: mp.skills,
      };
    })
    .filter(
      (m) =>
        q === '' ||
        m.name.toLowerCase().includes(q) ||
        m.company.toLowerCase().includes(q) ||
        m.skills.some((s) => s.toLowerCase().includes(q))
    )
    .slice(0, 4);

  const jobs = state.opportunities
    .filter(
      (o) =>
        q === '' ||
        o.title.toLowerCase().includes(q) ||
        o.company.toLowerCase().includes(q) ||
        o.required_skills.some((s) => s.toLowerCase().includes(q))
    )
    .slice(0, 3);

  const dashboardPath =
    role === 'admin' ? '/admin/dashboard' : role === 'mentor' ? '/mentor/dashboard' : '/student/dashboard';

  const allPages = [
    { label: 'My Workspace Dashboard', path: dashboardPath, icon: LayoutDashboard, roles: ['student', 'mentor', 'admin'] },
    { label: 'Community Feed & Campus Board', path: '/feed', icon: TrendingUp, roles: ['student', 'mentor', 'admin'] },
    { label: 'Campus & Mentor Programs', path: '/events', icon: Calendar, roles: ['student', 'mentor', 'admin'] },
    { label: 'Campus Placement Drives', path: '/drives', icon: Briefcase, roles: ['student', 'mentor', 'admin'] },
    { label: 'Verified Alumni Mentors', path: '/mentors', icon: Users, roles: ['student', 'mentor', 'admin'] },
    { label: 'Jobs & Pipeline CRM', path: '/opportunities', icon: Briefcase, roles: ['student', 'admin'] },
    { label: 'Platform Analytics', path: '/analytics', icon: ShieldCheck, roles: ['mentor', 'admin'] },
    { label: '1:1 Video Consultation & AI Scribe', path: '/consultation-room', icon: Video, roles: ['student', 'mentor'] },
    { label: 'Alumni Referral Desk & Tracker', path: '/referrals', icon: Award, roles: ['student', 'mentor'] },
    { label: 'Community Discussion Rooms', path: '/rooms', icon: Users, roles: ['student', 'mentor'] },
    { label: 'Anonymous Career Doubt Box', path: '/doubts', icon: ShieldCheck, roles: ['student', 'mentor'] },
    { label: 'Campus Study Squads', path: '/squads', icon: Users, roles: ['student'] },
    { label: 'Tasks Kanban Board', path: '/tasks', icon: Rocket, roles: ['student'] },
    { label: 'Focus Mode & Pomodoro Sprint', path: '/focus', icon: Timer, roles: ['student'] },
    { label: 'AI Daily Planner & Schedule', path: '/planner', icon: Target, roles: ['student'] },
    { label: 'Knowledge Vault & Notes', path: '/vault', icon: FileText, roles: ['student'] },
    { label: 'AI Mock Interview Arena', path: '/interview-prep', icon: Code, roles: ['student'] },
    { label: 'Resume ATS Clinic', path: '/resume-review', icon: FileText, roles: ['student'] },
    { label: 'AI Career Roadmap (GPS)', path: '/roadmap', icon: Target, roles: ['student'] },
  ];

  const instantActions = [
    {
      label: 'Ask Gemini AI Copilot (Ctrl+J)',
      badge: 'AI',
      action: () => {
        onClose();
        window.dispatchEvent(new CustomEvent('alumniconnect:open-copilot'));
      },
      roles: ['student', 'mentor', 'admin'],
    },
    {
      label: 'Open Focus Sprint Timer',
      badge: '25m',
      action: () => handleSelect('/focus'),
      roles: ['student'],
    },
    {
      label: 'Add Task to Kanban Board',
      badge: 'New',
      action: () => handleSelect('/tasks'),
      roles: ['student'],
    },
  ].filter((a) => a.roles.includes(role) && (q === '' || a.label.toLowerCase().includes(q)));

  const pages = allPages
    .filter((p) => p.roles.includes(role))
    .filter((p) => q === '' || p.label.toLowerCase().includes(q));

  const handleSelect = (path: string) => {
    navigate(path);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 p-4">
      <div className="fixed inset-0 bg-black/80 backdrop-blur-md" onClick={onClose} />

      <div className="relative w-full max-w-xl bg-[#0C0C0C] text-[#F5F5F5] rounded-2xl shadow-2xl border border-[#262626] overflow-hidden z-10 animate-scale-up">
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-[#262626] bg-[#141414]/60">
          <Search className="w-5 h-5 text-[#C7FF4A] shrink-0" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search pages, Atria mentors, jobs, referrals, projects..."
            className="w-full text-sm bg-transparent focus:outline-none text-white placeholder-[#71717A]"
          />
          <kbd className="hidden sm:inline-block text-[10px] font-mono font-semibold text-[#A1A1AA] bg-[#141414] border border-[#262626] rounded px-1.5 py-0.5">
            ESC
          </kbd>
        </div>

        <div className="max-h-96 overflow-y-auto p-2 space-y-3 divide-y divide-[#1C1C1C] text-xs">
          {instantActions.length > 0 && (
            <div className="space-y-1">
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#C7FF4A] px-3 py-1 block">
                Instant Actions
              </span>
              {instantActions.map((act) => (
                <button
                  key={act.label}
                  onClick={act.action}
                  className="w-full flex items-center justify-between px-3 py-2 rounded-xl hover:bg-[#141414] text-white hover:text-[#C7FF4A] transition-colors text-left cursor-pointer"
                >
                  <span className="font-semibold">{act.label}</span>
                  <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-[#C7FF4A]/15 text-[#C7FF4A] border border-[#C7FF4A]/30">
                    {act.badge}
                  </span>
                </button>
              ))}
            </div>
          )}

          {pages.length > 0 && (
            <div className="space-y-1">
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#71717A] px-3 py-1 block">
                Quick Navigation
              </span>
              {pages.slice(0, 6).map((page) => {
                const Icon = page.icon;
                return (
                  <button
                    key={page.path}
                    onClick={() => handleSelect(page.path)}
                    className="w-full flex items-center justify-between px-3 py-2 rounded-xl hover:bg-[#141414] text-[#F5F5F5] hover:text-[#C7FF4A] transition-colors text-left"
                  >
                    <div className="flex items-center gap-2.5">
                      <Icon className="w-4 h-4 text-[#A1A1AA]" />
                      <span className="font-medium">{page.label}</span>
                    </div>
                    <ArrowRight className="w-3.5 h-3.5 text-[#52525B]" />
                  </button>
                );
              })}
            </div>
          )}

          {mentors.length > 0 && (
            <div className="pt-2 space-y-1">
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#71717A] px-3 py-1 block">
                Alumni Mentors
              </span>
              {mentors.map((m) => (
                <button
                  key={m.id}
                  onClick={() => handleSelect(`/mentors/${m.id}`)}
                  className="w-full flex items-center justify-between px-3 py-2 rounded-xl hover:bg-[#141414] text-[#F5F5F5] text-left transition-colors"
                >
                  <div>
                    <span className="font-bold text-white">{m.name}</span>
                    <span className="text-[#A1A1AA] ml-1.5">
                      ({m.designation} @ {m.company})
                    </span>
                  </div>
                  <span className="text-[10px] text-[#C7FF4A] font-mono font-semibold bg-[#C7FF4A]/10 border border-[#C7FF4A]/30 px-2 py-0.5 rounded">
                    Book →
                  </span>
                </button>
              ))}
            </div>
          )}

          {jobs.length > 0 && (
            <div className="pt-2 space-y-1">
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#71717A] px-3 py-1 block">
                Career Opportunities
              </span>
              {jobs.map((j) => (
                <button
                  key={j.id}
                  onClick={() => handleSelect('/jobs')}
                  className="w-full flex items-center justify-between px-3 py-2 rounded-xl hover:bg-[#141414] text-[#F5F5F5] text-left transition-colors"
                >
                  <span className="font-semibold text-white">
                    {j.title} • {j.company}
                  </span>
                  <span className="text-[10px] font-mono text-[#A1A1AA]">{j.opportunity_type}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
