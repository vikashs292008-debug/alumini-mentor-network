import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Sparkles,
  CheckCircle2,
  Circle,
  ArrowRight,
  Target,
  Users,
  Briefcase,
  Award,
  TrendingUp,
  Plus,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
} from 'recharts';
import { useAuth } from '../../context/AuthContext';
import { demoStore } from '../../services/demoStore';
import {
  computeGrowthIntelligence,
  computeInstitutionalImpact,
  ROLE_BENCHMARKS,
} from '../../services/growthIntelligence';
import { useToast } from '../../context/ToastContext';

interface AtriaGrowthIntelligenceProps {
  compact?: boolean;
}

export const AtriaGrowthIntelligence: React.FC<AtriaGrowthIntelligenceProps> = ({ compact = false }) => {
  const { profile, role, authMode } = useAuth();
  const toast = useToast();
  const state = demoStore.getState();

  const [selectedTargetRole, setSelectedTargetRole] = useState<string>(
    profile?.target_role || ''
  );
  const [newSkillInput, setNewSkillInput] = useState('');

  const studentReport = useMemo(() => {
    if (!profile || role !== 'student') return null;
    return computeGrowthIntelligence(profile, state, selectedTargetRole);
  }, [profile, role, selectedTargetRole, state]);

  const adminReport = useMemo(() => {
    if (role !== 'admin') return null;
    return computeInstitutionalImpact(state);
  }, [role, state]);

  // Admin Institutional View (Anonymized Aggregate Metrics)
  if (role === 'admin' && adminReport) {
    const funnelData = [
      { label: 'Active Students', value: adminReport.totalStudents },
      { label: 'Mentor Matches', value: adminReport.successfulMatches },
      { label: 'Sessions Done', value: adminReport.completedSessions },
      { label: 'Action Items Done', value: adminReport.actionItemsCompleted },
      { label: 'Verified Offers', value: adminReport.verifiedOffers },
    ];

    return (
      <section className="surface-panel rounded-xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-wider text-[#C7FF4A] font-semibold">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Atria Growth Intelligence • Institutional Outcomes</span>
            </div>
            <h2 className="text-lg font-bold tracking-tight mt-0.5 font-display">
              Anonymized Career Trajectory &amp; Mentorship Impact
            </h2>
            <p className="text-xs text-zinc-400">
              Aggregated strictly from verified database records ({authMode === 'supabase' ? 'Production PostgreSQL' : 'Local Sandbox Mode'}).
            </p>
          </div>
          <span className="px-2.5 py-1 rounded-md text-[10px] font-mono surface-inset shrink-0">
            Zero PII Exposed
          </span>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="surface-inset rounded-xl p-4">
            <span className="text-[11px] font-mono text-zinc-400 uppercase">Match Acceptance</span>
            <p className="text-2xl font-bold tabular-nums mt-1">{adminReport.matchAcceptanceRate}%</p>
            <span className="text-[11px] text-zinc-400">{adminReport.successfulMatches} accepted matches</span>
          </div>
          <div className="surface-inset rounded-xl p-4">
            <span className="text-[11px] font-mono text-zinc-400 uppercase">Sessions Held</span>
            <p className="text-2xl font-bold tabular-nums mt-1 text-[#C7FF4A]">{adminReport.completedSessions}</p>
            <span className="text-[11px] text-zinc-400">{adminReport.scheduledSessions} upcoming</span>
          </div>
          <div className="surface-inset rounded-xl p-4">
            <span className="text-[11px] font-mono text-zinc-400 uppercase">Action Completion</span>
            <p className="text-2xl font-bold tabular-nums mt-1">
              {adminReport.actionItemsCompleted}/{adminReport.totalActionItems}
            </p>
            <span className="text-[11px] text-zinc-400">Mentor-assigned milestones</span>
          </div>
          <div className="surface-inset rounded-xl p-4">
            <span className="text-[11px] font-mono text-zinc-400 uppercase">Student Feedback</span>
            <p className="text-2xl font-bold tabular-nums mt-1 text-amber-400">
              {adminReport.averageRating > 0 ? `${adminReport.averageRating} / 5` : 'No ratings'}
            </p>
            <span className="text-[11px] text-zinc-400">{adminReport.applicationsTracked} tracked applications</span>
          </div>
        </div>

        {!compact && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-7 surface-inset rounded-xl p-4">
              <h3 className="text-xs font-mono uppercase tracking-wider text-zinc-400 mb-3">
                Student Outcome Funnel
              </h3>
              <div className="h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={funnelData}>
                    <XAxis dataKey="label" tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} />
                    <YAxis allowDecimals={false} tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#111114',
                        border: '1px solid rgba(255,255,255,0.1)',
                        borderRadius: '8px',
                        fontSize: '12px',
                      }}
                    />
                    <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                      {funnelData.map((_, idx) => (
                        <Cell key={idx} fill={idx === 1 || idx === 4 ? '#c7ff4a' : '#6366f1'} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="lg:col-span-5 surface-inset rounded-xl p-4 space-y-3">
              <h3 className="text-xs font-mono uppercase tracking-wider text-zinc-400">
                Department Participation
              </h3>
              {adminReport.departmentParticipation.length === 0 ? (
                <p className="text-xs text-zinc-400 py-8 text-center">No registered users yet.</p>
              ) : (
                <div className="space-y-2.5 max-h-52 overflow-y-auto pr-1">
                  {adminReport.departmentParticipation.map((d) => (
                    <div key={d.department} className="flex items-center justify-between text-xs p-2.5 rounded-lg surface-panel">
                      <span className="font-medium truncate pr-2">{d.department}</span>
                      <span className="font-mono text-[11px] text-zinc-400 shrink-0 tabular-nums">
                        {d.students} students • {d.mentors} mentors
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </section>
    );
  }

  if (!studentReport || !profile) {
    return null;
  }

  const handleAddSkill = (e: React.FormEvent) => {
    e.preventDefault();
    const skill = newSkillInput.trim();
    if (!skill) return;
    const current = profile.skills || [];
    if (current.some((s) => s.toLowerCase() === skill.toLowerCase())) {
      setNewSkillInput('');
      return;
    }
    demoStore.updateProfile(profile.id, {
      skills: [...current, skill],
      target_role: selectedTargetRole || studentReport.targetRole,
    });
    setNewSkillInput('');
    toast.success(`Added "${skill}" to your verified skill profile.`);
  };

  const handleSaveTargetRole = (nextRole: string) => {
    setSelectedTargetRole(nextRole);
    demoStore.updateProfile(profile.id, { target_role: nextRole });
    toast.info(`Growth Intelligence recalibrated for ${nextRole}`);
  };

  return (
    <section className="surface-panel rounded-xl p-5 sm:p-6 space-y-6">
      {/* Header + Readiness Gauge */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-wider text-[#C7FF4A] font-semibold">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Flagship • Atria Growth Intelligence</span>
          </div>
          <h2 className="text-xl font-bold tracking-tight font-display">
            Your Connected Career Journey
          </h2>
          <p className="text-xs text-zinc-400">
            Live readiness telemetry combining your skills, mentor sessions, completed action plans, and application outcomes.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div>
            <label htmlFor="target-role-select" className="block text-[10px] font-mono uppercase text-zinc-400 mb-1">
              Target Role
            </label>
            <select
              id="target-role-select"
              value={selectedTargetRole || studentReport.targetRole}
              onChange={(e) => handleSaveTargetRole(e.target.value)}
              className="px-3 py-1.5 rounded-lg surface-inset text-xs font-medium focus:outline-none"
            >
              {ROLE_BENCHMARKS.map((b) => (
                <option key={b.role} value={b.role}>
                  {b.role}
                </option>
              ))}
            </select>
          </div>

          <div className="px-4 py-2 rounded-xl surface-inset flex items-center gap-3">
            <div>
              <span className="text-[10px] font-mono uppercase text-zinc-400 block">Readiness Index</span>
              <span className="text-xl font-bold tabular-nums text-[#C7FF4A] font-display">
                {studentReport.readinessScore}/100
              </span>
            </div>
            <TrendingUp className="w-5 h-5 text-[#C7FF4A]" />
          </div>
        </div>
      </div>

      {/* Connected 7-Stage Pipeline Stepper */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
        {studentReport.stages.map((st) => (
          <Link
            key={st.step}
            to={st.ctaPath}
            className={`p-3 rounded-xl border transition-all flex flex-col justify-between gap-2 ${
              st.status === 'completed'
                ? 'bg-emerald-500/10 border-emerald-500/30'
                : st.status === 'in_progress'
                ? 'bg-[#C7FF4A]/10 border-[#C7FF4A]/40'
                : 'surface-inset hover:border-[#C7FF4A]/30'
            }`}
          >
            <div className="flex items-center justify-between gap-1">
              <span className="text-[10px] font-mono font-semibold text-zinc-400">STEP {st.step}</span>
              {st.status === 'completed' ? (
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              ) : st.status === 'in_progress' ? (
                <span className="w-2.5 h-2.5 rounded-full bg-[#C7FF4A]" />
              ) : (
                <Circle className="w-3.5 h-3.5 text-zinc-500" />
              )}
            </div>
            <div>
              <div className="text-xs font-semibold leading-snug">{st.title}</div>
              <div className="text-[10px] text-zinc-400 line-clamp-2 mt-0.5">{st.summary}</div>
            </div>
          </Link>
        ))}
      </div>

      {/* Next Best Action Banner */}
      <div className="p-4 rounded-xl surface-inset flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-l-4 border-l-[#C7FF4A]">
        <div className="space-y-0.5">
          <span className="text-[10px] font-mono uppercase tracking-wider text-[#C7FF4A] font-semibold">
            Recommended Next Action
          </span>
          <h3 className="text-sm font-bold">{studentReport.nextBestAction.title}</h3>
          <p className="text-xs text-zinc-400">{studentReport.nextBestAction.description}</p>
        </div>
        <Link
          to={studentReport.nextBestAction.ctaPath}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#C7FF4A] text-[#09090B] text-xs font-semibold shrink-0 hover:bg-[#d2ff6e] transition-colors"
        >
          <span>{studentReport.nextBestAction.ctaLabel}</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {!compact && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Skill Gap Matrix */}
          <div className="lg:col-span-6 surface-inset rounded-xl p-4 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Target className="w-4 h-4 text-[#C7FF4A]" />
                <h3 className="text-sm font-semibold">Skill-Gap Analysis ({studentReport.targetRole})</h3>
              </div>
              <span className="text-[11px] font-mono text-zinc-400">
                {studentReport.scoreComponents.skillCoverage}/25 pts
              </span>
            </div>

            <form onSubmit={handleAddSkill} className="flex gap-2">
              <input
                type="text"
                value={newSkillInput}
                onChange={(e) => setNewSkillInput(e.target.value)}
                placeholder="Add skill you acquired (e.g. Docker, SQL, React)..."
                className="flex-1 px-3 py-1.5 text-xs rounded-lg surface-panel focus:outline-none"
              />
              <button
                type="submit"
                className="px-3 py-1.5 rounded-lg bg-[#C7FF4A] text-[#09090B] text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add</span>
              </button>
            </form>

            <div className="space-y-3">
              <div>
                <span className="text-[10px] font-mono uppercase text-emerald-400 block mb-1.5">
                  Verified / Acquired ({studentReport.acquiredSkills.length})
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {studentReport.acquiredSkills.length === 0 ? (
                    <span className="text-xs text-zinc-400">No skills added yet. Add your core skills above.</span>
                  ) : (
                    studentReport.acquiredSkills.map((sk) => (
                      <span
                        key={sk}
                        className="px-2 py-0.5 rounded-md bg-emerald-500/15 border border-emerald-500/30 text-[11px] font-mono text-emerald-400"
                      >
                        {sk}
                      </span>
                    ))
                  )}
                </div>
              </div>

              <div>
                <span className="text-[10px] font-mono uppercase text-amber-400 block mb-1.5">
                  Priority Gaps to Close ({studentReport.missingSkills.length})
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {studentReport.missingSkills.length === 0 ? (
                    <span className="text-xs text-emerald-400">All benchmark skills for this role are covered.</span>
                  ) : (
                    studentReport.missingSkills.map((gap) => (
                      <span
                        key={gap}
                        className="px-2 py-0.5 rounded-md bg-amber-500/10 border border-amber-500/25 text-[11px] font-mono text-amber-300"
                      >
                        + {gap}
                      </span>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Explainable Top Mentor Match + Growth Timeline */}
          <div className="lg:col-span-6 space-y-4">
            <div className="surface-inset rounded-xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4 text-[#C7FF4A]" />
                  <h3 className="text-sm font-semibold">Explainable Mentor Match</h3>
                </div>
                {studentReport.topMentorRecommendation && (
                  <span className="px-2 py-0.5 rounded bg-[#C7FF4A]/15 text-[#C7FF4A] text-[11px] font-mono font-semibold">
                    {studentReport.topMentorRecommendation.matchScore}% Fit
                  </span>
                )}
              </div>

              {studentReport.topMentorRecommendation ? (
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-bold">{studentReport.topMentorRecommendation.profile.full_name}</p>
                      <p className="text-xs text-zinc-400">
                        {studentReport.topMentorRecommendation.mentorProfile.designation} @{' '}
                        {studentReport.topMentorRecommendation.mentorProfile.current_company}
                      </p>
                    </div>
                    <Link
                      to={`/mentors/${studentReport.topMentorRecommendation.profile.id}`}
                      className="px-3 py-1.5 rounded-lg bg-[#C7FF4A] text-[#09090B] text-xs font-semibold shrink-0"
                    >
                      Book 1:1
                    </Link>
                  </div>
                  <ul className="space-y-1 text-[11px] text-zinc-400">
                    {studentReport.topMentorRecommendation.matchReasons.slice(0, 3).map((r) => (
                      <li key={r} className="flex items-start gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                        <span>{r}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : (
                <p className="text-xs text-zinc-400">
                  No verified alumni mentors registered yet. Ask an administrator to verify mentors in the directory.
                </p>
              )}
            </div>

            <div className="surface-inset rounded-xl p-4 space-y-2.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Award className="w-4 h-4 text-[#C7FF4A]" />
                  <h3 className="text-sm font-semibold">Interactive Growth Timeline</h3>
                </div>
                <span className="text-[10px] font-mono text-zinc-400">
                  {studentReport.timeline.length} events
                </span>
              </div>

              {studentReport.timeline.length === 0 ? (
                <p className="text-xs text-zinc-400 py-3">
                  Your milestones, mentorship sessions, projects, and job applications will appear chronologically here.
                </p>
              ) : (
                <div className="space-y-2 max-h-44 overflow-y-auto pr-1">
                  {studentReport.timeline.map((ev) => (
                    <div key={ev.id} className="flex items-start gap-2.5 p-2 rounded-lg surface-panel text-xs">
                      <Briefcase className="w-3.5 h-3.5 text-[#C7FF4A] shrink-0 mt-0.5" />
                      <div className="min-w-0 flex-1">
                        <div className="font-medium truncate">{ev.title}</div>
                        <div className="text-[10px] text-zinc-400 font-mono">
                          {ev.detail} • {new Date(ev.date).toLocaleDateString()}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
