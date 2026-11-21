import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Code,
  Building2,
  CheckCircle2,
  Sparkles,
  BookOpen,
  Award,
  ChevronDown,
  ChevronUp,
  Save,
  Users,
  Search,
  Filter,
  Zap,
  Star,
  Play,
  RotateCcw,
  Mic,
  MicOff,
  Cpu,
  Layers,
  Terminal,
  Send,
  AlertCircle,
  HelpCircle,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { demoStore } from '../services/demoStore';
import { backendApi, InterviewFeedbackResult } from '../services/apiClient';

interface SimulatorRole {
  id: string;
  title: string;
  track: 'technical' | 'hr';
  level: string;
  companyTarget: string;
  initialQuestion: string;
  expectedKeywords: string[];
}

const SIMULATOR_ROLES: SimulatorRole[] = [
  {
    id: 'sde-1',
    title: 'Software Development Engineer (SDE-1)',
    track: 'technical',
    level: 'L3 / Technical',
    companyTarget: 'Google / Amazon',
    initialQuestion:
      'Explain how you would design an in-memory Least Recently Used (LRU) Cache with O(1) get and put operations. Detail your choice of data structures, concurrent read/write handling, and eviction strategy.',
    expectedKeywords: ['Doubly Linked List', 'Hash Map', 'O(1)', 'Mutex', 'Eviction', 'Head', 'Tail'],
  },
  {
    id: 'ai-ml',
    title: 'Machine Learning & LLM Engineer',
    track: 'technical',
    level: 'Mid / Technical',
    companyTarget: 'OpenAI / Meta',
    initialQuestion:
      'Walk me through the architecture of a Retrieval-Augmented Generation (RAG) pipeline for a 1-million document enterprise corpus. How do you handle chunking, embedding drifts, vector database indexing (HNSW/IVFFlat), and reranking?',
    expectedKeywords: ['Chunking', 'Vector Database', 'HNSW', 'Cosine Similarity', 'Cross-Encoder', 'Reranker'],
  },
  {
    id: 'hr-behavioral',
    title: 'HR & Behavioral Leadership (STAR)',
    track: 'hr',
    level: 'All Levels / HR',
    companyTarget: 'Stripe / Microsoft',
    initialQuestion:
      'Tell me about a time a critical production bug or team conflict threatened a major project deadline. How did you diagnose the root cause, align stakeholders, and measure the final outcome?',
    expectedKeywords: ['Situation', 'Task', 'Action', 'Result', 'Ownership', 'Metrics', 'Postmortem'],
  },
];

export const InterviewPrepPage: React.FC = () => {
  const { user } = useAuth();
  const state = demoStore.getState();

  // Mode: Simulator vs Question Bank
  const [activeView, setActiveView] = useState<'simulator' | 'bank'>('simulator');

  // Simulator State
  const [selectedRole, setSelectedRole] = useState<SimulatorRole>(SIMULATOR_ROLES[0]);
  const [userAnswer, setUserAnswer] = useState<string>('');
  const [userCode, setUserCode] = useState<string>(
    `// Implement your solution or architectural schema below:\nclass LRUCache {\n  constructor(capacity) {\n    this.capacity = capacity;\n    this.map = new Map();\n  }\n\n  get(key) {\n    if (!this.map.has(key)) return -1;\n    const val = this.map.get(key);\n    this.map.delete(key);\n    this.map.set(key, val);\n    return val;\n  }\n\n  put(key, value) {\n    if (this.map.has(key)) this.map.delete(key);\n    this.map.set(key, value);\n    if (this.map.size > this.capacity) {\n      const firstKey = this.map.keys().next().value;\n      this.map.delete(firstKey);\n    }\n  }\n}`
  );
  const [isSimulating, setIsSimulating] = useState<boolean>(false);
  const [simScore, setSimScore] = useState<{
    overallScore: number;
    communication: number;
    technicalDepth: number;
    problemSolving: number;
    feedback: string;
    strengths: string[];
    improvements: string[];
  } | null>(null);

  // Question Bank State
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>('q-1');
  const [solutionNotes, setSolutionNotes] = useState<Record<string, string>>({});
  const [savedSuccess, setSavedSuccess] = useState<Record<string, boolean>>({});
  const [aiFeedbacks, setAiFeedbacks] = useState<Record<string, InterviewFeedbackResult>>({});
  const [isEvaluating, setIsEvaluating] = useState<Record<string, boolean>>({});

  const questions = state.interviewQuestions || [];
  const categories = ['System Design', 'Machine Learning', 'Quant Finance', 'DevOps & Cloud'];

  const filteredQuestions = useMemo(() => {
    return questions.filter((q) => {
      const matchesCat = selectedCategory === 'all' || q.role_category === selectedCategory;
      const matchesDiff = selectedDifficulty === 'all' || q.difficulty === selectedDifficulty;
      const matchesSearch =
        searchQuery === '' ||
        q.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        q.company.toLowerCase().includes(searchQuery.toLowerCase()) ||
        q.prompt.toLowerCase().includes(searchQuery.toLowerCase());

      return matchesCat && matchesDiff && matchesSearch;
    });
  }, [questions, selectedCategory, selectedDifficulty, searchQuery]);

  const handleSimulateEvaluation = async () => {
    const combinedAnswer = `${userAnswer}\n\n${selectedRole.track === 'technical' ? userCode : ''}`.trim();
    if (!combinedAnswer || combinedAnswer.length < 10) {
      alert('Please provide an explanation or solution before submitting for AI evaluation.');
      return;
    }
    setIsSimulating(true);
    try {
      const res = await backendApi.evaluateInterviewAttempt(
        selectedRole.initialQuestion,
        combinedAnswer,
        selectedRole.track
      );
      const overall = res.overallScore || Math.min(96, res.rating * 18 + 6);
      setSimScore({
        overallScore: overall,
        communication: Math.min(98, overall + 2),
        technicalDepth: res.technicalDepthScore || overall,
        problemSolving: res.problemSolvingScore || Math.max(70, overall - 2),
        feedback: res.summaryFeedback || `Evaluated (${res.communicationScore}) for ${selectedRole.title}.`,
        strengths: res.strengths || ['Clear communication and structured breakdown.'],
        improvements: res.areasForImprovement || ['Quantify outcomes and edge cases.'],
      });
    } catch (err: any) {
      alert('AI Evaluation failed: ' + err.message);
    } finally {
      setIsSimulating(false);
    }
  };

  const handleSaveAttempt = (questionId: string) => {
    if (!user) return;
    const notes = solutionNotes[questionId] || '';
    demoStore.saveInterviewAttempt(questionId, user.id, notes);
    setSavedSuccess((prev) => ({ ...prev, [questionId]: true }));
    setTimeout(() => {
      setSavedSuccess((prev) => ({ ...prev, [questionId]: false }));
    }, 2000);
  };

  const handleAiEvaluate = async (questionTitle: string, questionId: string) => {
    const notes = solutionNotes[questionId] || '';
    if (!notes.trim()) {
      alert('Please draft some solution notes or architectural outline before requesting AI evaluation.');
      return;
    }
    setIsEvaluating((prev) => ({ ...prev, [questionId]: true }));
    try {
      const feedback = await backendApi.evaluateInterviewAttempt(questionTitle, notes);
      setAiFeedbacks((prev) => ({ ...prev, [questionId]: feedback }));
    } catch (e: any) {
      alert('Could not generate AI feedback: ' + e.message);
    } finally {
      setIsEvaluating((prev) => ({ ...prev, [questionId]: false }));
    }
  };

  return (
    <div className="min-h-screen bg-[#050505] text-[#F5F5F5] pb-24 overflow-x-hidden selection:bg-[#C7FF4A] selection:text-black">
      {/* Top Header */}
      <div className="border-b border-[#262626] bg-[#0C0C0C]/80 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#141414] border border-[#262626] text-xs font-mono text-[#C7FF4A] mb-3">
                <Cpu className="w-3.5 h-3.5" />
                <span>AI MOCK INTERVIEW SIMULATOR &amp; SCORER • ATRIA CAREER HUB</span>
              </div>
              <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-white mb-2">
                Technical Interview <span className="text-[#C7FF4A]">War Room</span>
              </h1>
              <p className="text-xs sm:text-sm text-[#A1A1AA] max-w-2xl leading-relaxed">
                Practice live with our AI Interviewer tuned on FAANG &amp; Tier-1 hiring rubrics, or master curated technical questions shared by Atria alumni.
              </p>
            </div>

            {/* View Switcher Pill */}
            <div className="flex items-center bg-[#141414] p-1.5 rounded-xl border border-[#262626] self-start md:self-auto">
              <button
                onClick={() => setActiveView('simulator')}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                  activeView === 'simulator'
                    ? 'bg-[#C7FF4A] text-black shadow-sm'
                    : 'text-[#A1A1AA] hover:text-white'
                }`}
              >
                <Zap className="w-3.5 h-3.5" />
                <span>AI Live Simulator</span>
              </button>
              <button
                onClick={() => setActiveView('bank')}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                  activeView === 'bank'
                    ? 'bg-[#C7FF4A] text-black shadow-sm'
                    : 'text-[#A1A1AA] hover:text-white'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>Alumni Question Bank</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeView === 'simulator' ? (
          /* ==================== AI LIVE SIMULATOR ==================== */
          <div className="space-y-6">
            {/* Role Preset Selector */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {SIMULATOR_ROLES.map((role) => (
                <button
                  key={role.id}
                  onClick={() => {
                    setSelectedRole(role);
                    setSimScore(null);
                  }}
                  className={`p-4 rounded-xl border text-left transition-all ${
                    selectedRole.id === role.id
                      ? 'bg-[#141414] border-[#C7FF4A] ring-1 ring-[#C7FF4A]/50 shadow-[0_0_20px_rgba(199,255,74,0.1)]'
                      : 'bg-[#0C0C0C] border-[#262626] hover:border-[#383838]'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[11px] font-mono text-[#C7FF4A] bg-[#141414] px-2 py-0.5 rounded border border-[#262626]">
                      {role.level}
                    </span>
                    <span className="text-[11px] font-mono text-[#71717A]">{role.companyTarget}</span>
                  </div>
                  <h3 className="text-sm font-bold text-white mb-1">{role.title}</h3>
                  <p className="text-xs text-[#71717A] line-clamp-2">Target rubric evaluation</p>
                </button>
              ))}
            </div>

            {/* Prompt & Workbench Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left Column: Interview Prompt & Answer Box (7 Cols) */}
              <div className="lg:col-span-7 space-y-4">
                {/* Interviewer Prompt Card */}
                <div className="p-6 rounded-2xl bg-[#0C0C0C] border border-[#262626] relative overflow-hidden">
                  <div className="flex items-center gap-2 mb-3">
                    <div className="w-2.5 h-2.5 rounded-full bg-[#C7FF4A] animate-pulse" />
                    <span className="text-xs font-mono text-[#C7FF4A]">AI LEAD INTERVIEWER</span>
                  </div>
                  <h2 className="text-base sm:text-lg font-bold text-white mb-2 leading-snug">
                    "{selectedRole.initialQuestion}"
                  </h2>
                  <div className="flex flex-wrap gap-1.5 mt-3">
                    <span className="text-[10px] font-mono text-[#71717A] mr-1">KEY CONCEPTS TO ADDRESS:</span>
                    {selectedRole.expectedKeywords.map((kw, i) => (
                      <span
                        key={i}
                        className="px-2 py-0.5 rounded bg-[#141414] border border-[#262626] text-[10px] font-mono text-[#A1A1AA]"
                      >
                        {kw}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Verbal / Architectural Answer Input */}
                <div className="p-5 rounded-2xl bg-[#0C0C0C] border border-[#262626]">
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-xs font-mono text-white flex items-center gap-1.5">
                      <Terminal className="w-3.5 h-3.5 text-[#C7FF4A]" />
                      <span>YOUR ARCHITECTURAL &amp; STAR METHOD EXPLANATION</span>
                    </label>
                    <span className="text-[10px] text-[#71717A] font-mono">STAR METHOD RECOMMENDED</span>
                  </div>
                  <textarea
                    rows={6}
                    value={userAnswer}
                    onChange={(e) => setUserAnswer(e.target.value)}
                    placeholder="Situation / Task / Action / Result: Explain your design decisions, tradeoffs between latency vs memory, concurrent eviction handling..."
                    className="w-full p-3.5 rounded-xl bg-[#141414] border border-[#262626] text-xs sm:text-sm text-white placeholder-[#71717A] focus:outline-none focus:border-[#C7FF4A] font-mono leading-relaxed resize-none"
                  />
                </div>

                {/* Code Playground */}
                <div className="p-5 rounded-2xl bg-[#0C0C0C] border border-[#262626]">
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-xs font-mono text-white flex items-center gap-1.5">
                      <Code className="w-3.5 h-3.5 text-cyan-400" />
                      <span>LIVE CODE WORKSPACE (JAVASCRIPT / TYPESCRIPT)</span>
                    </label>
                  </div>
                  <textarea
                    rows={8}
                    value={userCode}
                    onChange={(e) => setUserCode(e.target.value)}
                    className="w-full p-3.5 rounded-xl bg-[#0A0A0A] border border-[#262626] text-xs text-[#C7FF4A] font-mono leading-relaxed focus:outline-none focus:border-[#C7FF4A] resize-none"
                  />

                  {/* Submission Row */}
                  <div className="mt-4 flex items-center justify-between">
                    <button
                      onClick={() => {
                        setUserAnswer('');
                        setSimScore(null);
                      }}
                      className="px-3.5 py-2 rounded-xl bg-[#141414] border border-[#262626] text-xs text-[#A1A1AA] hover:text-white flex items-center gap-1.5"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Reset</span>
                    </button>

                    <button
                      onClick={handleSimulateEvaluation}
                      disabled={isSimulating}
                      className="px-5 py-2.5 rounded-xl bg-[#C7FF4A] text-black font-semibold text-xs hover:bg-[#b8f53b] transition-all flex items-center gap-2 shadow-[0_0_20px_rgba(199,255,74,0.25)] active:scale-95 disabled:opacity-50"
                    >
                      {isSimulating ? (
                        <div className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" />
                      ) : (
                        <Zap className="w-3.5 h-3.5" />
                      )}
                      <span>{isSimulating ? 'Analyzing Rubric...' : 'Submit to AI Panel'}</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Right Column: AI Scoring & Rubric Feedback (5 Cols) */}
              <div className="lg:col-span-5 space-y-4">
                <div className="p-6 rounded-2xl bg-[#0C0C0C] border border-[#262626]">
                  <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
                    <Award className="w-4 h-4 text-[#C7FF4A]" />
                    <span>Candidate Evaluation Panel</span>
                  </h3>

                  {simScore ? (
                    <div className="space-y-5 animate-in fade-in">
                      {/* Overall Score Dial */}
                      <div className="p-5 rounded-xl bg-[#141414] border border-[#262626] text-center">
                        <div className="text-4xl font-black text-[#C7FF4A] font-mono mb-1">
                          {simScore.overallScore}
                          <span className="text-lg text-[#71717A]">/100</span>
                        </div>
                        <div className="text-xs font-semibold text-white uppercase tracking-wider">
                          {simScore.overallScore >= 85 ? 'STRONG HIRE' : 'LEAN HIRE'}
                        </div>
                        <p className="text-[11px] text-[#A1A1AA] mt-1">{simScore.feedback}</p>
                      </div>

                      {/* Criteria Breakdown */}
                      <div className="space-y-3">
                        <div>
                          <div className="flex justify-between text-xs font-mono mb-1">
                            <span className="text-[#A1A1AA]">Communication &amp; STAR Clarity</span>
                            <span className="text-white font-bold">{simScore.communication}%</span>
                          </div>
                          <div className="w-full h-1.5 bg-[#1C1C1C] rounded-full overflow-hidden">
                            <div
                              className="h-full bg-[#C7FF4A] rounded-full"
                              style={{ width: `${simScore.communication}%` }}
                            />
                          </div>
                        </div>

                        <div>
                          <div className="flex justify-between text-xs font-mono mb-1">
                            <span className="text-[#A1A1AA]">Technical Depth &amp; Correctness</span>
                            <span className="text-white font-bold">{simScore.technicalDepth}%</span>
                          </div>
                          <div className="w-full h-1.5 bg-[#1C1C1C] rounded-full overflow-hidden">
                            <div
                              className="h-full bg-cyan-400 rounded-full"
                              style={{ width: `${simScore.technicalDepth}%` }}
                            />
                          </div>
                        </div>

                        <div>
                          <div className="flex justify-between text-xs font-mono mb-1">
                            <span className="text-[#A1A1AA]">Problem Solving &amp; Edge Cases</span>
                            <span className="text-white font-bold">{simScore.problemSolving}%</span>
                          </div>
                          <div className="w-full h-1.5 bg-[#1C1C1C] rounded-full overflow-hidden">
                            <div
                              className="h-full bg-purple-400 rounded-full"
                              style={{ width: `${simScore.problemSolving}%` }}
                            />
                          </div>
                        </div>
                      </div>

                      {/* Strengths */}
                      <div className="p-4 rounded-xl bg-[#141414] border border-[#262626]">
                        <h4 className="text-xs font-bold text-white mb-2 flex items-center gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#C7FF4A]" />
                          <span>Identified Strengths</span>
                        </h4>
                        <ul className="text-xs text-[#A1A1AA] space-y-1.5 list-disc list-inside">
                          {simScore.strengths.map((s, idx) => (
                            <li key={idx}>{s}</li>
                          ))}
                        </ul>
                      </div>

                      {/* Areas to Polish */}
                      <div className="p-4 rounded-xl bg-[#141414] border border-[#262626]">
                        <h4 className="text-xs font-bold text-white mb-2 flex items-center gap-1.5">
                          <AlertCircle className="w-3.5 h-3.5 text-amber-400" />
                          <span>Mentor Feedback Recommendations</span>
                        </h4>
                        <ul className="text-xs text-[#A1A1AA] space-y-1.5 list-disc list-inside">
                          {simScore.improvements.map((imp, idx) => (
                            <li key={idx}>{imp}</li>
                          ))}
                        </ul>
                      </div>

                      <Link
                        to="/consultation-room"
                        className="block w-full text-center py-2.5 rounded-xl bg-[#141414] hover:bg-[#1C1C1C] border border-[#262626] hover:border-[#C7FF4A]/40 text-xs font-semibold text-white transition-all"
                      >
                        Book Live Consultation with Alumni Mentor
                      </Link>
                    </div>
                  ) : (
                    <div className="py-16 text-center text-[#71717A] space-y-2">
                      <HelpCircle className="w-10 h-10 mx-auto text-[#383838]" />
                      <p className="text-xs max-w-xs mx-auto">
                        Submit your architectural write-up or code solution to generate comprehensive hiring scores and STAR rubric evaluation.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* ==================== ALUMNI QUESTION BANK ==================== */
          <div className="space-y-6">
            {/* Filter Bar */}
            <div className="bg-[#0C0C0C] p-4 rounded-2xl border border-[#262626] flex flex-col md:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 absolute left-3.5 top-3.5 text-[#71717A]" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by keyword, company (Google, Stripe), or concept..."
                  className="w-full pl-10 pr-4 py-2.5 text-xs sm:text-sm bg-[#141414] border border-[#262626] rounded-xl focus:outline-none focus:border-[#C7FF4A] text-white placeholder-[#71717A]"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="px-3 py-2 text-xs border border-[#262626] rounded-xl bg-[#141414] text-[#A1A1AA] focus:outline-none focus:border-[#C7FF4A]"
                >
                  <option value="all">All Role Categories</option>
                  {categories.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>

                <select
                  value={selectedDifficulty}
                  onChange={(e) => setSelectedDifficulty(e.target.value)}
                  className="px-3 py-2 text-xs border border-[#262626] rounded-xl bg-[#141414] text-[#A1A1AA] focus:outline-none focus:border-[#C7FF4A]"
                >
                  <option value="all">All Difficulties</option>
                  <option value="Easy">Easy</option>
                  <option value="Medium">Medium</option>
                  <option value="Hard">Hard</option>
                </select>
              </div>
            </div>

            {/* Questions Accordion */}
            <div className="space-y-4">
              {filteredQuestions.map((q) => {
                const isExpanded = expandedId === q.id;
                const isSaved = savedSuccess[q.id];
                const aiFeedback = aiFeedbacks[q.id];

                return (
                  <div
                    key={q.id}
                    className="bg-[#0C0C0C] rounded-2xl border border-[#262626] overflow-hidden hover:border-[#383838] transition-all"
                  >
                    <div
                      onClick={() => setExpandedId((prev) => (prev === q.id ? null : q.id))}
                      className="p-5 flex items-start justify-between gap-4 cursor-pointer hover:bg-[#141414]/50 transition-colors"
                    >
                      <div className="space-y-1.5 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-[11px] font-bold text-[#C7FF4A] bg-[#141414] px-2 py-0.5 rounded border border-[#262626] flex items-center gap-1">
                            <Building2 className="w-3 h-3 text-[#C7FF4A]" />
                            {q.company}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-mono ${
                              q.difficulty === 'Easy'
                                ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                                : q.difficulty === 'Medium'
                                ? 'bg-amber-500/10 text-amber-400 border border-amber-500/30'
                                : 'bg-red-500/10 text-red-400 border border-red-500/30'
                            }`}
                          >
                            {q.difficulty}
                          </span>
                          <span className="text-xs text-[#71717A]">{q.role_category}</span>
                        </div>

                        <h3 className="text-base font-bold text-white">{q.title}</h3>
                        <p className="text-xs text-[#A1A1AA] leading-relaxed line-clamp-2">{q.prompt}</p>
                      </div>

                      <button className="text-[#71717A] p-1 shrink-0">
                        {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                      </button>
                    </div>

                    {isExpanded && (
                      <div className="p-5 border-t border-[#1C1C1C] bg-[#141414]/30 space-y-5">
                        <div className="space-y-2">
                          <h4 className="text-xs font-mono text-[#C7FF4A] uppercase tracking-wider">
                            Core Concepts &amp; Key Architectural Considerations
                          </h4>
                          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-[#A1A1AA]">
                            {q.key_points.map((pt, i) => (
                              <li
                                key={i}
                                className="flex items-start gap-2 bg-[#0C0C0C] p-2.5 rounded-xl border border-[#262626]"
                              >
                                <CheckCircle2 className="w-4 h-4 text-[#C7FF4A] shrink-0 mt-0.5" />
                                <span>{pt}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div className="space-y-1.5">
                          <h4 className="text-xs font-mono text-[#C7FF4A] uppercase tracking-wider">
                            Sample Architectural Breakdown
                          </h4>
                          <div className="p-3 bg-[#0A0A0A] rounded-xl border border-[#262626] text-xs font-mono text-[#A1A1AA] leading-relaxed">
                            {q.sample_framework}
                          </div>
                        </div>

                        {/* Practice Scratchpad */}
                        <div className="space-y-3 bg-[#0C0C0C] p-4 rounded-xl border border-[#262626]">
                          <div className="flex items-center justify-between">
                            <label className="text-xs font-mono text-white">Your Solution Outline / Practice Notes</label>
                            {isSaved && (
                              <span className="text-xs text-[#C7FF4A] font-semibold flex items-center gap-1">
                                <CheckCircle2 className="w-3.5 h-3.5" /> Notes Saved!
                              </span>
                            )}
                          </div>
                          <textarea
                            rows={4}
                            value={solutionNotes[q.id] || ''}
                            onChange={(e) =>
                              setSolutionNotes((prev) => ({ ...prev, [q.id]: e.target.value }))
                            }
                            placeholder="Type your system design notes, API schema, database choice, or time/space complexities here..."
                            className="w-full p-3 text-xs border border-[#262626] rounded-xl focus:outline-none focus:border-[#C7FF4A] text-white bg-[#141414] font-mono"
                          />

                          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => handleSaveAttempt(q.id)}
                                className="px-3 py-1.5 rounded-lg bg-[#141414] border border-[#262626] text-xs text-white hover:border-[#C7FF4A]/40 flex items-center gap-1.5"
                              >
                                <Save className="w-3.5 h-3.5" />
                                <span>Save Attempt</span>
                              </button>
                              <button
                                onClick={() => handleAiEvaluate(q.title, q.id)}
                                disabled={Boolean(isEvaluating[q.id])}
                                className="px-3 py-1.5 rounded-lg bg-[#C7FF4A] text-black font-semibold text-xs hover:bg-[#b8f53b] flex items-center gap-1.5"
                              >
                                <Zap className="w-3.5 h-3.5" />
                                <span>AI Evaluation</span>
                              </button>
                            </div>

                            <Link
                              to="/mentors"
                              className="text-xs text-[#C7FF4A] hover:underline flex items-center gap-1"
                            >
                              <span>Find Atria Mentor for "{q.suggested_mentor_topic}"</span>
                            </Link>
                          </div>

                          {aiFeedback && (
                            <div className="p-4 rounded-xl bg-[#141414] border border-[#262626] text-xs space-y-2 mt-3 animate-fade-scale">
                              <div className="flex items-center justify-between">
                                <div className="flex items-center gap-1 text-amber-400 font-bold">
                                  {[...Array(aiFeedback.rating)].map((_, i) => (
                                    <Star key={i} className="w-3.5 h-3.5 fill-current" />
                                  ))}
                                  <span className="text-white ml-1">Rating: {aiFeedback.rating}/5</span>
                                </div>
                                <span className="text-[11px] text-[#71717A] font-mono">
                                  Communication: {aiFeedback.communicationScore}
                                </span>
                              </div>
                              <div>
                                <span className="font-bold text-white block mb-1">Key Strengths:</span>
                                <ul className="list-disc list-inside text-[#A1A1AA] space-y-0.5">
                                  {aiFeedback.strengths.map((s, idx) => (
                                    <li key={idx}>{s}</li>
                                  ))}
                                </ul>
                              </div>
                              <div>
                                <span className="font-bold text-white block mb-1">Areas for Improvement:</span>
                                <ul className="list-disc list-inside text-[#A1A1AA] space-y-0.5">
                                  {aiFeedback.areasForImprovement.map((a, idx) => (
                                    <li key={idx}>{a}</li>
                                  ))}
                                </ul>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
