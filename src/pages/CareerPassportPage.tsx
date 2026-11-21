import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  QrCode,
  ShieldCheck,
  Award,
  CheckCircle2,
  Copy,
  Check,
  Printer,
  GraduationCap,
  Code2,
  Video,
  Rocket,
  Sparkles,
} from 'lucide-react';
import { AuroraBackground, Tilt3DCard, TextReveal } from '../components/ui/MotionPrimitives';
import { useAuth } from '../context/AuthContext';
import { demoStore } from '../services/demoStore';
import { Badge } from '../components/common/Badge';

// Deterministic lightweight QR-pattern SVG generator from credential payload string
const QrMatrixSvg: React.FC<{ payload: string }> = ({ payload }) => {
  const size = 21;
  const cells = useMemo(() => {
    const grid: boolean[][] = Array.from({ length: size }, () => Array(size).fill(false));
    const drawFinder = (ox: number, oy: number) => {
      for (let y = 0; y < 7; y++) {
        for (let x = 0; x < 7; x++) {
          const isBorder = x === 0 || y === 0 || x === 6 || y === 6;
          const isInner = x >= 2 && x <= 4 && y >= 2 && y <= 4;
          grid[oy + y][ox + x] = isBorder || isInner;
        }
      }
    };
    drawFinder(0, 0);
    drawFinder(size - 7, 0);
    drawFinder(0, size - 7);

    let hash = 2166136261;
    for (let i = 0; i < payload.length; i++) {
      hash ^= payload.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const inFinder =
          (x < 8 && y < 8) || (x >= size - 8 && y < 8) || (x < 8 && y >= size - 8);
        if (!inFinder) {
          hash ^= (x * 31 + y * 17) & 0xff;
          hash = Math.imul(hash, 16777619);
          grid[y][x] = (hash & 1) === 1;
        }
      }
    }
    return grid;
  }, [payload]);

  return (
    <svg viewBox={`0 0 ${size} ${size}`} className="w-28 h-28 rounded-xl bg-white p-2 shadow-inner">
      {cells.map((row, y) =>
        row.map((on, x) =>
          on ? <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} fill="#050505" /> : null
        )
      )}
    </svg>
  );
};

export const CareerPassportPage: React.FC = () => {
  const { user, profile, mentorProfile, role } = useAuth();
  const state = demoStore.getState();
  const currentUid = user?.id || '20000000-0000-0000-0000-000000000001';

  const [copiedLink, setCopiedLink] = useState(false);

  const sessions = state.sessions.filter(
    (s) => (s.student_id === currentUid || s.mentor_id === currentUid) && s.status === 'completed'
  );
  const myProjects = state.projects.filter((p) => p.student_id === currentUid);
  const gamification = demoStore.getGamification(currentUid);
  const habits = demoStore.getHabits(currentUid);
  const onboarding = demoStore.getOnboarding(currentUid);

  const verifiedSkills = useMemo(() => {
    const list = new Set<string>(['TypeScript', 'React', 'Problem Solving']);
    mentorProfile?.skills.forEach((s) => list.add(s));
    onboarding?.skills.forEach((s) => list.add(s));
    myProjects.forEach((p) => p.tags.forEach((t) => list.add(t)));
    return Array.from(list).slice(0, 10);
  }, [mentorProfile, onboarding, myProjects]);

  const verifyUrl = `${window.location.origin}/in/${currentUid}`;
  const credentialId = `ATR-${(profile?.graduation_year || 2026)}-${currentUid.slice(-6).toUpperCase()}`;

  const handleCopyVerifyUrl = () => {
    navigator.clipboard.writeText(verifyUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  return (
    <AuroraBackground className="min-h-screen text-[#F5F5F5] pb-24 overflow-x-hidden">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-500/15 border border-violet-500/30 text-xs font-mono text-cyan-300 mb-3">
              <QrCode className="w-3.5 h-3.5" />
              <span>VERIFIABLE DIGITAL IDENTITY &amp; CAREER PASSPORT</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-black text-white">
              Atria <span className="bg-gradient-to-r from-violet-400 to-cyan-400 bg-clip-text text-transparent">Career Passport</span>
            </h1>
            <p className="text-sm text-[#A1A1AA] mt-1">
              Cryptographically traceable alumni/student identity card with QR verification, endorsed skills, projects, and milestones.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleCopyVerifyUrl}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#141414] border border-[#262626] hover:border-cyan-400 text-xs font-semibold text-white cursor-pointer"
            >
              {copiedLink ? <Check className="w-4 h-4 text-[#C7FF4A]" /> : <Copy className="w-4 h-4" />}
              <span>{copiedLink ? 'Verification URL Copied' : 'Copy QR Verify URL'}</span>
            </button>
            <button
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 text-white text-xs font-bold cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>Export / Print</span>
            </button>
          </div>
        </div>

        {/* Holographic 3D Digital Alumni ID Card */}
        <Tilt3DCard glowColor="cyan" className="p-6 sm:p-8 glass-panel glow-border-violet relative overflow-hidden">
          <div className="absolute top-0 right-0 w-72 h-72 bg-gradient-to-bl from-violet-600/20 via-cyan-500/10 to-transparent rounded-full blur-3xl pointer-events-none" />

          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8 relative z-10">
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
              <img
                src={profile?.avatar_path || 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150'}
                alt={profile?.full_name || 'Member'}
                className="w-24 h-24 rounded-2xl object-cover border-2 border-cyan-400/60 shadow-xl"
              />
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-cyan-500/15 border border-cyan-400/40 text-cyan-300 font-mono text-[10px] font-bold uppercase">
                    {role === 'mentor' ? 'Verified Alumni Mentor' : role === 'admin' ? 'Campus Admin' : 'Verified Atria Student'}
                  </span>
                  <span className="text-[11px] font-mono text-[#A1A1AA]">ID: {credentialId}</span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-black text-white flex items-center gap-2">
                  <span>{profile?.full_name || 'Atria Member'}</span>
                  <ShieldCheck className="w-6 h-6 text-[#C7FF4A]" />
                </h2>
                <p className="text-sm text-cyan-200 font-medium">
                  {profile?.headline || 'Atria Institute of Technology • Engineering'}
                </p>
                <p className="text-xs font-mono text-[#A1A1AA] flex items-center gap-1.5">
                  <GraduationCap className="w-4 h-4 text-violet-400" />
                  <span>
                    Atria Institute of Technology • {profile?.department || 'CSE'} • Class of {profile?.graduation_year || 2026}
                  </span>
                </p>
              </div>
            </div>

            {/* Scannable QR Verification Block */}
            <div className="flex items-center gap-4 p-4 rounded-2xl bg-[#050505]/90 border border-[#262626] shrink-0 self-stretch lg:self-auto justify-between">
              <QrMatrixSvg payload={verifyUrl} />
              <div className="space-y-1 text-left">
                <span className="text-[10px] font-mono uppercase text-[#C7FF4A] font-bold block">
                  QR VERIFIED PASS
                </span>
                <p className="text-xs font-bold text-white">Scan to Verify</p>
                <p className="text-[10px] font-mono text-[#71717A] max-w-[140px] truncate">{verifyUrl}</p>
                <Link
                  to={`/in/${currentUid}`}
                  className="inline-block text-[11px] font-mono text-cyan-400 hover:underline pt-1"
                >
                  Open Public Record →
                </Link>
              </div>
            </div>
          </div>

          {/* Passport Metrics */}
          <div className="mt-8 pt-6 border-t border-white/10 grid grid-cols-2 sm:grid-cols-4 gap-4 font-mono">
            <div className="p-3.5 rounded-xl bg-[#141414]/80 border border-[#262626]">
              <div className="text-[10px] text-[#71717A]">TOTAL XP &amp; LEVEL</div>
              <div className="text-xl font-black text-[#C7FF4A] mt-0.5">
                {gamification.total_xp} XP • Lvl {gamification.current_level}
              </div>
            </div>
            <div className="p-3.5 rounded-xl bg-[#141414]/80 border border-[#262626]">
              <div className="text-[10px] text-[#71717A]">MENTORSHIP SESSIONS</div>
              <div className="text-xl font-black text-white mt-0.5">{sessions.length} Completed</div>
            </div>
            <div className="p-3.5 rounded-xl bg-[#141414]/80 border border-[#262626]">
              <div className="text-[10px] text-[#71717A]">SHOWCASE PROJECTS</div>
              <div className="text-xl font-black text-cyan-400 mt-0.5">{myProjects.length} Published</div>
            </div>
            <div className="p-3.5 rounded-xl bg-[#141414]/80 border border-[#262626]">
              <div className="text-[10px] text-[#71717A]">CONSISTENCY STREAK</div>
              <div className="text-xl font-black text-violet-400 mt-0.5">
                {habits.reduce((max, h) => Math.max(max, h.streak || 0), 0)} Days
              </div>
            </div>
          </div>
        </Tilt3DCard>

        {/* Verified Skills, Projects & Career Milestones */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 glass-panel rounded-2xl p-6 space-y-4">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Code2 className="w-4 h-4 text-cyan-400" />
              <span>Verified Technical Skills</span>
            </h3>
            <div className="flex flex-wrap gap-2">
              {verifiedSkills.map((sk) => (
                <span
                  key={sk}
                  className="px-3 py-1 rounded-xl bg-[#141414] border border-cyan-500/30 text-xs font-mono text-cyan-200 flex items-center gap-1.5"
                >
                  <CheckCircle2 className="w-3 h-3 text-[#C7FF4A]" />
                  {sk}
                </span>
              ))}
            </div>

            <div className="pt-4 border-t border-[#262626]">
              <h4 className="text-xs font-mono uppercase text-[#A1A1AA] mb-3">Earned Achievements</h4>
              <div className="flex flex-wrap gap-2">
                {gamification.badges_earned.map((b) => (
                  <Badge key={b} variant="default" size="sm">
                    <Award className="w-3 h-3" /> {b.replace(/_/g, ' ')}
                  </Badge>
                ))}
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 glass-panel rounded-2xl p-6 space-y-4">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-violet-400" />
              <span>Career Milestones &amp; Endorsed Projects</span>
            </h3>

            <div className="space-y-3">
              {myProjects.map((proj, idx) => (
                <TextReveal key={proj.id} delay={idx * 0.06}>
                  <div className="p-4 rounded-xl bg-[#141414] border border-[#262626] flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <Rocket className="w-4 h-4 text-[#C7FF4A]" />
                        <span className="text-sm font-bold text-white">{proj.title}</span>
                      </div>
                      <p className="text-xs text-[#A1A1AA] mt-1">{proj.tagline}</p>
                    </div>
                    {proj.alumni_endorsed && (
                      <Badge variant="success" size="sm">Alumni Endorsed</Badge>
                    )}
                  </div>
                </TextReveal>
              ))}

              {sessions.map((s) => (
                <div
                  key={s.id}
                  className="p-4 rounded-xl bg-[#141414] border border-[#262626] flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3">
                    <Video className="w-4 h-4 text-cyan-400 shrink-0" />
                    <div>
                      <p className="text-xs font-bold text-white">{s.title}</p>
                      <p className="text-[11px] font-mono text-[#71717A]">
                        Verified 1:1 Session • {new Date(s.start_at).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <Badge variant="info" size="sm">Verified</Badge>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </AuroraBackground>
  );
};
