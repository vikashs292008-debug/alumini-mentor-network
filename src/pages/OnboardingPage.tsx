import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Sparkles,
  Target,
  Building2,
  Code2,
  ArrowRight,
  CheckCircle2,
  Rocket,
  Loader2,
} from 'lucide-react';
import { AuroraBackground, MagneticButton, Tilt3DCard } from '../components/ui/MotionPrimitives';
import { useAuth } from '../context/AuthContext';
import { demoStore } from '../services/demoStore';
import { backendApi } from '../services/apiClient';
import { calculateMentorRecommendations } from '../services/recommendationEngine';
import { useToast } from '../context/ToastContext';

const INTEREST_OPTIONS = [
  'Software Engineering',
  'Artificial Intelligence & LLMs',
  'Cloud & DevOps',
  'Full-Stack Web',
  'Cybersecurity',
  'Product & Startups',
];

const SKILL_OPTIONS = [
  'TypeScript',
  'React',
  'Python',
  'Go',
  'System Design',
  'Docker / Kubernetes',
  'PyTorch',
  'SQL / PostgreSQL',
  'DSA & LeetCode',
];

const COMPANY_OPTIONS = ['Google', 'Microsoft', 'Amazon', 'Stripe', 'Anthropic', 'Razorpay', 'Tesla', 'Cisco'];

export const OnboardingPage: React.FC = () => {
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();

  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [targetRole, setTargetRole] = useState('Software Development Engineer (SDE-1)');
  const [interests, setInterests] = useState<string[]>(['Software Engineering', 'Cloud & DevOps']);
  const [skills, setSkills] = useState<string[]>(['TypeScript', 'React', 'DSA & LeetCode']);
  const [dreamCompanies, setDreamCompanies] = useState<string[]>(['Google', 'Microsoft', 'Stripe']);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedMilestones, setGeneratedMilestones] = useState<any[]>([]);

  const state = demoStore.getState();

  const toggleItem = (list: string[], setList: (v: string[]) => void, item: string) => {
    setList(list.includes(item) ? list.filter((x) => x !== item) : [...list, item]);
  };

  const verifiedMentors = state.mentorProfiles
    .filter((m) => m.verification_status === 'approved')
    .map((mp) => ({
      profile: state.profiles.find((p) => p.id === mp.profile_id)!,
      mentorProfile: mp,
    }))
    .filter((p) => Boolean(p.profile));

  const recommendedMentors = calculateMentorRecommendations(
    {
      ...(profile || state.profiles[0]),
      bio: `${interests.join(' ')} ${skills.join(' ')} ${dreamCompanies.join(' ')}`,
      headline: `${targetRole} | ${skills.join(', ')}`,
    } as any,
    verifiedMentors
  ).slice(0, 3);

  const handleGeneratePersonalizedPlan = async () => {
    setIsGenerating(true);
    try {
      const roadmap = await backendApi.generateCareerRoadmap(targetRole, skills, dreamCompanies);
      setGeneratedMilestones(roadmap.milestones || []);

      if (user) {
        demoStore.saveOnboarding({
          user_id: user.id,
          interests,
          skills,
          dream_companies: dreamCompanies,
          target_role: targetRole,
          completed_at: new Date().toISOString(),
        });
      }
      setStep(4);
      toast.celebrate('AI Mentor Shortlist & Career Roadmap generated!');
    } catch (err: any) {
      toast.error(err.message || 'Could not generate roadmap');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <AuroraBackground className="min-h-screen text-[#F5F5F5] py-12 px-4 overflow-x-hidden">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Progress Header */}
        <div className="text-center space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-500/15 border border-violet-500/30 text-xs font-mono text-cyan-300">
            <Sparkles className="w-3.5 h-3.5" />
            <span>PERSONALIZED AI ONBOARDING • STEP {step} OF 4</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-white">
            Tailor Your <span className="bg-gradient-to-r from-violet-400 to-cyan-400 bg-clip-text text-transparent">Atria Career Engine</span>
          </h1>
          <div className="max-w-md mx-auto h-1.5 bg-[#141414] rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-violet-500 to-cyan-400 transition-all duration-300"
              style={{ width: `${(step / 4) * 100}%` }}
            />
          </div>
        </div>

        {/* Step 1: Interests & Target Role */}
        {step === 1 && (
          <Tilt3DCard className="p-6 sm:p-8 space-y-6">
            <div>
              <label className="block text-xs font-mono text-cyan-400 mb-2 uppercase">
                Target Role
              </label>
              <input
                type="text"
                value={targetRole}
                onChange={(e) => setTargetRole(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-[#141414] border border-[#262626] text-sm text-white focus:outline-none focus:border-cyan-400"
              />
            </div>

            <div>
              <label className="block text-xs font-mono text-cyan-400 mb-3 uppercase">
                Select Career Tracks &amp; Interests
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {INTEREST_OPTIONS.map((item) => {
                  const active = interests.includes(item);
                  return (
                    <button
                      key={item}
                      type="button"
                      onClick={() => toggleItem(interests, setInterests, item)}
                      className={`p-3.5 rounded-xl border text-left text-xs font-semibold flex items-center justify-between transition-all cursor-pointer ${
                        active
                          ? 'bg-violet-600/20 border-violet-400 text-white'
                          : 'bg-[#141414] border-[#262626] text-[#A1A1AA] hover:text-white'
                      }`}
                    >
                      <span>{item}</span>
                      {active && <CheckCircle2 className="w-4 h-4 text-cyan-400" />}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex justify-end">
              <MagneticButton onClick={() => setStep(2)}>
                <span>Continue to Skills</span>
                <ArrowRight className="w-4 h-4" />
              </MagneticButton>
            </div>
          </Tilt3DCard>
        )}

        {/* Step 2: Current Skills */}
        {step === 2 && (
          <Tilt3DCard glowColor="cyan" className="p-6 sm:p-8 space-y-6">
            <div>
              <h2 className="text-lg font-bold text-white flex items-center gap-2 mb-1">
                <Code2 className="w-5 h-5 text-cyan-400" />
                <span>Your Current Technical Skills</span>
              </h2>
              <p className="text-xs text-[#A1A1AA]">
                Our AI matchmaking engine uses these skills to pair you with compatible Atria alumni mentors.
              </p>
            </div>

            <div className="flex flex-wrap gap-2.5">
              {SKILL_OPTIONS.map((sk) => {
                const active = skills.includes(sk);
                return (
                  <button
                    key={sk}
                    type="button"
                    onClick={() => toggleItem(skills, setSkills, sk)}
                    className={`px-4 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                      active
                        ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200'
                        : 'bg-[#141414] border-[#262626] text-[#A1A1AA] hover:text-white'
                    }`}
                  >
                    {active ? '✓ ' : '+ '}
                    {sk}
                  </button>
                );
              })}
            </div>

            <div className="flex justify-between">
              <MagneticButton variant="ghost" onClick={() => setStep(1)}>
                ← Back
              </MagneticButton>
              <MagneticButton onClick={() => setStep(3)}>
                <span>Dream Companies</span>
                <ArrowRight className="w-4 h-4" />
              </MagneticButton>
            </div>
          </Tilt3DCard>
        )}

        {/* Step 3: Dream Companies */}
        {step === 3 && (
          <Tilt3DCard className="p-6 sm:p-8 space-y-6">
            <div>
              <h2 className="text-lg font-bold text-white flex items-center gap-2 mb-1">
                <Building2 className="w-5 h-5 text-violet-400" />
                <span>Dream Companies &amp; Targets</span>
              </h2>
              <p className="text-xs text-[#A1A1AA]">
                Select organizations you want referrals and mock interview prep for.
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {COMPANY_OPTIONS.map((comp) => {
                const active = dreamCompanies.includes(comp);
                return (
                  <button
                    key={comp}
                    type="button"
                    onClick={() => toggleItem(dreamCompanies, setDreamCompanies, comp)}
                    className={`p-3 rounded-xl border text-xs font-bold text-center transition-all cursor-pointer ${
                      active
                        ? 'bg-gradient-to-r from-violet-600/30 to-cyan-500/30 border-cyan-400 text-white'
                        : 'bg-[#141414] border-[#262626] text-[#A1A1AA] hover:text-white'
                    }`}
                  >
                    {comp}
                  </button>
                );
              })}
            </div>

            <div className="flex justify-between pt-2">
              <MagneticButton variant="ghost" onClick={() => setStep(2)}>
                ← Back
              </MagneticButton>
              <MagneticButton onClick={handleGeneratePersonalizedPlan} disabled={isGenerating}>
                {isGenerating ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Generating AI Plan...</span>
                  </>
                ) : (
                  <>
                    <Rocket className="w-4 h-4" />
                    <span>Generate Mentor Shortlist &amp; Roadmap</span>
                  </>
                )}
              </MagneticButton>
            </div>
          </Tilt3DCard>
        )}

        {/* Step 4: Generated Mentor Shortlist & Career GPS Roadmap */}
        {step === 4 && (
          <div className="space-y-6">
            <Tilt3DCard glowColor="lime" className="p-6 sm:p-8 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <span className="text-[10px] font-mono text-[#C7FF4A] uppercase">AI MATCHMAKING COMPLETE</span>
                  <h2 className="text-xl font-bold text-white">Your Top Atria Mentor Shortlist</h2>
                </div>
                <Link to="/mentors" className="text-xs font-mono text-cyan-400 hover:underline">
                  Explore Full Directory →
                </Link>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {recommendedMentors.map((rec) => (
                  <div
                    key={rec.profile.id}
                    className="p-4 rounded-xl bg-[#141414] border border-[#262626] space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <span className="px-2 py-0.5 rounded-full bg-violet-500/20 text-cyan-300 font-mono text-[10px] font-bold">
                        {rec.matchScore}% Match
                      </span>
                      <span className="text-[10px] text-[#71717A] font-mono">
                        {rec.mentorProfile.current_company}
                      </span>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <img
                        src={rec.profile.avatar_path}
                        alt={rec.profile.full_name}
                        className="w-10 h-10 rounded-xl object-cover"
                      />
                      <div>
                        <p className="text-xs font-bold text-white">{rec.profile.full_name}</p>
                        <p className="text-[10px] text-[#A1A1AA]">{rec.mentorProfile.designation}</p>
                      </div>
                    </div>
                    <p className="text-[11px] text-[#A1A1AA] italic">{rec.matchReasons[0]}</p>
                    <Link
                      to={`/mentors/${rec.profile.id}`}
                      className="block text-center py-1.5 rounded-lg bg-[#0C0C0C] border border-[#262626] hover:border-cyan-400 text-xs font-semibold text-white"
                    >
                      Book 1:1 Session
                    </Link>
                  </div>
                ))}
              </div>
            </Tilt3DCard>

            <Tilt3DCard glowColor="cyan" className="p-6 sm:p-8 space-y-5">
              <div>
                <span className="text-[10px] font-mono text-cyan-400 uppercase">AI CAREER GPS</span>
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                  <Target className="w-5 h-5 text-cyan-400" />
                  <span>Custom Roadmap for {targetRole}</span>
                </h2>
              </div>

              <div className="space-y-3">
                {generatedMilestones.map((ms, idx) => (
                  <div
                    key={ms.id || idx}
                    className="p-4 rounded-xl bg-[#141414] border border-[#262626] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-violet-500/20 text-violet-300">
                          Phase {idx + 1} • {ms.duration_weeks} weeks
                        </span>
                      </div>
                      <h4 className="text-sm font-bold text-white">{ms.title}</h4>
                      <p className="text-xs text-[#A1A1AA] mt-0.5">{ms.description}</p>
                    </div>
                    <span className="text-[11px] font-mono text-cyan-400 shrink-0">
                      {(ms.required_skills || []).slice(0, 3).join(' • ')}
                    </span>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap justify-end gap-3 pt-2">
                <MagneticButton variant="ghost" onClick={() => navigate('/roadmap')}>
                  Open Career GPS
                </MagneticButton>
                <MagneticButton onClick={() => navigate(user ? '/student/dashboard' : '/signup')}>
                  <span>{user ? 'Go to My Dashboard' : 'Save & Create Account'}</span>
                  <ArrowRight className="w-4 h-4" />
                </MagneticButton>
              </div>
            </Tilt3DCard>
          </div>
        )}
      </div>
    </AuroraBackground>
  );
};
