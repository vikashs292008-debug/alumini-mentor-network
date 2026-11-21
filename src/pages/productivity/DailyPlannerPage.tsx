import React, { useState, useEffect } from 'react';
import {
  Calendar as CalendarIcon,
  Clock,
  Sparkles,
  CheckCircle2,
  Circle,
  Plus,
  RefreshCw,
  Zap,
  ArrowRight,
  Brain,
  AlertCircle,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { demoStore } from '../../services/demoStore';
import { DailyPlanSchedule } from '../../types/database';
import { Button } from '../../components/common/Button';
import { useToast } from '../../context/ToastContext';

export const DailyPlannerPage: React.FC = () => {
  const { user } = useAuth();
  const toast = useToast();
  const currentUid = user?.id || '20000000-0000-0000-0000-000000000001';

  const [selectedDate, setSelectedDate] = useState<string>(
    new Date().toISOString().split('T')[0]
  );
  const [currentPlan, setCurrentPlan] = useState<DailyPlanSchedule | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  // New block form modal
  const [showAddModal, setShowAddModal] = useState(false);
  const [newTime, setNewTime] = useState('09:00 AM');
  const [newActivity, setNewActivity] = useState('');
  const [newCategory, setNewCategory] = useState('Coding');
  const [newDuration, setNewDuration] = useState(60);

  const loadPlan = () => {
    const plan = demoStore.getDailyPlan(currentUid, selectedDate);
    setCurrentPlan(plan);
  };

  useEffect(() => {
    loadPlan();
  }, [currentUid, selectedDate]);

  const handleToggleBlock = (blockId: string) => {
    if (!currentPlan) return;
    const updated = demoStore.toggleDailyPlanBlock(currentPlan.id, blockId);
    if (updated) {
      loadPlan();
      toast.success('Activity completed! +15 XP added');
    }
  };

  const handleGenerateAISchedule = async () => {
    setIsGenerating(true);
    // Simulate / Trigger smart schedule generation
    setTimeout(() => {
      const defaultBlocks = [
        {
          id: 'tb-' + Date.now() + '-1',
          time: '08:00 AM - 09:30 AM',
          activity: 'LeetCode Mediums (Binary Trees & DFS)',
          category: 'Coding',
          duration_minutes: 90,
          completed: false,
        },
        {
          id: 'tb-' + Date.now() + '-2',
          time: '10:00 AM - 01:00 PM',
          activity: 'Atria Institute Lectures & Lab Practicals',
          category: 'Academics',
          duration_minutes: 180,
          completed: true,
        },
        {
          id: 'tb-' + Date.now() + '-3',
          time: '02:30 PM - 04:00 PM',
          activity: 'Full-Stack Portfolio: Supabase Realtime Project',
          category: 'Project',
          duration_minutes: 90,
          completed: false,
        },
        {
          id: 'tb-' + Date.now() + '-4',
          time: '05:30 PM - 06:30 PM',
          activity: '1:1 Mentorship Session with Alumni',
          category: 'Mentorship',
          duration_minutes: 60,
          completed: false,
        },
        {
          id: 'tb-' + Date.now() + '-5',
          time: '08:00 PM - 09:00 PM',
          activity: 'System Design: Kafka vs RabbitMQ Deep Dive',
          category: 'Reading',
          duration_minutes: 60,
          completed: false,
        },
      ];

      const saved = demoStore.saveDailyPlan({
        user_id: currentUid,
        date: selectedDate,
        career_goal: 'Google & Microsoft SWE Placement 2027',
        available_hours: 6,
        time_blocks: defaultBlocks,
      });

      setCurrentPlan(saved);
      setIsGenerating(false);
      toast.success('AI optimized timetable generated for ' + selectedDate + '!');
    }, 900);
  };

  const handleAddCustomBlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newActivity.trim()) return;

    const block = {
      id: 'tb-' + Date.now(),
      time: newTime,
      activity: newActivity.trim(),
      category: newCategory,
      duration_minutes: Number(newDuration),
      completed: false,
    };

    if (currentPlan) {
      const updatedBlocks = [...currentPlan.time_blocks, block];
      demoStore.saveDailyPlan({
        ...currentPlan,
        time_blocks: updatedBlocks,
      });
    } else {
      demoStore.saveDailyPlan({
        user_id: currentUid,
        date: selectedDate,
        career_goal: 'Placement Readiness',
        available_hours: 4,
        time_blocks: [block],
      });
    }

    setShowAddModal(false);
    setNewActivity('');
    loadPlan();
    toast.success('Time block scheduled');
  };

  const completedCount = currentPlan?.time_blocks.filter((b) => b.completed).length || 0;
  const totalCount = currentPlan?.time_blocks.length || 0;
  const percentage = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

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
                  TECH VORTEX AI Planner
                </span>
                <span className="text-xs text-[#A1A1AA] font-mono">Atria Institute of Technology</span>
              </div>
              <h1 className="text-3xl font-extrabold tracking-tight text-white">AI Smart Daily Planner</h1>
              <p className="mt-1 text-[#A1A1AA] text-sm max-w-xl">
                Balance college classes, placement coding prep, system design studies, and mentor syncs without burnout or schedule conflicts.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={handleGenerateAISchedule}
                disabled={isGenerating}
                className="flex items-center gap-2 px-5 py-3 rounded-xl bg-[#C7FF4A] text-[#050505] hover:bg-[#b5f530] font-bold text-xs font-mono shadow-md transition-all transform hover:scale-[1.02] active:scale-[0.98]"
              >
                <Sparkles className={`w-4 h-4 ${isGenerating ? 'animate-spin' : ''}`} />
                <span>{isGenerating ? 'Optimizing Day...' : 'Auto-Plan with AI'}</span>
              </button>
            </div>
          </div>

          {/* Date Selector Row */}
          <div className="mt-6 pt-4 border-t border-[#262626] flex flex-wrap items-center justify-between gap-4 font-mono">
            <div className="flex items-center gap-2">
              <CalendarIcon className="w-4 h-4 text-[#C7FF4A]" />
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="bg-[#141414] text-white text-xs rounded-lg px-3 py-1.5 border border-[#262626] focus:outline-none focus:border-[#C7FF4A] cursor-pointer"
              />
            </div>

            <div className="text-xs text-[#A1A1AA]">
              {completedCount} of {totalCount} blocks completed today ({percentage}%)
            </div>
          </div>
        </div>

        {/* Main Schedule Container */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left 2 Cols: Time blocks timeline */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-white flex items-center gap-2 font-mono">
                <Clock className="w-5 h-5 text-[#C7FF4A]" />
                Time-Blocked Schedule ({selectedDate})
              </h2>
              <button
                onClick={() => setShowAddModal(true)}
                className="flex items-center gap-1.5 text-xs font-semibold text-[#C7FF4A] hover:underline font-mono"
              >
                <Plus className="w-4 h-4" /> Add Time Block
              </button>
            </div>

            {!currentPlan || currentPlan.time_blocks.length === 0 ? (
              <div className="bg-[#0C0C0C] border border-dashed border-[#262626] rounded-2xl p-8 text-center">
                <Brain className="w-12 h-12 text-[#C7FF4A] mx-auto mb-3" />
                <h3 className="text-base font-bold text-white">
                  No schedule planned for {selectedDate}
                </h3>
                <p className="text-xs text-[#A1A1AA] max-w-sm mx-auto mt-1 mb-4">
                  Click "Auto-Plan with AI" to let our model optimize your study day based on your active placement goals.
                </p>
                <button
                  onClick={handleGenerateAISchedule}
                  className="px-4 py-2 rounded-xl bg-[#C7FF4A] hover:bg-[#b5f530] text-[#050505] font-bold text-xs font-mono"
                >
                  <Sparkles className="w-4 h-4 inline mr-1" />
                  Generate Schedule
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {currentPlan.time_blocks.map((block) => (
                  <div
                    key={block.id}
                    onClick={() => handleToggleBlock(block.id)}
                    className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-center justify-between ${
                      block.completed
                        ? 'bg-[#141414]/50 border-[#262626] text-[#71717A] line-through'
                        : 'bg-[#0C0C0C] border-[#262626] hover:border-[#C7FF4A]/50 hover:shadow-md'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <button
                        className={`w-6 h-6 rounded-full flex items-center justify-center ${
                          block.completed
                            ? 'bg-[#C7FF4A] text-[#050505]'
                            : 'border-2 border-[#262626]'
                        }`}
                      >
                        {block.completed && <CheckCircle2 className="w-4 h-4" />}
                      </button>
                      <div>
                        <div className="text-xs font-mono font-semibold text-[#C7FF4A]">
                          {block.time} ({block.duration_minutes}m)
                        </div>
                        <div className="text-sm font-bold text-white mt-0.5">
                          {block.activity}
                        </div>
                      </div>
                    </div>

                    <span className="text-xs font-mono px-2.5 py-1 rounded-full font-medium bg-[#141414] border border-[#262626] text-[#A1A1AA]">
                      {block.category}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Right Col: AI Tips & Summary */}
          <div className="space-y-6">
            {/* Progress Card */}
            <div className="bg-[#0C0C0C] border border-[#262626] rounded-2xl p-5 shadow-xl font-mono">
              <h3 className="text-sm font-bold text-white mb-3">Daily Completion</h3>
              <div className="w-full bg-[#262626] h-3 rounded-full overflow-hidden mb-2">
                <div
                  className="h-full bg-[#C7FF4A] transition-all duration-500"
                  style={{ width: `${percentage}%` }}
                />
              </div>
              <div className="flex justify-between text-xs text-[#A1A1AA]">
                <span>{completedCount} Done</span>
                <span>{totalCount - completedCount} Remaining</span>
              </div>
            </div>

            {/* AI Productivity Advice */}
            <div className="bg-[#0C0C0C] border border-[#262626] rounded-2xl p-5">
              <div className="flex items-center gap-2 text-[#C7FF4A] font-bold text-sm mb-2 font-mono">
                <Sparkles className="w-4 h-4 text-[#C7FF4A]" />
                <span>AI Copilot Insights</span>
              </div>
              <p className="text-xs text-[#A1A1AA] leading-relaxed">
                "Great job prioritizing your Binary Tree practice early when mental stamina is peak. Ensure you take a 5-minute Pomodoro break between college labs and coding."
              </p>
            </div>
          </div>
        </div>

      {/* Modal: Add Custom Block */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="bg-[#0C0C0C] border border-[#262626] rounded-2xl w-full max-w-md shadow-2xl p-6 font-mono text-[#F5F5F5]">
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-[#262626]">
              <h3 className="text-lg font-bold text-white tracking-tight">Add Time Block</h3>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="text-[#A1A1AA] hover:text-white text-xs"
              >
                ✕ Close
              </button>
            </div>
            <form onSubmit={handleAddCustomBlock} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#A1A1AA] mb-1">
                  Activity *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Dynamic Programming DP on Trees"
                  value={newActivity}
                  onChange={(e) => setNewActivity(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#262626] bg-[#141414] text-white text-sm focus:border-[#C7FF4A] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#A1A1AA] mb-1">
                    Time Window
                  </label>
                  <input
                    type="text"
                    value={newTime}
                    onChange={(e) => setNewTime(e.target.value)}
                    placeholder="e.g. 03:00 PM - 04:30 PM"
                    className="w-full px-3 py-2 rounded-xl border border-[#262626] bg-[#141414] text-white text-sm focus:border-[#C7FF4A] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#A1A1AA] mb-1">
                    Duration (Minutes)
                  </label>
                  <input
                    type="number"
                    value={newDuration}
                    onChange={(e) => setNewDuration(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl border border-[#262626] bg-[#141414] text-white text-sm focus:border-[#C7FF4A] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#A1A1AA] mb-1">
                  Category
                </label>
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[#262626] bg-[#141414] text-white text-sm focus:border-[#C7FF4A] focus:outline-none"
                >
                  <option value="Coding">Coding / DSA</option>
                  <option value="Academics">Academics / College</option>
                  <option value="Project">Project Development</option>
                  <option value="Mentorship">Mentorship Session</option>
                  <option value="Reading">Technical Reading</option>
                </select>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3">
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
                  Schedule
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
