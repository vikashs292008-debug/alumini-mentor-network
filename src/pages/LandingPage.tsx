import React, { Suspense, lazy } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  GraduationCap,
  ShieldCheck,
  Compass,
  Users,
  MessageSquare,
  Briefcase,
  Layers,
  Sparkles,
} from 'lucide-react';
import {
  AuroraBackground,
  Tilt3DCard,
  TextReveal,
  AnimatedCounter,
  BentoGrid,
  BentoCard,
} from '../components/ui/MotionPrimitives';
import { ThemeToggle } from '../components/common/ThemeToggle';
import { demoStore } from '../services/demoStore';
import { useAuth } from '../context/AuthContext';

const GlobalAlumniGlobe3D = lazy(() =>
  import('../components/three/GlobalAlumniGlobe3D').then((m) => ({ default: m.GlobalAlumniGlobe3D }))
);

export const LandingPage: React.FC = () => {
  const { user, role, signOut } = useAuth();
  const state = demoStore.getState();

  const verifiedMentorsCount = state.mentorProfiles.filter((m) => m.verification_status === 'approved').length;
  const completedSessionsCount = state.sessions.filter((s) => s.status === 'completed').length;
  const activeRolesCount = state.opportunities.filter((o) => o.moderation_status === 'approved').length;
  const projectsCount = state.projects.length;

  const dashboardHref =
    role === 'admin' ? '/admin/dashboard' : role === 'mentor' ? '/mentor/dashboard' : '/student/dashboard';

  return (
    <AuroraBackground className="min-h-screen app-canvas flex flex-col overflow-x-hidden selection:bg-[#C7FF4A] selection:text-[#09090B]">
      {/* Top Header */}
      <header className="sticky top-0 z-40 glass-panel border-x-0 border-t-0">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#C7FF4A] flex items-center justify-center text-[#09090B] shadow-[0_1px_10px_rgba(199,255,74,0.2)]">
              <GraduationCap className="w-4 h-4" />
            </div>
            <div>
              <span className="font-bold text-sm sm:text-base tracking-tight block leading-none font-display">
                Atria Community 2.0
              </span>
              <span className="text-[10px] font-mono text-zinc-400">
                Connect. Learn. Grow. Achieve.
              </span>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-xs font-medium text-zinc-400">
            <Link to="/mentorship" className="hover:text-white transition-colors">Mentorship</Link>
            <Link to="/career" className="hover:text-white transition-colors">Career Growth</Link>
            <Link to="/community" className="hover:text-white transition-colors">Community</Link>
            <Link to="/collaboration" className="hover:text-white transition-colors">Collaboration</Link>
          </nav>

          <div className="flex items-center gap-2.5">
            <ThemeToggle />
            {user ? (
              <>
                <Link
                  to={dashboardHref}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#C7FF4A] hover:bg-[#d2ff6e] text-[#09090B] text-xs font-semibold transition-all"
                >
                  <span>Open Workspace</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
                <button
                  type="button"
                  onClick={() => void signOut()}
                  className="px-3.5 py-2 rounded-lg text-xs font-semibold text-zinc-400 hover:text-white surface-panel cursor-pointer"
                >
                  Sign Out
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="px-3.5 py-2 rounded-lg text-xs font-semibold surface-panel hover:border-[#C7FF4A]/40 transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  to="/signup"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#C7FF4A] hover:bg-[#d2ff6e] text-[#09090B] text-xs font-semibold transition-all"
                >
                  <span>Join Network</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-16 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-6">
            <TextReveal>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md surface-panel text-[11px] font-mono">
                <span className="w-1.5 h-1.5 rounded-full bg-[#C7FF4A]" />
                <span>Atria Institute of Technology • Mentorship &amp; Growth OS</span>
              </div>
            </TextReveal>

            <TextReveal delay={0.06}>
              <h1 className="text-4xl sm:text-5xl lg:text-[52px] font-extrabold tracking-tight leading-[1.06] font-display">
                Connect. Learn. <span className="text-[#C7FF4A]">Grow. Achieve.</span>
              </h1>
            </TextReveal>

            <TextReveal delay={0.12}>
              <p className="text-sm sm:text-base text-zinc-400 max-w-xl leading-relaxed">
                A unified digital ecosystem for students, verified alumni mentors, and faculty. Match with explainable mentor intelligence, close skill gaps through structured action plans, collaborate on real projects, and track measurable career growth.
              </p>
            </TextReveal>

            <TextReveal delay={0.18}>
              <div className="flex flex-wrap items-center gap-3">
                <Link
                  to={user ? dashboardHref : '/signup'}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#C7FF4A] hover:bg-[#d2ff6e] text-[#09090B] text-sm font-semibold transition-all"
                >
                  <span>{user ? 'Open Dashboard' : 'Get Started'}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/mentorship"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg surface-panel hover:border-[#C7FF4A]/40 text-sm font-medium transition-colors"
                >
                  <Users className="w-4 h-4 text-zinc-400" />
                  <span>Explore Mentors</span>
                </Link>
              </div>
            </TextReveal>

            {/* Live Database Counters (strictly real store records, never inflated) */}
            <div className="pt-6 grid grid-cols-2 sm:grid-cols-4 gap-4 border-t border-white/[0.08]">
              <div>
                <div className="text-2xl font-bold tabular-nums font-display">
                  <AnimatedCounter value={verifiedMentorsCount} />
                </div>
                <div className="text-[11px] text-zinc-400 font-medium">Verified Mentors</div>
              </div>
              <div>
                <div className="text-2xl font-bold tabular-nums font-display">
                  <AnimatedCounter value={completedSessionsCount} />
                </div>
                <div className="text-[11px] text-zinc-400 font-medium">Sessions Completed</div>
              </div>
              <div>
                <div className="text-2xl font-bold tabular-nums font-display">
                  <AnimatedCounter value={activeRolesCount} />
                </div>
                <div className="text-[11px] text-zinc-400 font-medium">Verified Roles</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-[#C7FF4A] tabular-nums font-display">
                  <AnimatedCounter value={projectsCount} />
                </div>
                <div className="text-[11px] text-zinc-400 font-medium">Active Projects</div>
              </div>
            </div>
          </div>

          {/* Interactive 3D Alumni Network Preview (Lazy-Loaded) */}
          <div className="lg:col-span-6">
            <Tilt3DCard className="p-4 sm:p-5 surface-panel rounded-xl">
              <div className="flex items-center justify-between mb-2 px-1">
                <span className="text-[11px] font-mono text-zinc-400 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-[#C7FF4A]" />
                  Atria Growth &amp; Mentorship Network
                </span>
                <Link to="/career?tab=intelligence" className="text-[11px] font-mono text-[#C7FF4A] hover:underline">
                  Growth Intelligence →
                </Link>
              </div>
              <Suspense
                fallback={
                  <div className="h-[340px] sm:h-[400px] surface-inset rounded-xl flex items-center justify-center text-xs font-mono text-zinc-400">
                    Loading interactive network visualization...
                  </div>
                }
              >
                <GlobalAlumniGlobe3D heightClass="h-[340px] sm:h-[400px]" />
              </Suspense>
            </Tilt3DCard>
          </div>
        </div>
      </section>

      {/* Six Integrated Modules Bento */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-10">
        <TextReveal>
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="text-[11px] font-mono uppercase tracking-widest text-[#C7FF4A]">
              Six Integrated Core Modules
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold font-display">
              Purpose-Built for Real Student Outcomes
            </h2>
            <p className="text-sm text-zinc-400">
              Every module shares one normalized PostgreSQL core—connecting career goals directly to verified mentor guidance and measurable milestones.
            </p>
          </div>
        </TextReveal>

        <BentoGrid>
          <BentoCard colSpan="md:col-span-2">
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-2">
                <Sparkles className="w-5 h-5 text-[#C7FF4A]" />
                <h3 className="text-lg font-bold">Flagship: Atria Growth Intelligence</h3>
                <p className="text-xs text-zinc-400 max-w-lg leading-relaxed">
                  End-to-end developmental timeline: Career Goal → Skill-Gap Analysis → Explainable Mentor Recommendation → Session → Mentor Action Plan → Verified Career Outcome.
                </p>
              </div>
              <Link to="/career?tab=intelligence" className="text-xs font-mono text-[#C7FF4A] hover:underline shrink-0">
                Explore Journey →
              </Link>
            </div>
          </BentoCard>

          <BentoCard>
            <Users className="w-5 h-5 text-zinc-300 mb-3" />
            <h3 className="text-base font-bold mb-1">Intelligent Mentorship Hub</h3>
            <p className="text-xs text-zinc-400 leading-relaxed mb-3">
              Transparent compatibility scoring, availability slots, session agendas, notes, and conflict-free booking.
            </p>
            <Link to="/mentorship" className="text-xs font-mono text-[#C7FF4A] hover:underline">
              Find Mentors →
            </Link>
          </BentoCard>

          <BentoCard>
            <Compass className="w-5 h-5 text-zinc-300 mb-3" />
            <h3 className="text-base font-bold mb-1">Career Growth Hub</h3>
            <p className="text-xs text-zinc-400 leading-relaxed mb-3">
              Unified roadmaps, verified jobs &amp; referrals CRM, ATS resume feedback, and mock interview practice.
            </p>
            <Link to="/career" className="text-xs font-mono text-[#C7FF4A] hover:underline">
              Open Career Hub →
            </Link>
          </BentoCard>

          <BentoCard>
            <Layers className="w-5 h-5 text-zinc-300 mb-3" />
            <h3 className="text-base font-bold mb-1">Collaboration &amp; Events</h3>
            <p className="text-xs text-zinc-400 leading-relaxed mb-3">
              Capstone projects, team formation, reverse skill exchange, alumni workshops, and placement drives.
            </p>
            <Link to="/collaboration" className="text-xs font-mono text-[#C7FF4A] hover:underline">
              Join Projects →
            </Link>
          </BentoCard>

          <BentoCard>
            <MessageSquare className="w-5 h-5 text-zinc-300 mb-3" />
            <h3 className="text-base font-bold mb-1">Community &amp; Messaging</h3>
            <p className="text-xs text-zinc-400 leading-relaxed mb-3">
              Structured technical Q&amp;A, alumni success stories, moderated discussions, and real-time direct messaging.
            </p>
            <Link to="/community" className="text-xs font-mono text-[#C7FF4A] hover:underline">
              Open Community →
            </Link>
          </BentoCard>
        </BentoGrid>
      </section>

      {/* Footer */}
      <footer className="mt-auto border-t border-white/[0.08] py-7 px-4">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-mono text-zinc-400">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>© {new Date().getFullYear()} Atria Community 2.0 • Atria Institute of Technology</span>
          </div>
          <div className="flex items-center gap-5">
            <Link to="/login" className="hover:text-white">Sign In</Link>
            <Link to="/signup" className="hover:text-white">Register</Link>
            <Link to="/mentorship" className="hover:text-white">Mentors</Link>
            <Link to="/career" className="hover:text-white">Career Hub</Link>
          </div>
        </div>
      </footer>
    </AuroraBackground>
  );
};
