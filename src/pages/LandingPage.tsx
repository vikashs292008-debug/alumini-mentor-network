import React from 'react';
import { Link } from 'react-router-dom';
import {
  Sparkles,
  ArrowRight,
  GraduationCap,
  Globe,
  ShieldCheck,
  Award,
  Cpu,
  Video,
  Rocket,
  Compass,
  QrCode,
  Users,
} from 'lucide-react';
import {
  AuroraBackground,
  MagneticButton,
  Tilt3DCard,
  TextReveal,
  AnimatedCounter,
  BentoGrid,
  BentoCard,
} from '../components/ui/MotionPrimitives';
import { GlobalAlumniGlobe3D } from '../components/three/GlobalAlumniGlobe3D';
import { demoStore } from '../services/demoStore';
import { useAuth } from '../context/AuthContext';

const PARTNER_COMPANIES = [
  'Google',
  'Microsoft',
  'Amazon',
  'Stripe',
  'OpenAI',
  'Anthropic',
  'Tesla',
  'Cisco',
  'Razorpay',
  'Flipkart',
];

export const LandingPage: React.FC = () => {
  const { user, role, signOut } = useAuth();
  const state = demoStore.getState();

  const verifiedMentorsCount = state.mentorProfiles.filter((m) => m.verification_status === 'approved').length;
  const completedSessionsCount = state.mentorProfiles.reduce((acc, m) => acc + m.total_sessions_completed, 0);
  const activeRolesCount = state.opportunities.length;
  const projectsCount = state.projects.length;

  const dashboardHref =
    role === 'admin' ? '/admin/dashboard' : role === 'mentor' ? '/mentor/dashboard' : '/student/dashboard';

  return (
    <AuroraBackground className="min-h-screen text-[#F5F5F5] flex flex-col overflow-x-hidden selection:bg-violet-500 selection:text-white">
      {/* Top Cinematic Header */}
      <header className="sticky top-0 z-40 glass-panel border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-600 to-cyan-500 flex items-center justify-center text-white shadow-lg">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div>
              <span className="font-bold text-sm sm:text-base text-white tracking-tight block leading-none">
                AlumniConnect
              </span>
              <span className="text-[9px] font-mono uppercase tracking-widest text-cyan-300">
                Atria Institute • TECH VORTEX
              </span>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-xs font-medium text-[#A1A1AA]">
            <Link to="/feed" className="hover:text-cyan-300 transition-colors">Campus Feed</Link>
            <Link to="/mentors" className="hover:text-cyan-300 transition-colors">Mentors</Link>
            <Link to="/opportunities" className="hover:text-cyan-300 transition-colors">Opportunities</Link>
            <Link to="/drives" className="hover:text-cyan-300 transition-colors">Placement Drives</Link>
            <Link to="/doubts" className="hover:text-cyan-300 transition-colors">Doubt Box</Link>
          </nav>

          <div className="flex items-center gap-2.5">
            {user ? (
              <>
                <Link to={dashboardHref}>
                  <MagneticButton className="py-2 px-4 text-xs">
                    <span>Open Workspace</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </MagneticButton>
                </Link>
                <button
                  type="button"
                  onClick={() => signOut()}
                  className="px-3.5 py-2 rounded-xl text-xs font-semibold text-[#A1A1AA] hover:text-white border border-white/10 hover:border-rose-400/40 transition-colors cursor-pointer"
                >
                  Sign Out
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="px-3.5 py-2 rounded-xl text-xs font-semibold text-[#E4E4E7] hover:text-white border border-white/10 hover:border-cyan-400/50 transition-colors"
                >
                  Sign In
                </Link>
                <Link to="/signup">
                  <MagneticButton className="py-2 px-4 text-xs">
                    <span>Get Started</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </MagneticButton>
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section with Interactive 3D Alumni Universe */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-16 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-6">
            <TextReveal>
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-violet-500/15 border border-violet-500/30 text-xs font-mono text-cyan-300">
                <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                <span>AI-POWERED CAREER &amp; ALUMNI ECOSYSTEM</span>
              </div>
            </TextReveal>

            <TextReveal delay={0.08}>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-[1.06] text-white">
                YOUR NETWORK.
                <br />
                YOUR FUTURE.
                <br />
                <span className="bg-gradient-to-r from-violet-400 via-cyan-300 to-blue-400 bg-clip-text text-transparent">
                  REDEFINED.
                </span>
              </h1>
            </TextReveal>

            <TextReveal delay={0.16}>
              <p className="text-sm sm:text-base text-[#A1A1AA] max-w-xl leading-relaxed">
                Built by <strong className="text-white">TECH VORTEX</strong> for{' '}
                <strong className="text-white">Atria Institute of Technology</strong>. Connect directly with Alumni Mentors, join live programs, run AI resume ATS scans, practice mock interviews, and manage your placement pipeline.
              </p>
            </TextReveal>

            <TextReveal delay={0.24}>
              <div className="flex flex-wrap items-center gap-3">
                <Link to={user ? dashboardHref : '/signup'}>
                  <MagneticButton className="px-6 py-3">
                    <span>{user ? 'Open Workspace' : 'Create Free Account'}</span>
                    <ArrowRight className="w-4 h-4" />
                  </MagneticButton>
                </Link>
                <Link to="/mentors">
                  <MagneticButton variant="ghost" className="px-5 py-3">
                    <Users className="w-4 h-4 text-cyan-400" />
                    <span>Browse Alumni Mentors</span>
                  </MagneticButton>
                </Link>
              </div>
            </TextReveal>

            {/* Live Counters (Strictly live database totals, 0 baseline) */}
            <div className="pt-6 grid grid-cols-2 sm:grid-cols-4 gap-4 border-t border-white/10 font-mono">
              <div>
                <div className="text-2xl font-black text-white">
                  <AnimatedCounter value={verifiedMentorsCount} />
                </div>
                <div className="text-[10px] text-[#A1A1AA] uppercase">Verified Mentors</div>
              </div>
              <div>
                <div className="text-2xl font-black text-cyan-400">
                  <AnimatedCounter value={completedSessionsCount} />
                </div>
                <div className="text-[10px] text-[#A1A1AA] uppercase">Sessions Held</div>
              </div>
              <div>
                <div className="text-2xl font-black text-violet-400">
                  <AnimatedCounter value={activeRolesCount} />
                </div>
                <div className="text-[10px] text-[#A1A1AA] uppercase">Live Job Radar</div>
              </div>
              <div>
                <div className="text-2xl font-black text-[#C7FF4A]">
                  <AnimatedCounter value={projectsCount} />
                </div>
                <div className="text-[10px] text-[#A1A1AA] uppercase">Showcase Apps</div>
              </div>
            </div>
          </div>

          {/* 3D Interactive Alumni Globe Card */}
          <div className="lg:col-span-6">
            <Tilt3DCard glowColor="cyan" className="p-4 sm:p-5 glass-panel glow-border-violet">
              <div className="flex items-center justify-between mb-2 px-1">
                <span className="text-[11px] font-mono text-cyan-300 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
                  ATRIA ALUMNI UNIVERSE • INTERACTIVE 3D
                </span>
                <Link to="/galaxy" className="text-[11px] font-mono text-violet-300 hover:underline">
                  View Galaxy →
                </Link>
              </div>
              <GlobalAlumniGlobe3D heightClass="h-[340px] sm:h-[420px]" />
            </Tilt3DCard>
          </div>
        </div>
      </section>

      {/* Floating Company Logo Marquee */}
      <section className="border-y border-white/10 bg-[#0C0C0C]/70 py-5 overflow-hidden">
        <div className="animate-marquee flex items-center gap-8">
          {[...PARTNER_COMPANIES, ...PARTNER_COMPANIES].map((company, idx) => (
            <div
              key={`${company}-${idx}`}
              className="px-5 py-2 rounded-xl bg-[#141414]/90 border border-[#262626] text-xs font-mono font-bold text-[#D4D4D8] tracking-wider uppercase shrink-0"
            >
              {company}
            </div>
          ))}
        </div>
      </section>

      {/* Scroll Storytelling Bento Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-10">
        <TextReveal>
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="text-xs font-mono uppercase tracking-widest text-cyan-400">
              25+ INTEGRATED CAPABILITIES
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-white">
              Engineered for National-Level Scale
            </h2>
            <p className="text-sm text-[#A1A1AA]">
              Every tool students, mentors, founders, and campus admins need—backed by real Supabase RLS and server-side OpenAI pipelines.
            </p>
          </div>
        </TextReveal>

        <BentoGrid>
          <BentoCard colSpan="md:col-span-2">
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-2">
                <Cpu className="w-6 h-6 text-cyan-400" />
                <h3 className="text-lg font-bold text-white">AI Career Copilot, Mock Arena &amp; ATS Analyzer</h3>
                <p className="text-xs text-[#A1A1AA] max-w-lg leading-relaxed">
                  Server-side OpenAI evaluates your Technical &amp; HR mock interviews, computes ATS resume keyword match scores, generates custom Career GPS roadmaps, and chats in 7+ languages.
                </p>
              </div>
              <Link to="/interview-prep" className="text-xs font-mono text-cyan-400 hover:underline shrink-0">
                Launch Arena →
              </Link>
            </div>
          </BentoCard>

          <BentoCard>
            <Award className="w-6 h-6 text-violet-400 mb-3" />
            <h3 className="text-base font-bold text-white mb-1">Job Radar &amp; Alumni Referrals</h3>
            <p className="text-xs text-[#A1A1AA] leading-relaxed mb-3">
              Track internship &amp; full-time pipelines in Kanban and request verified alumni referrals.
            </p>
            <Link to="/opportunities" className="text-xs font-mono text-violet-300 hover:underline">
              Open Job Radar →
            </Link>
          </BentoCard>

          <BentoCard>
            <Video className="w-6 h-6 text-blue-400 mb-3" />
            <h3 className="text-base font-bold text-white mb-1">1:1 Video &amp; Mentor Programs</h3>
            <p className="text-xs text-[#A1A1AA] leading-relaxed mb-3">
              Join Mentor workshops, book 1-on-1 coaching sessions, and use consented AI call summaries.
            </p>
            <Link to="/consultation-room" className="text-xs font-mono text-blue-300 hover:underline">
              Enter Room →
            </Link>
          </BentoCard>

          <BentoCard>
            <Rocket className="w-6 h-6 text-[#C7FF4A] mb-3" />
            <h3 className="text-base font-bold text-white mb-1">Campus Study Squads &amp; Drives</h3>
            <p className="text-xs text-[#A1A1AA] leading-relaxed mb-3">
              Team up for DSA/hackathon prep and track upcoming campus placement drives in one board.
            </p>
            <Link to="/squads" className="text-xs font-mono text-[#C7FF4A] hover:underline">
              Join a Squad →
            </Link>
          </BentoCard>

          <BentoCard>
            <Users className="w-6 h-6 text-cyan-400 mb-3" />
            <h3 className="text-base font-bold text-white mb-1">Campus Board &amp; Doubt Box</h3>
            <p className="text-xs text-[#A1A1AA] leading-relaxed mb-3">
              Connect with Mentors, Teachers, and Friends or ask anonymous career questions safely.
            </p>
            <Link to="/doubts" className="text-xs font-mono text-cyan-300 hover:underline">
              Ask Anonymously →
            </Link>
          </BentoCard>
        </BentoGrid>
      </section>

      {/* Footer */}
      <footer className="mt-auto border-t border-white/10 bg-[#050505] py-8 px-4">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-mono text-[#71717A]">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-cyan-400" />
            <span>© 2026 Atria Institute of Technology • Developed by Team TECH VORTEX</span>
          </div>
          <div className="flex items-center gap-5">
            <Link to="/login" className="hover:text-white">Sign In</Link>
            <Link to="/signup" className="hover:text-white">Register</Link>
            <Link to="/stories" className="hover:text-white">Success Stories</Link>
            <Link to="/rooms" className="hover:text-white">Rooms</Link>
          </div>
        </div>
      </footer>
    </AuroraBackground>
  );
};
