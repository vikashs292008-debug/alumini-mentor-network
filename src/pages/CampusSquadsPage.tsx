import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  Plus,
  Clock,
  Sparkles,
  CheckCircle2,
  Timer,
  Code2,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { demoStore } from '../services/demoStore';
import { CampusSquad } from '../types/database';
import { Button } from '../components/common/Button';
import { Modal } from '../components/common/Modal';

const FOCUS_AREAS: CampusSquad['focus_area'][] = [
  'DSA & CP',
  'AI & ML',
  'Full Stack',
  'System Design',
  'Startup & Hackathon',
];

export const CampusSquadsPage: React.FC = () => {
  const { user, profile } = useAuth();
  const toast = useToast();
  const [, setTick] = useState(0);
  const [filterArea, setFilterArea] = useState<string>('All');
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [name, setName] = useState('');
  const [focusArea, setFocusArea] = useState<CampusSquad['focus_area']>('DSA & CP');
  const [schedule, setSchedule] = useState('');
  const [description, setDescription] = useState('');

  useEffect(() => demoStore.subscribe(() => setTick((t) => t + 1)), []);

  const squads = demoStore.getCampusSquads();
  const filtered =
    filterArea === 'All' ? squads : squads.filter((s) => s.focus_area === filterArea);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !name.trim()) return;
    demoStore.createCampusSquad({
      name: name.trim(),
      focus_area: focusArea,
      schedule: schedule.trim() || 'Flexible Daily Standup',
      description: description.trim() || 'Collaborative Atria peer study squad.',
      creator_id: user.id,
      creator_name: profile?.full_name || user.email.split('@')[0],
    });
    toast.celebrate(`Created Campus Squad "${name.trim()}" (+40 XP)!`);
    setIsModalOpen(false);
    setName('');
    setSchedule('');
    setDescription('');
  };

  return (
    <div className="min-h-screen bg-[#050505] text-[#F5F5F5] py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Header */}
        <div className="bg-[#0C0C0C] rounded-2xl border border-[#262626] p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[#22D3EE]/70 to-transparent" />
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#22D3EE]/10 border border-[#22D3EE]/30 text-[10px] font-mono font-bold text-[#22D3EE]">
              <Users className="w-3.5 h-3.5" />
              <span>PEER LEARNING &amp; HACKATHON SQUADS</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Campus Study Squads
            </h1>
            <p className="text-xs text-[#A1A1AA]">
              Form peer coding groups, hackathon teams, and system design study circles across Atria departments.
            </p>
          </div>
          <Button
            size="sm"
            variant="primary"
            leftIcon={<Plus className="w-4 h-4" />}
            onClick={() => setIsModalOpen(true)}
          >
            Create Squad
          </Button>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-2">
          {['All', ...FOCUS_AREAS].map((area) => (
            <button
              key={area}
              onClick={() => setFilterArea(area)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                filterArea === area
                  ? 'bg-[#C7FF4A] text-[#050505]'
                  : 'bg-[#0C0C0C] border border-[#262626] text-[#A1A1AA] hover:text-white'
              }`}
            >
              {area}
            </button>
          ))}
        </div>

        {/* Squad List */}
        {filtered.length === 0 ? (
          <div className="bg-[#0C0C0C] rounded-2xl border border-[#262626] p-12 text-center space-y-3">
            <Code2 className="w-10 h-10 text-[#22D3EE] mx-auto" />
            <h3 className="text-base font-bold text-white">0 Active Squads Yet</h3>
            <p className="text-xs text-[#A1A1AA] max-w-md mx-auto">
              Start the first study or hackathon squad for your batch. Peers and alumni mentors can join directly.
            </p>
            <Button size="sm" variant="primary" onClick={() => setIsModalOpen(true)}>
              Launch First Squad
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((sq) => {
              const isMember = user ? sq.member_ids.includes(user.id) : false;
              return (
                <div
                  key={sq.id}
                  className="bg-[#0C0C0C] rounded-2xl border border-[#262626] hover:border-[#8B5CF6]/50 p-5 flex flex-col justify-between gap-4 transition-all"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="px-2 py-0.5 rounded-md bg-[#8B5CF6]/15 border border-[#8B5CF6]/30 text-[10px] font-mono font-bold text-[#C4B5FD]">
                        {sq.focus_area}
                      </span>
                      <span className="text-[11px] font-mono text-[#A1A1AA]">
                        {sq.member_ids.length} members
                      </span>
                    </div>
                    <h3 className="text-base font-bold text-white">{sq.name}</h3>
                    <p className="text-xs text-[#A1A1AA] leading-relaxed">{sq.description}</p>
                    <div className="flex items-center gap-1.5 text-[11px] font-mono text-[#22D3EE]">
                      <Clock className="w-3.5 h-3.5" />
                      <span>{sq.schedule}</span>
                    </div>
                    <p className="text-[10px] text-[#71717A] font-mono">Led by {sq.creator_name}</p>
                  </div>

                  <div className="pt-3 border-t border-[#1C1C1C] flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => user && demoStore.toggleJoinSquad(sq.id, user.id)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
                        isMember
                          ? 'bg-emerald-500/15 border border-emerald-500/30 text-emerald-300'
                          : 'bg-[#C7FF4A] hover:bg-[#b8f53a] text-[#050505]'
                      }`}
                    >
                      {isMember ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Joined</span>
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-3.5 h-3.5" />
                          <span>Join Squad</span>
                        </>
                      )}
                    </button>
                    <Link
                      to="/focus"
                      className="px-2.5 py-1.5 rounded-xl bg-[#141414] border border-[#262626] text-[11px] font-mono text-[#A1A1AA] hover:text-white flex items-center gap-1"
                    >
                      <Timer className="w-3.5 h-3.5 text-[#C7FF4A]" />
                      <span>Focus</span>
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <Modal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          title="Create a Campus Study Squad"
          description="Bring Atria peers & mentors together for focused goals"
        >
          <form onSubmit={handleCreate} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#D4D4D8] mb-1">Squad Name *</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Blind-75 Evening Grind"
                className="w-full px-3 py-2 text-sm bg-[#050505] border border-[#262626] rounded-lg text-white focus:outline-none focus:border-[#C7FF4A]"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#D4D4D8] mb-1">Focus Area</label>
                <select
                  value={focusArea}
                  onChange={(e) => setFocusArea(e.target.value as CampusSquad['focus_area'])}
                  className="w-full px-3 py-2 text-xs bg-[#050505] border border-[#262626] rounded-lg text-white"
                >
                  {FOCUS_AREAS.map((a) => (
                    <option key={a} value={a}>
                      {a}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#D4D4D8] mb-1">Schedule</label>
                <input
                  type="text"
                  value={schedule}
                  onChange={(e) => setSchedule(e.target.value)}
                  placeholder="e.g., Mon-Fri 7 PM IST"
                  className="w-full px-3 py-2 text-xs bg-[#050505] border border-[#262626] rounded-lg text-white"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#D4D4D8] mb-1">Goals &amp; Description</label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="What will members build or solve together?"
                className="w-full px-3 py-2 text-xs bg-[#050505] border border-[#262626] rounded-lg text-white"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" size="sm" onClick={() => setIsModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" size="sm">
                Create Squad
              </Button>
            </div>
          </form>
        </Modal>
      </div>
    </div>
  );
};
