import React, { useState, useEffect } from 'react';
import {
  Rocket,
  Plus,
  Users,
  Sparkles,
  CheckCircle2,
  X,
} from 'lucide-react';
import { AuroraBackground, Tilt3DCard, MagneticButton } from '../components/ui/MotionPrimitives';
import { demoStore } from '../services/demoStore';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { StartupPitch } from '../types/database';
import { Badge } from '../components/common/Badge';

export const StartupsPage: React.FC = () => {
  const { user, profile } = useAuth();
  const toast = useToast();
  const [, setTick] = useState(0);

  useEffect(() => demoStore.subscribe(() => setTick((t) => t + 1)), []);

  const [stageFilter, setStageFilter] = useState<string>('All');
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [startupName, setStartupName] = useState('');
  const [tagline, setTagline] = useState('');
  const [domain, setDomain] = useState('AI & Cloud SaaS');
  const [stage, setStage] = useState<StartupPitch['stage']>('MVP');
  const [roles, setRoles] = useState('Founding Full-Stack Engineer, ML Lead');
  const [equity, setEquity] = useState('5% – 15% Co-Founder Equity');

  const currentUid = user?.id || '20000000-0000-0000-0000-000000000001';
  const startups = demoStore.getStartups().filter((s) => stageFilter === 'All' || s.stage === stageFilter);

  const handleInterest = (startupId: string) => {
    demoStore.toggleStartupInterest(startupId, currentUid);
    toast.celebrate('Co-Founder interest updated! Founder will be notified.');
  };

  const handleSubmitPitch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!startupName.trim() || !tagline.trim()) return;

    demoStore.addStartup({
      founder_id: currentUid,
      founder_name: profile?.full_name || 'Atria Builder',
      founder_role: profile?.headline || 'Atria Institute of Technology',
      startup_name: startupName.trim(),
      tagline: tagline.trim(),
      stage,
      domain: domain.trim(),
      looking_for_roles: roles
        .split(',')
        .map((r) => r.trim())
        .filter(Boolean),
      equity_or_comp: equity.trim(),
      is_sample: false,
    });

    setIsModalOpen(false);
    setStartupName('');
    setTagline('');
    toast.celebrate('Startup pitch published! +80 XP awarded.');
  };

  return (
    <AuroraBackground className="min-h-screen text-[#F5F5F5] pb-24 overflow-x-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-500/15 border border-violet-500/30 text-xs font-mono text-cyan-300 mb-3">
              <Rocket className="w-3.5 h-3.5" />
              <span>ATRIA VENTURE STUDIO • CO-FOUNDER MATCHING</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-black text-white">
              Alumni Startups &amp; <span className="bg-gradient-to-r from-violet-400 to-cyan-400 bg-clip-text text-transparent">Co-Founder Radar</span>
            </h1>
            <p className="text-sm text-[#A1A1AA] mt-1 max-w-2xl">
              Join early-stage startups founded by Atria alumni and student builders, or pitch your own venture to recruit technical co-founders.
            </p>
          </div>

          <MagneticButton onClick={() => setIsModalOpen(true)}>
            <Plus className="w-4 h-4" />
            <span>Pitch a Startup</span>
          </MagneticButton>
        </div>

        <div className="flex flex-wrap gap-2">
          {['All', 'Idea', 'MVP', 'Pre-Seed', 'Seed', 'Revenue'].map((st) => (
            <button
              key={st}
              onClick={() => setStageFilter(st)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold cursor-pointer transition-all ${
                stageFilter === st
                  ? 'bg-gradient-to-r from-violet-600 to-cyan-500 text-white'
                  : 'bg-[#141414] border border-[#262626] text-[#A1A1AA] hover:text-white'
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {startups.map((st) => {
            const isInterested = st.interested_user_ids.includes(currentUid);
            return (
              <Tilt3DCard key={st.id} glowColor="violet" className="p-6 flex flex-col justify-between space-y-5">
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant="info" size="sm">{st.stage} Stage</Badge>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono text-cyan-300">{st.domain}</span>
                    </div>
                  </div>

                  <h3 className="text-xl font-black text-white">{st.startup_name}</h3>
                  <p className="text-xs text-[#A1A1AA] leading-relaxed">{st.tagline}</p>

                  <div>
                    <span className="text-[10px] font-mono uppercase text-[#71717A] block mb-1.5">
                      Looking for Co-Founders / Founding Roles
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {st.looking_for_roles.map((r) => (
                        <span
                          key={r}
                          className="px-2.5 py-1 rounded-lg bg-[#141414] border border-violet-500/30 text-[11px] font-mono text-violet-200"
                        >
                          {r}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-[#262626] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold text-white">{st.founder_name}</p>
                    <p className="text-[11px] text-[#71717A]">{st.equity_or_comp}</p>
                  </div>

                  <button
                    onClick={() => handleInterest(st.id)}
                    className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                      isInterested
                        ? 'bg-[#C7FF4A]/15 border border-[#C7FF4A] text-[#C7FF4A]'
                        : 'bg-gradient-to-r from-violet-600 to-cyan-500 text-white'
                    }`}
                  >
                    {isInterested ? <CheckCircle2 className="w-4 h-4" /> : <Users className="w-4 h-4" />}
                    <span>
                      {isInterested
                        ? `Interest Sent (${st.interested_user_ids.length})`
                        : `Express Co-Founder Interest (${st.interested_user_ids.length})`}
                    </span>
                  </button>
                </div>
              </Tilt3DCard>
            );
          })}
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="relative w-full max-w-lg rounded-2xl bg-[#0C0C0C] border border-[#262626] p-6 space-y-4">
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute top-4 right-4 p-1.5 rounded-lg bg-[#141414] text-[#A1A1AA] hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-cyan-400" />
              <span>Launch Startup Co-Founder Pitch</span>
            </h2>

            <form onSubmit={handleSubmitPitch} className="space-y-3">
              <input
                type="text"
                required
                value={startupName}
                onChange={(e) => setStartupName(e.target.value)}
                placeholder="Startup Name *"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#141414] border border-[#262626] text-xs text-white focus:outline-none focus:border-cyan-400"
              />
              <textarea
                rows={3}
                required
                value={tagline}
                onChange={(e) => setTagline(e.target.value)}
                placeholder="One-line problem & solution pitch *"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#141414] border border-[#262626] text-xs text-white focus:outline-none focus:border-cyan-400"
              />
              <div className="grid grid-cols-2 gap-3">
                <select
                  value={stage}
                  onChange={(e) => setStage(e.target.value as any)}
                  className="px-3 py-2 rounded-xl bg-[#141414] border border-[#262626] text-xs text-white"
                >
                  <option value="Idea">Idea</option>
                  <option value="MVP">MVP</option>
                  <option value="Pre-Seed">Pre-Seed</option>
                  <option value="Seed">Seed</option>
                  <option value="Revenue">Revenue</option>
                </select>
                <input
                  type="text"
                  value={domain}
                  onChange={(e) => setDomain(e.target.value)}
                  placeholder="Domain (e.g. FinTech)"
                  className="px-3 py-2 rounded-xl bg-[#141414] border border-[#262626] text-xs text-white"
                />
              </div>
              <input
                type="text"
                value={roles}
                onChange={(e) => setRoles(e.target.value)}
                placeholder="Roles needed (comma separated)"
                className="w-full px-3.5 py-2 rounded-xl bg-[#141414] border border-[#262626] text-xs text-white"
              />
              <input
                type="text"
                value={equity}
                onChange={(e) => setEquity(e.target.value)}
                placeholder="Equity / Stipend offer"
                className="w-full px-3.5 py-2 rounded-xl bg-[#141414] border border-[#262626] text-xs text-white"
              />
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-[#141414] text-xs text-[#A1A1AA]"
                >
                  Cancel
                </button>
                <MagneticButton type="submit" className="text-xs py-2 px-4">
                  Publish Pitch
                </MagneticButton>
              </div>
            </form>
          </div>
        </div>
      )}
    </AuroraBackground>
  );
};
