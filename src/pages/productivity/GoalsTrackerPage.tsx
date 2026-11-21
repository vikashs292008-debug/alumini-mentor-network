import React, { useState, useEffect } from 'react';
import {
  Target,
  Plus,
  CheckCircle2,
  Circle,
  Calendar,
  Share2,
  Trash2,
  TrendingUp,
  Award,
  Sparkles,
  Flame,
  ArrowRight,
  Filter,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { demoStore } from '../../services/demoStore';
import { CareerGoal } from '../../types/database';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { useToast } from '../../context/ToastContext';

type TimeframeFilter = 'all' | 'daily' | 'weekly' | 'monthly' | 'yearly' | 'long_term';

export const GoalsTrackerPage: React.FC = () => {
  const { user } = useAuth();
  const toast = useToast();
  const currentUid = user?.id || '20000000-0000-0000-0000-000000000001';

  const [goals, setGoals] = useState<CareerGoal[]>([]);
  const [filterTimeframe, setFilterTimeframe] = useState<TimeframeFilter>('all');
  const [showCreateModal, setShowCreateModal] = useState(false);

  // Form State
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [timeframe, setTimeframe] = useState<'daily' | 'weekly' | 'monthly' | 'yearly' | 'long_term'>('monthly');
  const [targetDate, setTargetDate] = useState('');
  const [milestonesInput, setMilestonesInput] = useState<string[]>(['']);
  const [sharedWithMentor, setSharedWithMentor] = useState(true);

  const loadGoals = () => {
    const list = demoStore.getGoals(currentUid);
    setGoals(list);
  };

  useEffect(() => {
    loadGoals();
  }, [currentUid]);

  const filteredGoals = goals.filter((g) => {
    if (filterTimeframe === 'all') return true;
    return g.timeframe === filterTimeframe;
  });

  const completedCount = goals.filter((g) => g.status === 'completed').length;
  const inProgressCount = goals.filter((g) => g.status === 'active').length;
  const averageProgress =
    goals.length > 0 ? Math.round(goals.reduce((acc, g) => acc + g.progress, 0) / goals.length) : 0;

  const handleToggleMilestone = (goalId: string, milestoneId: string) => {
    const updated = demoStore.toggleGoalMilestone(goalId, milestoneId);
    if (updated) {
      loadGoals();
      toast.success('Milestone updated! +XP added');
    }
  };

  const handleAddMilestoneInput = () => {
    setMilestonesInput([...milestonesInput, '']);
  };

  const handleMilestoneTextChange = (index: number, val: string) => {
    const updated = [...milestonesInput];
    updated[index] = val;
    setMilestonesInput(updated);
  };

  const handleCreateGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      toast.error('Please enter a goal title');
      return;
    }

    const validMilestones = milestonesInput
      .filter((m) => m.trim().length > 0)
      .map((m, idx) => ({
        id: `ms-${Date.now()}-${idx}`,
        title: m.trim(),
        completed: false,
      }));

    demoStore.addGoal({
      user_id: currentUid,
      title: title.trim(),
      description: description.trim() || undefined,
      timeframe,
      target_date: targetDate || undefined,
      progress: 0,
      milestones: validMilestones,
      shared_with_mentor: sharedWithMentor,
      status: 'active',
    });

    toast.success('Goal created successfully! 🎯');
    setShowCreateModal(false);
    setTitle('');
    setDescription('');
    setMilestonesInput(['']);
    loadGoals();
  };

  const handleDeleteGoal = (goalId: string) => {
    const remaining = demoStore.getGoals(currentUid).filter((g) => g.id !== goalId);
    (demoStore as any).state.goals = (demoStore as any).state.goals.filter((g: any) => g.id !== goalId);
    (demoStore as any).persist();
    loadGoals();
    toast.success('Goal removed');
  };

  return (
    <div className="min-h-screen bg-[#050505] text-[#F5F5F5] py-8 selection:bg-[#C7FF4A] selection:text-[#050505]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top Banner */}
        <div className="bg-[#0C0C0C] rounded-2xl p-6 sm:p-8 text-white border border-[#262626] shadow-2xl mb-8 relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[#C7FF4A]/30 to-transparent" />
          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="px-2.5 py-0.5 rounded-full text-xs font-mono font-bold bg-[#141414] text-[#C7FF4A] border border-[#262626]">
                  TECH VORTEX Productivity Hub
                </span>
                <span className="text-xs text-[#A1A1AA] font-mono">Atria Institute of Technology</span>
              </div>
              <h1 className="text-3xl font-extrabold tracking-tight text-white">Career Goal &amp; Milestone Tracker</h1>
              <p className="mt-1 text-[#A1A1AA] text-sm max-w-xl">
                Break down ambition into achievable milestones. Track short-term placement targets, certifications, and long-term tech leadership dreams.
              </p>
            </div>
            <button
              onClick={() => setShowCreateModal(true)}
              className="flex items-center gap-2 px-5 py-3 rounded-xl bg-[#C7FF4A] text-[#050505] hover:bg-[#b5f530] font-bold text-xs font-mono shadow-md transition-all transform hover:scale-[1.02] active:scale-[0.98] w-fit"
            >
              <Plus className="w-4 h-4" />
              Set New Goal
            </button>
          </div>

          {/* Stats Row */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-8 pt-6 border-t border-[#262626] font-mono">
            <div>
              <div className="text-xs text-[#A1A1AA]">Active Goals</div>
              <div className="text-2xl font-bold text-white">{inProgressCount}</div>
            </div>
            <div>
              <div className="text-xs text-[#A1A1AA]">Mastered &amp; Done</div>
              <div className="text-2xl font-bold text-[#C7FF4A]">{completedCount}</div>
            </div>
            <div>
              <div className="text-xs text-[#A1A1AA]">Avg Completion</div>
              <div className="text-2xl font-bold text-white">{averageProgress}%</div>
            </div>
            <div>
              <div className="text-xs text-[#A1A1AA]">Shared with Mentors</div>
              <div className="text-2xl font-bold text-white">
                {goals.filter((g) => g.shared_with_mentor).length}
              </div>
            </div>
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="flex items-center justify-between flex-wrap gap-4 mb-6">
          <div className="flex items-center gap-2 p-1 bg-[#0C0C0C] border border-[#262626] rounded-xl overflow-x-auto max-w-full font-mono">
            {[
              { id: 'all', label: 'All Goals' },
              { id: 'daily', label: 'Daily' },
              { id: 'weekly', label: 'Weekly' },
              { id: 'monthly', label: 'Monthly' },
              { id: 'yearly', label: 'Yearly' },
              { id: 'long_term', label: 'Long-term' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setFilterTimeframe(tab.id as TimeframeFilter)}
                className={`px-4 py-2 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${
                  filterTimeframe === tab.id
                    ? 'bg-[#C7FF4A] text-[#050505] shadow-xs'
                    : 'text-[#A1A1AA] hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="text-xs text-[#A1A1AA] font-mono flex items-center gap-1.5">
            <Share2 className="w-4 h-4 text-[#C7FF4A]" />
            <span>Mentors review shared milestones automatically</span>
          </div>
        </div>

        {/* Goal Cards Grid */}
        {filteredGoals.length === 0 ? (
          <div className="text-center py-16 bg-[#0C0C0C] rounded-2xl border border-dashed border-[#262626] p-8">
            <Target className="w-12 h-12 text-[#71717A] mx-auto mb-3" />
            <h3 className="text-lg font-semibold text-white">No goals found</h3>
            <p className="text-sm text-[#A1A1AA] max-w-md mx-auto mt-1 mb-4">
              Setting clear career goals increases placement and interview success rates by over 40%.
            </p>
            <button
              onClick={() => setShowCreateModal(true)}
              className="px-4 py-2 rounded-xl bg-[#C7FF4A] hover:bg-[#b5f530] text-[#050505] font-bold text-xs font-mono"
            >
              <Plus className="w-4 h-4 inline mr-1" />
              Create Your First Goal
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredGoals.map((goal) => {
              const isFinished = goal.status === 'completed' || goal.progress === 100;
              return (
                <div
                  key={goal.id}
                  className={`bg-[#0C0C0C] border rounded-2xl p-6 transition-all shadow-xl hover:border-[#C7FF4A]/50 flex flex-col justify-between ${
                    isFinished
                      ? 'border-emerald-500/40 bg-emerald-950/10'
                      : 'border-[#262626]'
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-3 mb-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="capitalize px-2.5 py-0.5 rounded-full text-xs font-mono font-semibold bg-[#141414] text-[#C7FF4A] border border-[#262626]">
                          {goal.timeframe.replace('_', ' ')}
                        </span>
                        {goal.shared_with_mentor && (
                          <span className="flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-mono font-semibold bg-[#141414] text-emerald-400 border border-[#262626]">
                            <Share2 className="w-3 h-3" /> Mentor Shared
                          </span>
                        )}
                        {isFinished && (
                          <span className="flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-mono font-semibold bg-emerald-500 text-[#050505]">
                            <CheckCircle2 className="w-3 h-3" /> Completed
                          </span>
                        )}
                      </div>
                      <button
                        onClick={() => handleDeleteGoal(goal.id)}
                        className="text-[#71717A] hover:text-rose-400 p-1 rounded-lg transition-colors"
                        title="Delete goal"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <h3 className="text-lg font-bold text-white">{goal.title}</h3>
                    {goal.description && (
                      <p className="text-sm text-[#A1A1AA] mt-1 line-clamp-2">
                        {goal.description}
                      </p>
                    )}

                    {/* Progress Bar */}
                    <div className="mt-4 font-mono">
                      <div className="flex justify-between items-center text-xs font-semibold text-[#A1A1AA] mb-1.5">
                        <span>Progress</span>
                        <span className={isFinished ? 'text-emerald-400' : 'text-[#C7FF4A]'}>
                          {goal.progress}%
                        </span>
                      </div>
                      <div className="w-full bg-[#262626] h-2.5 rounded-full overflow-hidden">
                        <div
                          className={`h-full transition-all duration-500 ${
                            isFinished ? 'bg-emerald-400' : 'bg-[#C7FF4A]'
                          }`}
                          style={{ width: `${goal.progress}%` }}
                        />
                      </div>
                    </div>

                    {/* Milestones Checklist */}
                    {goal.milestones && goal.milestones.length > 0 && (
                      <div className="mt-5 space-y-2">
                        <div className="text-xs font-mono font-bold uppercase tracking-wider text-[#A1A1AA]">
                          Milestones ({goal.milestones.filter((m) => m.completed).length}/{goal.milestones.length})
                        </div>
                        <div className="space-y-1.5">
                          {goal.milestones.map((ms) => (
                            <button
                              key={ms.id}
                              onClick={() => handleToggleMilestone(goal.id, ms.id)}
                              className={`w-full flex items-center gap-2.5 p-2 rounded-lg text-left text-xs transition-colors ${
                                ms.completed
                                  ? 'bg-[#141414] text-[#71717A] line-through'
                                  : 'hover:bg-[#141414] text-[#F5F5F5]'
                              }`}
                            >
                              {ms.completed ? (
                                <CheckCircle2 className="w-4 h-4 text-[#C7FF4A] flex-shrink-0" />
                              ) : (
                                <Circle className="w-4 h-4 text-[#71717A] flex-shrink-0" />
                              )}
                              <span className="flex-1">{ms.title}</span>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Footer details */}
                  <div className="mt-6 pt-4 border-t border-[#262626] flex items-center justify-between text-xs text-[#A1A1AA] font-mono">
                    <div className="flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-[#C7FF4A]" />
                      <span>Target: {goal.target_date || 'Ongoing'}</span>
                    </div>
                    <div className="flex items-center gap-1 text-[#C7FF4A] font-medium">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>+100 XP</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Modal: Create New Goal */}
        {showCreateModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
            <div className="bg-[#0C0C0C] border border-[#262626] rounded-2xl w-full max-w-lg shadow-2xl p-6 max-h-[90vh] overflow-y-auto font-mono text-[#F5F5F5]">
              <div className="flex items-center justify-between mb-4 pb-3 border-b border-[#262626]">
                <h2 className="text-xl font-bold text-white tracking-tight">Set a New Career Goal</h2>
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="text-[#A1A1AA] hover:text-white text-xs"
                >
                  ✕ Close
                </button>
              </div>

              <form onSubmit={handleCreateGoal} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-[#A1A1AA] mb-1">
                    Goal Title *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Master System Design & Microservices"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#262626] bg-[#141414] text-white text-sm focus:border-[#C7FF4A] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#A1A1AA] mb-1">
                    Description / Motivation
                  </label>
                  <textarea
                    rows={2}
                    placeholder="Explain why this goal matters for your placement or career at Atria..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-[#262626] bg-[#141414] text-white text-sm focus:border-[#C7FF4A] focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#A1A1AA] mb-1">
                      Timeframe
                    </label>
                    <select
                      value={timeframe}
                      onChange={(e) => setTimeframe(e.target.value as any)}
                      className="w-full px-3 py-2 rounded-xl border border-[#262626] bg-[#141414] text-white text-sm focus:border-[#C7FF4A] focus:outline-none"
                    >
                      <option value="daily">Daily</option>
                      <option value="weekly">Weekly</option>
                      <option value="monthly">Monthly</option>
                      <option value="yearly">Yearly</option>
                      <option value="long_term">Long-term (Career)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#A1A1AA] mb-1">
                      Target Date
                    </label>
                    <input
                      type="date"
                      value={targetDate}
                      onChange={(e) => setTargetDate(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-[#262626] bg-[#141414] text-white text-sm focus:border-[#C7FF4A] focus:outline-none"
                    />
                  </div>
                </div>

                {/* Milestones list inputs */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-xs font-semibold text-[#A1A1AA]">
                      Milestones (Action Steps)
                    </label>
                    <button
                      type="button"
                      onClick={handleAddMilestoneInput}
                      className="text-xs text-[#C7FF4A] hover:underline font-medium"
                    >
                      + Add Step
                    </button>
                  </div>
                  <div className="space-y-2">
                    {milestonesInput.map((val, idx) => (
                      <input
                        key={idx}
                        type="text"
                        placeholder={`Milestone ${idx + 1}`}
                        value={val}
                        onChange={(e) => handleMilestoneTextChange(idx, e.target.value)}
                        className="w-full px-3 py-2 rounded-lg border border-[#262626] bg-[#141414] text-white text-xs focus:border-[#C7FF4A] focus:outline-none"
                      />
                    ))}
                  </div>
                </div>

                {/* Share with Mentor toggle */}
                <div className="flex items-center justify-between p-3 rounded-xl bg-[#141414] border border-[#262626]">
                  <div>
                    <div className="text-xs font-bold text-[#C7FF4A]">
                      Share Goal with Atria Alumni Mentors
                    </div>
                    <div className="text-[11px] text-[#A1A1AA]">
                      Allows your mentor to track progress and leave roadmap suggestions
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={sharedWithMentor}
                    onChange={(e) => setSharedWithMentor(e.target.checked)}
                    className="w-4 h-4 text-[#C7FF4A] rounded accent-[#C7FF4A]"
                  />
                </div>

                <div className="flex items-center justify-end gap-3 pt-3">
                  <button
                    type="button"
                    onClick={() => setShowCreateModal(false)}
                    className="px-4 py-2 rounded-xl border border-[#262626] text-[#A1A1AA] hover:text-white text-xs font-bold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl bg-[#C7FF4A] text-[#050505] font-bold text-xs hover:bg-[#b5f530] transition-all"
                  >
                    Save Goal
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
