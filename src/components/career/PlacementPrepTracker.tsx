import React, { useState, useMemo, useEffect } from 'react';
import {
  Code,
  CheckCircle2,
  Circle,
  Sparkles,
  Search,
  Layers,
  Terminal,
  Trophy,
  Flame,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

interface PrepProblem {
  id: string;
  title: string;
  topic: 'Arrays & Hashing' | 'Two Pointers & Sliding Window' | 'Trees & Graphs' | 'Dynamic Programming' | 'System Design' | 'SQL & Databases';
  difficulty: 'Easy' | 'Medium' | 'Hard';
  companyTag: string;
  patternHint: string;
}

const CURATED_PROBLEMS: PrepProblem[] = [
  { id: 'dsa-1', title: 'Two Sum & Complement Hash Map', topic: 'Arrays & Hashing', difficulty: 'Easy', companyTag: 'Google / Amazon', patternHint: 'Store seen index in Map<number, number> for O(n) single-pass lookup.' },
  { id: 'dsa-2', title: 'Group Anagrams by Frequency Key', topic: 'Arrays & Hashing', difficulty: 'Medium', companyTag: 'Stripe / Atlassian', patternHint: 'Encode 26-char frequency count tuple instead of O(k log k) sort.' },
  { id: 'dsa-3', title: 'Longest Substring Without Repeating Characters', topic: 'Two Pointers & Sliding Window', difficulty: 'Medium', companyTag: 'Microsoft / Uber', patternHint: 'Maintain expanding right pointer and shrink left past last seen char index.' },
  { id: 'dsa-4', title: 'Container With Most Water', topic: 'Two Pointers & Sliding Window', difficulty: 'Medium', companyTag: 'Meta / Adobe', patternHint: 'Move the shorter boundary inward greedily to seek taller height.' },
  { id: 'dsa-5', title: 'Level-Order Binary Tree Traversal (BFS)', topic: 'Trees & Graphs', difficulty: 'Medium', companyTag: 'Amazon / Flipkart', patternHint: 'Snapshot queue.length per depth level before dequeuing.' },
  { id: 'dsa-6', title: 'Course Schedule Cycle Detection (Topological Sort)', topic: 'Trees & Graphs', difficulty: 'Medium', companyTag: 'Google / LinkedIn', patternHint: 'Kahn’s algorithm with in-degree counts detects prerequisite cycles in O(V+E).' },
  { id: 'dsa-7', title: 'House Robber / Non-Adjacent Max Subsequence', topic: 'Dynamic Programming', difficulty: 'Medium', companyTag: 'Cisco / PayPal', patternHint: 'Track rolling prev1 and prev2 states in O(1) extra memory.' },
  { id: 'dsa-8', title: 'Longest Increasing Subsequence (Patience Sorting)', topic: 'Dynamic Programming', difficulty: 'Hard', companyTag: 'Google / Citadel', patternHint: 'Maintain sorted tails array with binary search for O(n log n).' },
  { id: 'sd-1', title: 'Design Rate Limiter (Token Bucket vs Sliding Window Log)', topic: 'System Design', difficulty: 'Medium', companyTag: 'Stripe / Cloudflare', patternHint: 'Use Redis atomic Lua script with per-IP/API key bucket refill timestamps.' },
  { id: 'sd-2', title: 'Design URL Shortener & Analytics Redirector', topic: 'System Design', difficulty: 'Easy', companyTag: 'Bitly / TinyURL', patternHint: 'Base62 encode counter/snowflake ID + cache hot keys in Redis.' },
  { id: 'sql-1', title: 'Nth Highest Salary & Department Top 3 Earners', topic: 'SQL & Databases', difficulty: 'Medium', companyTag: 'Atlassian / Razorpay', patternHint: 'Use DENSE_RANK() OVER (PARTITION BY dept ORDER BY salary DESC).' },
  { id: 'sql-2', title: 'PostgreSQL Composite Indexing & EXPLAIN ANALYZE', topic: 'SQL & Databases', difficulty: 'Hard', companyTag: 'Supabase / Notion', patternHint: 'Order equality columns before range columns in B-Tree composite indexes.' },
];

export const PlacementPrepTracker: React.FC = () => {
  const { user } = useAuth();
  const toast = useToast();
  const storageKey = `atria_prep_solved_${user?.id || 'guest'}`;

  const [solvedIds, setSolvedIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });
  const [topicFilter, setTopicFilter] = useState<string>('All');
  const [difficultyFilter, setDifficultyFilter] = useState<string>('All');
  const [search, setSearch] = useState('');
  const [revealedHintId, setRevealedHintId] = useState<string | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      setSolvedIds(raw ? JSON.parse(raw) : []);
    } catch {
      setSolvedIds([]);
    }
  }, [storageKey]);

  const toggleSolved = (problem: PrepProblem) => {
    setSolvedIds((prev) => {
      const exists = prev.includes(problem.id);
      const next = exists ? prev.filter((id) => id !== problem.id) : [...prev, problem.id];
      localStorage.setItem(storageKey, JSON.stringify(next));
      if (!exists) {
        toast.celebrate(`Completed "${problem.title}"!`);
      }
      return next;
    });
  };

  const askCopilotAboutProblem = (problem: PrepProblem) => {
    window.dispatchEvent(
      new CustomEvent('alumniconnect:open-copilot', {
        detail: {
          prompt: `Walk me through "${problem.title}" (${problem.topic}, ${problem.difficulty}) with time/space complexity and edge cases.`,
        },
      })
    );
  };

  const topics = useMemo(() => ['All', ...Array.from(new Set(CURATED_PROBLEMS.map((p) => p.topic)))], []);

  const filtered = useMemo(
    () =>
      CURATED_PROBLEMS.filter((p) => {
        if (topicFilter !== 'All' && p.topic !== topicFilter) return false;
        if (difficultyFilter !== 'All' && p.difficulty !== difficultyFilter) return false;
        if (
          search.trim() &&
          !p.title.toLowerCase().includes(search.toLowerCase()) &&
          !p.companyTag.toLowerCase().includes(search.toLowerCase())
        ) {
          return false;
        }
        return true;
      }),
    [topicFilter, difficultyFilter, search]
  );

  const solvedPercent = Math.round((solvedIds.length / CURATED_PROBLEMS.length) * 100);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Progress Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="surface-panel rounded-2xl p-5 flex items-center justify-between">
          <div>
            <span className="text-[11px] font-mono uppercase text-zinc-400">Placement Track Progress</span>
            <div className="text-2xl font-bold mt-1 tabular-nums text-[#C7FF4A]">
              {solvedIds.length} / {CURATED_PROBLEMS.length}
            </div>
            <span className="text-xs text-zinc-400">{solvedPercent}% Sheet Complete</span>
          </div>
          <div className="w-11 h-11 rounded-xl bg-[#C7FF4A]/15 border border-[#C7FF4A]/30 flex items-center justify-center text-[#C7FF4A]">
            <Trophy className="w-5 h-5" />
          </div>
        </div>

        <div className="surface-panel rounded-2xl p-5 flex items-center justify-between">
          <div>
            <span className="text-[11px] font-mono uppercase text-zinc-400">System Design &amp; SQL Drills</span>
            <div className="text-2xl font-bold mt-1 tabular-nums">
              {solvedIds.filter((id) => !id.startsWith('dsa-')).length} / 4
            </div>
            <span className="text-xs text-zinc-400">Architecture &amp; Query Tuning</span>
          </div>
          <div className="w-11 h-11 rounded-xl surface-inset flex items-center justify-center text-indigo-400">
            <Layers className="w-5 h-5" />
          </div>
        </div>

        <div className="surface-panel rounded-2xl p-5 flex items-center justify-between">
          <div>
            <span className="text-[11px] font-mono uppercase text-zinc-400">Active Sprint Readiness</span>
            <div className="text-2xl font-bold mt-1 tabular-nums">
              {solvedPercent >= 75 ? 'Interview Ready' : solvedPercent >= 35 ? 'Building Momentum' : 'Starter Track'}
            </div>
            <span className="text-xs text-zinc-400">Curated by Atria Alumni Mentors</span>
          </div>
          <div className="w-11 h-11 rounded-xl surface-inset flex items-center justify-center text-amber-400">
            <Flame className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="surface-panel rounded-2xl p-4 flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3.5 top-3 text-zinc-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search DSA pattern, SQL topic, or company tag (e.g. Google, Stripe)..."
            className="w-full pl-10 pr-3 py-2 text-xs surface-inset rounded-xl focus:outline-none focus:border-[#C7FF4A]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={topicFilter}
            onChange={(e) => setTopicFilter(e.target.value)}
            className="px-3 py-2 text-xs surface-inset rounded-xl focus:outline-none"
          >
            {topics.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>

          <select
            value={difficultyFilter}
            onChange={(e) => setDifficultyFilter(e.target.value)}
            className="px-3 py-2 text-xs surface-inset rounded-xl focus:outline-none"
          >
            <option value="All">All Levels</option>
            <option value="Easy">Easy</option>
            <option value="Medium">Medium</option>
            <option value="Hard">Hard</option>
          </select>
        </div>
      </div>

      {/* Problems Table / Cards */}
      <div className="space-y-3">
        {filtered.map((problem) => {
          const solved = solvedIds.includes(problem.id);
          const diffColor =
            problem.difficulty === 'Easy'
              ? 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30'
              : problem.difficulty === 'Medium'
              ? 'text-amber-400 bg-amber-500/10 border-amber-500/30'
              : 'text-rose-400 bg-rose-500/10 border-rose-500/30';

          return (
            <div
              key={problem.id}
              className={`surface-panel rounded-2xl p-4 transition-colors ${
                solved ? 'border-[#C7FF4A]/40' : ''
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-start gap-3">
                  <button
                    type="button"
                    onClick={() => toggleSolved(problem)}
                    aria-label={`Mark ${problem.title} as ${solved ? 'incomplete' : 'solved'}`}
                    className="mt-0.5 text-[#C7FF4A] hover:scale-110 transition-transform cursor-pointer shrink-0"
                  >
                    {solved ? <CheckCircle2 className="w-5 h-5" /> : <Circle className="w-5 h-5 text-zinc-500" />}
                  </button>
                  <div>
                    <h3 className={`text-sm font-bold ${solved ? 'line-through text-zinc-400' : ''}`}>
                      {problem.title}
                    </h3>
                    <div className="flex flex-wrap items-center gap-2 mt-1 text-[11px] font-mono">
                      <span className="px-2 py-0.5 rounded surface-inset text-zinc-300 flex items-center gap-1">
                        <Code className="w-3 h-3 text-[#C7FF4A]" /> {problem.topic}
                      </span>
                      <span className={`px-2 py-0.5 rounded border ${diffColor}`}>{problem.difficulty}</span>
                      <span className="text-zinc-400">Asked by {problem.companyTag}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                  <button
                    type="button"
                    onClick={() => setRevealedHintId((prev) => (prev === problem.id ? null : problem.id))}
                    className="px-3 py-1.5 rounded-lg surface-inset hover:border-[#C7FF4A]/40 text-xs font-mono cursor-pointer flex items-center gap-1"
                  >
                    <Terminal className="w-3.5 h-3.5 text-[#C7FF4A]" />
                    <span>{revealedHintId === problem.id ? 'Hide Pattern' : 'Pattern Hint'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => askCopilotAboutProblem(problem)}
                    className="px-3 py-1.5 rounded-lg bg-[#C7FF4A]/15 border border-[#C7FF4A]/35 text-[#C7FF4A] hover:bg-[#C7FF4A]/25 text-xs font-semibold cursor-pointer flex items-center gap-1"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Ask AI</span>
                  </button>
                </div>
              </div>

              {revealedHintId === problem.id && (
                <div className="mt-3 ml-8 p-3 rounded-xl surface-inset text-xs text-zinc-300 font-mono">
                  💡 <strong>Key Pattern:</strong> {problem.patternHint}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
