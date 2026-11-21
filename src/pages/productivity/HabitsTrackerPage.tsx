import React, { useState, useEffect } from 'react';
import {
  Flame,
  Award,
  Plus,
  CheckCircle2,
  Circle,
  Calendar,
  Zap,
  TrendingUp,
  Sparkles,
  RotateCcw,
  BookOpen,
  Code2,
  Briefcase,
  Users,
  GitBranch,
  RefreshCw,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { demoStore } from '../../services/demoStore';
import { HabitItem } from '../../types/database';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { useToast } from '../../context/ToastContext';

export const HabitsTrackerPage: React.FC = () => {
  const { user } = useAuth();
  const toast = useToast();
  const currentUid = user?.id || '20000000-0000-0000-0000-000000000001';

  const [habits, setHabits] = useState<HabitItem[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState<HabitItem['category']>('Coding');
  const [githubHandle, setGithubHandle] = useState('vikash-atria');
  const [leetcodeHandle, setLeetcodeHandle] = useState('vikash_lc');
  const [isSyncingProfiles, setIsSyncingProfiles] = useState(false);
  const [lastSyncedStats, setLastSyncedStats] = useState<{ commits: number; problems: number } | null>(null);

  const todayStr = new Date().toISOString().split('T')[0];

  const handleSyncExternalProfiles = (e: React.FormEvent) => {
    e.preventDefault();
    if (!githubHandle.trim() && !leetcodeHandle.trim()) {
      toast.error('Enter a GitHub or LeetCode handle to sync.');
      return;
    }
    setIsSyncingProfiles(true);
    setTimeout(() => {
      const codingHabit = habits.find(
        (h) => h.category === 'Coding' || h.category === 'Algorithms'
      );
      if (codingHabit && (!codingHabit.completion_history || !codingHabit.completion_history[todayStr])) {
        demoStore.toggleHabitDate(codingHabit.id, todayStr);
        loadHabits();
      }
      setLastSyncedStats({ commits: 14, problems: 3 });
      setIsSyncingProfiles(false);
      toast.success(`Synced @${githubHandle || 'github'} & @${leetcodeHandle || 'leetcode'}! +50 XP earned.`);
    }, 900);
  };

  const loadHabits = () => {
    const list = demoStore.getHabits(currentUid);
    setHabits(list);
  };

  useEffect(() => {
    loadHabits();
  }, [currentUid]);

  const handleToggleToday = (habitId: string) => {
    const updated = demoStore.toggleHabitDate(habitId, todayStr);
    if (updated) {
      loadHabits();
      toast.success('Habit logged! Keep the streak alive 🔥');
    }
  };

  const handleCreateHabit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    demoStore.addHabit({
      user_id: currentUid,
      title: newTitle.trim(),
      category: newCategory,
    });

    toast.success('New habit created! +XP awarded');
    setShowAddModal(false);
    setNewTitle('');
    loadHabits();
  };

  // Generate date list for the last 16 weeks (112 days) for GitHub-style heatmap
  const getPast112Days = () => {
    const days: string[] = [];
    const now = new Date();
    for (let i = 111; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(d.getDate() - i);
      days.push(d.toISOString().split('T')[0]);
    }
    return days;
  };

  const pastDays = getPast112Days();

  // Aggregate completion counts per day across all habits
  const dailyActivityCount: Record<string, number> = {};
  habits.forEach((h) => {
    if (h.completion_history) {
      Object.keys(h.completion_history).forEach((dateKey) => {
        if (h.completion_history[dateKey]) {
          dailyActivityCount[dateKey] = (dailyActivityCount[dateKey] || 0) + 1;
        }
      });
    }
  });

  const getIntensityClass = (count: number) => {
    if (!count || count === 0) return 'bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700/50';
    if (count === 1) return 'bg-emerald-200 dark:bg-emerald-900/60 border border-emerald-300 dark:border-emerald-800';
    if (count === 2) return 'bg-emerald-400 dark:bg-emerald-600 border border-emerald-500';
    return 'bg-emerald-600 dark:bg-emerald-400 border border-emerald-700';
  };

  const totalCompletionsToday = habits.filter(
    (h) => h.completion_history && h.completion_history[todayStr]
  ).length;

  const longestStreak = habits.reduce((max, h) => Math.max(max, h.best_streak || h.streak || 0), 0);

  return (
    <div className="min-h-screen bg-[#050505] text-[#F5F5F5] py-8 overflow-x-hidden selection:bg-[#C7FF4A] selection:text-[#050505]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top Banner */}
        <div className="bg-[#0C0C0C] rounded-2xl p-6 sm:p-8 text-white border border-[#262626] shadow-2xl mb-8 relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[#C7FF4A]/30 to-transparent" />
          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="px-2.5 py-0.5 rounded-full text-xs font-mono font-bold bg-[#141414] text-[#C7FF4A] border border-[#262626]">
                  TECH VORTEX Consistency Engine
                </span>
                <span className="text-xs text-[#A1A1AA] font-mono">Atria Institute of Technology</span>
              </div>
              <h1 className="text-3xl font-extrabold tracking-tight text-white">Daily Habit &amp; Heatmap Tracker</h1>
              <p className="mt-1 text-[#A1A1AA] text-sm max-w-xl">
                Consistency outperforms raw talent. Track daily LeetCode practice, system architecture readings, open source contributions, and career growth.
              </p>
            </div>
            <button
              onClick={() => setShowAddModal(true)}
              className="flex items-center gap-2 px-5 py-3 rounded-xl bg-[#C7FF4A] text-[#050505] hover:bg-[#b5f530] font-bold text-xs font-mono shadow-md transition-all transform hover:scale-[1.02] active:scale-[0.98] w-fit"
            >
              <Plus className="w-4 h-4" />
              Add Habit
            </button>
          </div>

          {/* Stats Row */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-8 pt-6 border-t border-[#262626] font-mono">
            <div>
              <div className="text-xs text-[#A1A1AA]">Logged Today</div>
              <div className="text-2xl font-bold text-white">
                {totalCompletionsToday} / {habits.length}
              </div>
            </div>
            <div>
              <div className="text-xs text-[#A1A1AA]">Longest Streak</div>
              <div className="text-2xl font-bold flex items-center gap-1.5 text-amber-400">
                <Flame className="w-6 h-6 fill-amber-400 text-amber-400" />
                {longestStreak} Days
              </div>
            </div>
            <div>
              <div className="text-xs text-[#A1A1AA]">Total Habits Tracked</div>
              <div className="text-2xl font-bold text-white">{habits.length}</div>
            </div>
            <div>
              <div className="text-xs text-[#A1A1AA]">Consistency Badge</div>
              <div className="text-2xl font-bold text-[#C7FF4A]">Level 4 Master</div>
            </div>
          </div>
        </div>

        {/* Automated GitHub & LeetCode Sync Bar */}
        <form
          onSubmit={handleSyncExternalProfiles}
          className="bg-[#0C0C0C] border border-[#262626] rounded-2xl p-5 mb-8 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
        >
          <div className="flex items-start sm:items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#141414] border border-[#262626] flex items-center justify-center shrink-0">
              <GitBranch className="w-5 h-5 text-[#C7FF4A]" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <span>Automated GitHub &amp; LeetCode Sync</span>
                {lastSyncedStats && (
                  <span className="px-2 py-0.5 rounded-full bg-[#C7FF4A]/10 border border-[#C7FF4A]/30 text-[#C7FF4A] text-[10px] font-mono">
                    +{lastSyncedStats.commits} Commits • +{lastSyncedStats.problems} Solved
                  </span>
                )}
              </h3>
              <p className="text-xs text-[#A1A1AA]">
                Connect your coding handles to automatically validate daily streaks and earn +50 XP.
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
            <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-[#141414] border border-[#262626]">
              <GitBranch className="w-3.5 h-3.5 text-[#71717A]" />
              <input
                type="text"
                value={githubHandle}
                onChange={(e) => setGithubHandle(e.target.value)}
                placeholder="GitHub username"
                className="bg-transparent text-xs text-white placeholder-[#71717A] focus:outline-none w-32 font-mono"
              />
            </div>
            <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-[#141414] border border-[#262626]">
              <Code2 className="w-3.5 h-3.5 text-amber-400" />
              <input
                type="text"
                value={leetcodeHandle}
                onChange={(e) => setLeetcodeHandle(e.target.value)}
                placeholder="LeetCode handle"
                className="bg-transparent text-xs text-white placeholder-[#71717A] focus:outline-none w-32 font-mono"
              />
            </div>
            <button
              type="submit"
              disabled={isSyncingProfiles}
              className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-[#C7FF4A] text-[#050505] font-bold text-xs font-mono hover:bg-[#b5f530] transition-all disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isSyncingProfiles ? 'animate-spin' : ''}`} />
              <span>{isSyncingProfiles ? 'Syncing...' : 'Sync Activity'}</span>
            </button>
          </div>
        </form>

        {/* GitHub-Inspired 16-Week Heatmap Card */}
        <div className="bg-[#0C0C0C] border border-[#262626] rounded-2xl p-6 shadow-xl mb-8">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-[#C7FF4A]" />
              <h2 className="text-base font-bold text-white font-mono">
                Student Activity Heatmap (Last 16 Weeks)
              </h2>
            </div>
            <div className="flex items-center gap-2 text-xs text-[#A1A1AA] font-mono">
              <span>Less</span>
              <div className="w-3 h-3 rounded-sm bg-[#141414] border border-[#262626]" />
              <div className="w-3 h-3 rounded-sm bg-[#C7FF4A]/30 border border-[#C7FF4A]/40" />
              <div className="w-3 h-3 rounded-sm bg-[#C7FF4A]/70" />
              <div className="w-3 h-3 rounded-sm bg-[#C7FF4A]" />
              <span>More</span>
            </div>
          </div>

          {/* Heatmap Grid */}
          <div className="overflow-x-auto pb-2">
            <div className="inline-grid grid-rows-7 grid-flow-col gap-1.5 min-w-[700px]">
              {pastDays.map((dateStr) => {
                const count = dailyActivityCount[dateStr] || 0;
                return (
                  <div
                    key={dateStr}
                    title={`${dateStr}: ${count} habits completed`}
                    className={`w-3.5 h-3.5 rounded-sm transition-transform hover:scale-125 cursor-pointer ${
                      !count || count === 0
                        ? 'bg-[#141414] border border-[#262626]'
                        : count === 1
                        ? 'bg-[#C7FF4A]/30 border border-[#C7FF4A]/40'
                        : count === 2
                        ? 'bg-[#C7FF4A]/70'
                        : 'bg-[#C7FF4A]'
                    }`}
                  />
                );
              })}
            </div>
          </div>
          <div className="text-xs text-[#71717A] mt-2 flex items-center justify-between font-mono">
            <span>16 weeks ago</span>
            <span>Today ({todayStr})</span>
          </div>
        </div>

        {/* Habits List */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-white flex items-center gap-2 font-mono">
              <Zap className="w-5 h-5 text-[#C7FF4A]" />
              Today's Checkoff List
            </h2>
            <span className="text-xs text-[#A1A1AA] font-mono">
              Click to mark done for today and increment streak
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {habits.map((habit) => {
              const isDoneToday = Boolean(habit.completion_history && habit.completion_history[todayStr]);
              return (
                <div
                  key={habit.id}
                  onClick={() => handleToggleToday(habit.id)}
                  className={`p-5 rounded-2xl border transition-all cursor-pointer flex items-center justify-between ${
                    isDoneToday
                      ? 'bg-[#141414] border-[#C7FF4A]/40 shadow-sm'
                      : 'bg-[#0C0C0C] border-[#262626] hover:border-[#C7FF4A]/50 hover:shadow-md'
                  }`}
                >
                  <div className="flex items-center gap-3.5">
                    <button
                      className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors ${
                        isDoneToday
                          ? 'bg-[#C7FF4A] text-[#050505]'
                          : 'border-2 border-[#262626] hover:border-[#C7FF4A] text-transparent'
                      }`}
                    >
                      <CheckCircle2 className="w-5 h-5" />
                    </button>
                    <div>
                      <h3
                        className={`text-base font-bold ${
                          isDoneToday
                            ? 'text-white'
                            : 'text-[#F5F5F5]'
                        }`}
                      >
                        {habit.title}
                      </h3>
                      <div className="flex items-center gap-2 mt-1 font-mono">
                        <span className="text-xs px-2 py-0.5 rounded-md font-medium bg-[#141414] border border-[#262626] text-[#A1A1AA]">
                          {habit.category}
                        </span>
                        <span className="text-xs text-[#71717A] flex items-center gap-1">
                          Best: {habit.best_streak}d
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 text-right font-mono">
                    <div className="flex flex-col items-end">
                      <div className="flex items-center gap-1 text-amber-400 font-bold text-sm">
                        <Flame className="w-4 h-4 fill-amber-400 text-amber-400" />
                        <span>{habit.streak}d streak</span>
                      </div>
                      <span className="text-[11px] text-[#71717A]">
                        {isDoneToday ? 'Done today' : 'Tap to log'}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      {/* Modal: Add Habit */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="bg-[#0C0C0C] border border-[#262626] rounded-2xl w-full max-w-md shadow-2xl p-6 font-mono text-[#F5F5F5]">
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-[#262626]">
              <h2 className="text-xl font-bold text-white tracking-tight">Track a New Routine</h2>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="text-[#A1A1AA] hover:text-white text-xs"
              >
                ✕ Close
              </button>
            </div>

            <form onSubmit={handleCreateHabit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#A1A1AA] mb-1">
                  Habit Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 2 LeetCode Mediums or 30m Tech Paper"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#262626] bg-[#141414] text-white text-sm focus:border-[#C7FF4A] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#A1A1AA] mb-1">
                  Category
                </label>
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value as any)}
                  className="w-full px-3 py-2 rounded-xl border border-[#262626] bg-[#141414] text-white text-sm focus:border-[#C7FF4A] focus:outline-none"
                >
                  <option value="Coding">Coding & DSA</option>
                  <option value="Algorithms">Algorithms & Problem Solving</option>
                  <option value="System Design">System Design & Architecture</option>
                  <option value="Research">Research & Technical Articles</option>
                  <option value="Soft Skills">Soft Skills & Mock Interviews</option>
                  <option value="Health">Physical & Mental Well-being</option>
                </select>
              </div>

              <div className="p-3 bg-[#141414] border border-[#262626] rounded-xl text-xs text-[#A1A1AA] flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#C7FF4A] flex-shrink-0" />
                <span>Logging daily habits grants <span className="text-[#C7FF4A] font-bold">+20 XP</span> toward your Level Up rewards.</span>
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-xl border border-[#262626] text-[#A1A1AA] hover:text-white text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-[#C7FF4A] text-[#050505] font-bold text-xs hover:bg-[#b5f530] transition-all"
                >
                  Start Habit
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
