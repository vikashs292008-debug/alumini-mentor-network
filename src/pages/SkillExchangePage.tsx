import React, { useState, useEffect } from 'react';
import {
  ArrowLeftRight,
  Plus,
  CheckCircle2,
  Sparkles,
  X,
} from 'lucide-react';
import { AuroraBackground, Tilt3DCard, MagneticButton } from '../components/ui/MotionPrimitives';
import { demoStore } from '../services/demoStore';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Badge } from '../components/common/Badge';

export const SkillExchangePage: React.FC = () => {
  const { user, profile, role } = useAuth();
  const toast = useToast();
  const [, setTick] = useState(0);

  useEffect(() => demoStore.subscribe(() => setTick((t) => t + 1)), []);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [offering, setOffering] = useState('');
  const [seeking, setSeeking] = useState('');
  const [description, setDescription] = useState('');

  const offers = demoStore.getSkillExchanges();
  const currentUid = user?.id || '20000000-0000-0000-0000-000000000001';

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!offering.trim() || !seeking.trim()) return;
    demoStore.addSkillExchange({
      creator_id: currentUid,
      creator_name: profile?.full_name || 'Atria Member',
      creator_role: role,
      offering_skill: offering.trim(),
      seeking_skill: seeking.trim(),
      description: description.trim() || 'Open for a 45-min bidirectional skill swap.',
      is_sample: false,
    });
    setIsModalOpen(false);
    setOffering('');
    setSeeking('');
    setDescription('');
    toast.celebrate('Skill exchange offer published! +40 XP');
  };

  const handleAccept = (offerId: string) => {
    demoStore.acceptSkillExchange(offerId, currentUid, profile?.full_name || 'Atria Peer');
    toast.celebrate('Reverse mentorship swap matched! Check Consultation Room to meet (+60 XP).');
  };

  return (
    <AuroraBackground className="min-h-screen text-[#F5F5F5] pb-24 overflow-x-hidden">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-500/15 border border-violet-500/30 text-xs font-mono text-cyan-300 mb-3">
              <ArrowLeftRight className="w-3.5 h-3.5" />
              <span>REVERSE MENTORSHIP &amp; SKILL EXCHANGE</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-black text-white">
              Bidirectional <span className="bg-gradient-to-r from-violet-400 to-cyan-400 bg-clip-text text-transparent">Skill Swap</span>
            </h1>
            <p className="text-sm text-[#A1A1AA] mt-1 max-w-2xl">
              Students teach alumni modern AI tooling, Cursor workflows, or Next.js in exchange for System Design reviews &amp; leadership coaching.
            </p>
          </div>

          <MagneticButton onClick={() => setIsModalOpen(true)}>
            <Plus className="w-4 h-4" />
            <span>Post Skill Swap</span>
          </MagneticButton>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {offers.map((offer) => (
            <Tilt3DCard key={offer.id} glowColor="cyan" className="p-6 flex flex-col justify-between space-y-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Badge variant={offer.creator_role === 'mentor' ? 'info' : 'purple'} size="sm">
                    {offer.creator_role === 'mentor' ? 'Alumni Mentor' : 'Atria Student'}
                  </Badge>
                  {offer.status === 'matched' && (
                    <Badge variant="success" size="sm">Matched w/ {offer.matched_with_name}</Badge>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <div className="p-3 rounded-xl bg-[#141414] border border-cyan-500/30">
                    <span className="text-[10px] font-mono text-cyan-400 uppercase block">Offering to Teach</span>
                    <p className="text-xs font-bold text-white mt-0.5">{offer.offering_skill}</p>
                  </div>
                  <div className="p-3 rounded-xl bg-[#141414] border border-violet-500/30">
                    <span className="text-[10px] font-mono text-violet-400 uppercase block">Seeking to Learn</span>
                    <p className="text-xs font-bold text-white mt-0.5">{offer.seeking_skill}</p>
                  </div>
                </div>

                <p className="text-xs text-[#A1A1AA] leading-relaxed">{offer.description}</p>
              </div>

              <div className="pt-4 border-t border-[#262626] flex items-center justify-between">
                <span className="text-xs font-bold text-white">{offer.creator_name}</span>
                {offer.status === 'open' ? (
                  <button
                    onClick={() => handleAccept(offer.id)}
                    className="px-4 py-2 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 text-white text-xs font-bold cursor-pointer"
                  >
                    Accept Skill Swap
                  </button>
                ) : (
                  <span className="text-xs font-mono text-[#C7FF4A] flex items-center gap-1">
                    <CheckCircle2 className="w-4 h-4" /> Swap Confirmed
                  </span>
                )}
              </div>
            </Tilt3DCard>
          ))}
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="relative w-full max-w-md rounded-2xl bg-[#0C0C0C] border border-[#262626] p-6 space-y-4">
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute top-4 right-4 p-1.5 rounded-lg bg-[#141414] text-[#A1A1AA] hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-cyan-400" />
              <span>Create Reverse Mentorship Swap</span>
            </h2>
            <form onSubmit={handleCreate} className="space-y-3">
              <input
                type="text"
                required
                value={offering}
                onChange={(e) => setOffering(e.target.value)}
                placeholder="Skill you can teach (e.g. LangChain Agents, Figma) *"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#141414] border border-[#262626] text-xs text-white"
              />
              <input
                type="text"
                required
                value={seeking}
                onChange={(e) => setSeeking(e.target.value)}
                placeholder="Skill you want to learn (e.g. System Design, Go) *"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#141414] border border-[#262626] text-xs text-white"
              />
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Preferred format or session goal..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#141414] border border-[#262626] text-xs text-white"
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
                  Publish Swap
                </MagneticButton>
              </div>
            </form>
          </div>
        </div>
      )}
    </AuroraBackground>
  );
};
