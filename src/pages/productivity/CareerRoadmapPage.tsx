import React, { useState, useEffect } from 'react';
import {
  Map,
  Compass,
  Sparkles,
  CheckCircle2,
  Lock,
  PlayCircle,
  ExternalLink,
  BookOpen,
  Code2,
  Briefcase,
  Layers,
  ChevronRight,
  TrendingUp,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { demoStore } from '../../services/demoStore';
import { backendApi } from '../../services/apiClient';
import { CareerRoadmap, RoadmapMilestone } from '../../types/database';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { useToast } from '../../context/ToastContext';

const CAREER_TRACKS = [
  'Full Stack Development',
  'Software Development (SDE)',
  'Artificial Intelligence & Machine Learning',
  'Cloud Computing & DevOps',
  'Cybersecurity & Network Defense',
  'Data Science & Analytics',
];

export const CareerRoadmapPage: React.FC = () => {
  const { user } = useAuth();
  const toast = useToast();
  const currentUid = user?.id || '20000000-0000-0000-0000-000000000001';

  const [roadmap, setRoadmap] = useState<CareerRoadmap | null>(null);
  const [selectedTrack, setSelectedTrack] = useState<string>('Software Development (SDE)');
  const [isGenerating, setIsGenerating] = useState(false);

  const loadRoadmap = () => {
    const r = demoStore.getRoadmap(currentUid);
    setRoadmap(r);
  };

  useEffect(() => {
    loadRoadmap();
  }, [currentUid]);

  const handleGenerateRoadmap = async (trackName: string) => {
    setIsGenerating(true);
    const onboarding = demoStore.getOnboarding(currentUid);
    const endorsedSkills = demoStore.getSkillEndorsements(currentUid).map((s) => s.name);
    const currentSkills =
      onboarding?.skills && onboarding.skills.length > 0
        ? onboarding.skills
        : endorsedSkills.length > 0
          ? endorsedSkills
          : ['React', 'TypeScript', 'Node.js', 'PostgreSQL'];
    const dreamCompanies = onboarding?.dream_companies || [];

    try {
      const result = await backendApi.generateCareerRoadmap(trackName, currentSkills, dreamCompanies);
      const saved = demoStore.saveRoadmap({
        user_id: currentUid,
        target_career: trackName,
        current_skills: currentSkills,
        estimated_duration_months: result.estimatedDurationMonths || 6,
        milestones: result.milestones,
      });
      setRoadmap(saved);
      toast.success(
        `AI Career GPS roadmap for "${trackName}" generated (${result.source === 'openai' ? 'GPT-4o-mini' : 'Structured Engine'})!`
      );
    } catch {
      let milestones: RoadmapMilestone[] = [];

      if (trackName.includes('AI') || trackName.includes('Machine Learning')) {
        milestones = [
          {
            id: 'rm-1',
            title: 'Phase 1: Mathematical Foundations & Python for AI',
            description: 'Master Linear Algebra, Multivariable Calculus, Probability, NumPy, and Pandas.',
            duration_weeks: 4,
            required_skills: ['Python', 'Linear Algebra', 'NumPy', 'Pandas'],
            practical_projects: ['Exploratory Data Analysis on Placement Trends', 'Matrix Decomposition Library'],
            recommended_resources: ['3Blue1Brown Linear Algebra', 'Fast.ai Practical Deep Learning'],
            status: 'completed',
            mentor_review_notes: 'Great grasp of matrix operations. Ready for PyTorch.',
          },
          {
            id: 'rm-2',
            title: 'Phase 2: Supervised & Unsupervised Machine Learning',
            description: 'Build intuition for regression, classification, decision trees, random forests, and SVMs.',
            duration_weeks: 6,
            required_skills: ['Scikit-Learn', 'Feature Engineering', 'Model Evaluation'],
            practical_projects: ['Alumni Salary Prediction Engine', 'Customer Churn Classification'],
            recommended_resources: ['Andrew Ng Machine Learning Specialization'],
            status: 'in_progress',
          },
          {
            id: 'rm-3',
            title: 'Phase 3: Deep Learning & Neural Networks',
            description: 'Implement MLPs, CNNs for computer vision, and RNN/Transformers from scratch.',
            duration_weeks: 8,
            required_skills: ['PyTorch', 'Transformers', 'Backpropagation'],
            practical_projects: ['Document Scanner & OCR', 'Fine-tuned Gemma-2B Sentiment Classifier'],
            recommended_resources: ['Deep Learning by Ian Goodfellow', 'Hugging Face NLP Course'],
            status: 'locked',
          },
          {
            id: 'rm-4',
            title: 'Phase 4: LLMs, RAG & Generative AI Systems',
            description: 'Production-ready LLM pipelines with LangChain, LlamaIndex, Vector Databases, and MCP.',
            duration_weeks: 6,
            required_skills: ['Gemini API', 'Vector DBs (Chroma/Pinecone)', 'RAG Architecture'],
            practical_projects: ['Atria AI Campus Assistant with Supabase Vector', 'Multi-Agent Code Reviewer'],
            recommended_resources: ['LangChain Official Docs', 'Google DeepMind Technical Papers'],
            status: 'locked',
          },
        ];
      } else {
        // Default SDE / Full Stack Roadmap
        milestones = [
          {
            id: 'rm-1',
            title: 'Phase 1: Advanced Data Structures & Algorithmic Complexity',
            description: 'Master Big-O analysis, Hash Tables, Trees, Graphs, DP, and top 150 LeetCode patterns.',
            duration_weeks: 8,
            required_skills: ['C++ / Java', 'Dynamic Programming', 'Graph Algorithms (BFS/DFS)'],
            practical_projects: ['Shortest Path Campus Navigator', 'Custom High-Performance Memory Pool'],
            recommended_resources: ['NeetCode 150', 'CLRS Introduction to Algorithms'],
            status: 'completed',
            mentor_review_notes: 'Strong foundation in recursion and trees.',
          },
          {
            id: 'rm-2',
            title: 'Phase 2: Scalable Backend Architecture & Microservices',
            description: 'Build distributed REST & GraphQL backends with caching, message brokers, and DB sharding.',
            duration_weeks: 6,
            required_skills: ['Node.js / Go', 'PostgreSQL / Supabase', 'Redis', 'Docker'],
            practical_projects: ['Realtime Collaborative Canvas', 'Microservices E-Commerce Order Pipeline'],
            recommended_resources: ['Designing Data-Intensive Applications (Kleppmann)'],
            status: 'in_progress',
          },
          {
            id: 'rm-3',
            title: 'Phase 3: System Design & High-Concurrency Systems',
            description: 'Architect scalable web systems: load balancing, consistent hashing, CDN, and rate limiting.',
            duration_weeks: 6,
            required_skills: ['System Design', 'Kafka', 'Nginx', 'Kubernetes'],
            practical_projects: ['Distributed URL Shortener with Analytics', 'Live Streaming Chat Server'],
            recommended_resources: ['Alex Xu System Design Interview Vol 1 & 2'],
            status: 'locked',
          },
          {
            id: 'rm-4',
            title: 'Phase 4: Placement Mock Interviews & FAANG/Tier-1 Hiring Rounds',
            description: 'Rigorous behavioral (STAR), low-level object-oriented design, and live whiteboard rounds.',
            duration_weeks: 4,
            required_skills: ['STAR Method', 'Clean Code', 'Live Technical Communication'],
            practical_projects: ['Production Portfolio Deployment', 'Open Source PR to major library'],
            recommended_resources: ['Cracking the Coding Interview', 'Atria Alumni Mock Sessions'],
            status: 'locked',
          },
        ];
      }

      const saved = demoStore.saveRoadmap({
        user_id: currentUid,
        target_career: trackName,
        current_skills: currentSkills,
        estimated_duration_months: 6,
        milestones,
      });

      setRoadmap(saved);
      toast.success(`Career roadmap for "${trackName}" generated!`);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleUpdateStatus = (milestoneId: string, status: RoadmapMilestone['status']) => {
    if (!roadmap) return;
    const updated = demoStore.updateMilestoneStatus(roadmap.id, milestoneId, status);
    if (updated) {
      setRoadmap({ ...updated });
      toast.success('Milestone status updated! +XP added');
    }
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
                  TECH VORTEX Career Engine
                </span>
                <span className="text-xs text-[#A1A1AA] font-mono">Atria Institute of Technology</span>
              </div>
              <h1 className="text-3xl font-extrabold tracking-tight text-white">AI Career Roadmap Generator</h1>
              <p className="mt-1 text-[#A1A1AA] text-sm max-w-xl">
                From college freshman to Tier-1 tech engineer. Follow verified curriculums, practical milestones, and alumni mentor reviews.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <select
                value={selectedTrack}
                onChange={(e) => setSelectedTrack(e.target.value)}
                className="bg-[#141414] text-white text-xs rounded-xl px-4 py-2.5 border border-[#262626] focus:outline-none focus:border-[#C7FF4A] cursor-pointer"
              >
                {CAREER_TRACKS.map((t) => (
                  <option key={t} value={t} className="text-white bg-[#141414]">
                    {t}
                  </option>
                ))}
              </select>
              <button
                onClick={() => handleGenerateRoadmap(selectedTrack)}
                disabled={isGenerating}
                className="flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#C7FF4A] text-[#050505] hover:bg-[#b5f530] font-bold text-xs font-mono shadow-md transition-all whitespace-nowrap"
              >
                <Sparkles className={`w-4 h-4 ${isGenerating ? 'animate-spin' : ''}`} />
                <span>{isGenerating ? 'Generating...' : 'Regenerate'}</span>
              </button>
            </div>
          </div>

          {roadmap && (
            <div className="mt-6 pt-4 border-t border-[#262626] flex flex-wrap items-center justify-between gap-4 text-xs text-[#A1A1AA] font-mono">
              <div>
                Active Track: <strong className="text-white">{roadmap.target_career}</strong>
              </div>
              <div>
                Est. Duration: <strong className="text-white">{roadmap.estimated_duration_months} Months</strong>
              </div>
              <div>
                Completed:{' '}
                <strong className="text-[#C7FF4A]">
                  {roadmap.milestones.filter((m) => m.status === 'completed').length} /{' '}
                  {roadmap.milestones.length} Phases
                </strong>
              </div>
            </div>
          )}
        </div>

        {/* Roadmap Timeline */}
        {!roadmap ? (
          <div className="text-center py-16 bg-[#0C0C0C] rounded-2xl border border-dashed border-[#262626] p-8">
            <Compass className="w-12 h-12 text-[#C7FF4A] mx-auto mb-3" />
            <h3 className="text-lg font-bold text-white">Generate Your Career Roadmap</h3>
            <p className="text-sm text-[#A1A1AA] max-w-md mx-auto mt-1 mb-4">
              Select your dream tech specialty above to get step-by-step milestones approved by Atria alumni mentors.
            </p>
            <button
              onClick={() => handleGenerateRoadmap(selectedTrack)}
              className="px-5 py-2.5 rounded-xl bg-[#C7FF4A] hover:bg-[#b5f530] text-[#050505] font-bold text-xs font-mono"
            >
              <Sparkles className="w-4 h-4 inline mr-1" />
              Generate Roadmap Now
            </button>
          </div>
        ) : (
          <div className="space-y-6 relative before:absolute before:inset-0 before:left-7 sm:before:left-8 before:w-1 before:bg-[#262626] before:pointer-events-none">
            {roadmap.milestones.map((ms) => {
              const isCompleted = ms.status === 'completed';
              const isInProgress = ms.status === 'in_progress';

              return (
                <div key={ms.id} className="relative flex items-start gap-4 sm:gap-6">
                  {/* Milestone Node Badge */}
                  <div
                    className={`w-14 h-14 sm:w-16 sm:h-16 rounded-2xl flex items-center justify-center font-bold text-sm shadow-md flex-shrink-0 z-10 transition-transform ${
                      isCompleted
                        ? 'bg-[#C7FF4A] text-[#050505]'
                        : isInProgress
                        ? 'bg-[#141414] border-2 border-[#C7FF4A] text-[#C7FF4A] scale-105 shadow-[0_0_15px_rgba(199,255,74,0.25)]'
                        : 'bg-[#141414] border border-[#262626] text-[#71717A]'
                    }`}
                  >
                    {isCompleted ? (
                      <CheckCircle2 className="w-7 h-7 stroke-[2.5]" />
                    ) : isInProgress ? (
                      <PlayCircle className="w-7 h-7" />
                    ) : (
                      <Lock className="w-6 h-6" />
                    )}
                  </div>

                  {/* Milestone Card */}
                  <div
                    className={`flex-1 bg-[#0C0C0C] border rounded-2xl p-6 shadow-xl transition-all ${
                      isInProgress
                        ? 'border-[#C7FF4A]/50 ring-1 ring-[#C7FF4A]/20'
                        : 'border-[#262626]'
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
                      <div>
                        <span className="text-xs font-mono font-semibold text-[#C7FF4A]">
                          {ms.duration_weeks} Weeks Duration
                        </span>
                        <h3 className="text-lg font-bold text-white mt-0.5">
                          {ms.title}
                        </h3>
                      </div>

                      <div className="flex items-center gap-2">
                        <select
                          value={ms.status}
                          onChange={(e) =>
                            handleUpdateStatus(ms.id, e.target.value as RoadmapMilestone['status'])
                          }
                          className="text-xs font-mono font-semibold px-3 py-1.5 rounded-lg border border-[#262626] bg-[#141414] text-white focus:outline-none"
                        >
                          <option value="locked">Locked</option>
                          <option value="in_progress">In Progress</option>
                          <option value="completed">Completed ✓</option>
                        </select>
                      </div>
                    </div>

                    <p className="text-sm text-[#A1A1AA] mb-4">{ms.description}</p>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-[#262626] text-xs">
                      {/* Skills */}
                      <div>
                        <span className="font-bold text-white uppercase tracking-wider text-[11px] font-mono block mb-2">
                          Core Competencies
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {ms.required_skills.map((s) => (
                            <span
                              key={s}
                              className="px-2.5 py-1 rounded-md bg-[#141414] border border-[#262626] text-[#C7FF4A] font-mono font-medium"
                            >
                              {s}
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* Practical Projects */}
                      <div>
                        <span className="font-bold text-white uppercase tracking-wider text-[11px] font-mono block mb-2">
                          Proof-of-Work Projects
                        </span>
                        <ul className="space-y-1">
                          {ms.practical_projects.map((p) => (
                            <li key={p} className="flex items-center gap-1.5 text-[#A1A1AA]">
                              <Code2 className="w-3.5 h-3.5 text-[#C7FF4A]" />
                              <span>{p}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    {/* Mentor Feedback Note */}
                    {ms.mentor_review_notes && (
                      <div className="mt-4 p-3 rounded-xl bg-[#141414] border border-[#262626] text-xs text-[#F5F5F5] flex items-start gap-2">
                        <Sparkles className="w-4 h-4 text-[#C7FF4A] flex-shrink-0 mt-0.5" />
                        <div>
                          <strong className="text-[#C7FF4A] font-mono">Atria Mentor Endorsement:</strong> "{ms.mentor_review_notes}"
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
