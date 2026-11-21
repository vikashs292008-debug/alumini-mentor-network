import React, { useState } from 'react';
import {
  Rocket,
  ThumbsUp,
  Award,
  ExternalLink,
  GitBranch,
  Plus,
  Search,
  CheckCircle2,
  Sparkles,
  X,
  Cpu,
  Globe,
  Shield,
  Smartphone,
  Layers,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { demoStore } from '../services/demoStore';
import { StudentProject } from '../types/database';

const CATEGORIES = [
  'All',
  'Web',
  'AI & ML',
  'Cloud & Systems',
  'Mobile',
  'Cybersecurity',
  'Hardware & IoT',
] as const;

export const ProjectsShowcasePage: React.FC = () => {
  const { user, profile } = useAuth();
  const [projects, setProjects] = useState<StudentProject[]>(() => [...demoStore.getProjects()]);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [isSubmitModalOpen, setIsSubmitModalOpen] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);

  // New Project Form
  const [newTitle, setNewTitle] = useState('');
  const [newTagline, setNewTagline] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newCategory, setNewCategory] = useState<StudentProject['category']>('AI & ML');
  const [newTags, setNewTags] = useState('React, TypeScript, Python');
  const [newDemoUrl, setNewDemoUrl] = useState('');
  const [newGithubUrl, setNewGithubUrl] = useState('');

  const currentUserId = user?.id || '20000000-0000-0000-0000-000000000001';

  const filteredProjects = projects.filter((p) => {
    const matchesCat = selectedCategory === 'All' || p.category === selectedCategory;
    const matchesSearch =
      p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.tagline.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.tags.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase())) ||
      p.student_name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesSearch;
  });

  const handleUpvote = (projectId: string) => {
    demoStore.toggleProjectUpvote(projectId, currentUserId);
    setProjects([...demoStore.getProjects()]);
  };

  const handleEndorse = (projectId: string) => {
    const endorserName = profile?.full_name || user?.email?.split('@')[0] || 'Atria Alumni';
    demoStore.endorseProject(projectId, endorserName);
    setProjects([...demoStore.getProjects()]);
    setFeedbackMsg('Endorsement recorded! Badge published to project card.');
    setTimeout(() => setFeedbackMsg(null), 3500);
  };

  const handleSubmitProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newTagline.trim()) return;

    const studentName = profile?.full_name || user?.email?.split('@')[0] || 'Atria Student';
    const studentAvatar =
      profile?.avatar_path ||
      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80';

    demoStore.addProject({
      student_id: currentUserId,
      student_name: studentName,
      student_department: profile?.department || 'Computer Science & Engineering',
      student_avatar: studentAvatar,
      title: newTitle.trim(),
      tagline: newTagline.trim(),
      description: newDesc.trim() || newTagline.trim(),
      category: newCategory,
      tags: newTags
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      demo_url: newDemoUrl.trim() || undefined,
      github_url: newGithubUrl.trim() || 'https://github.com/atria-tech-vortex',
      featured: false,
    });

    setProjects([...demoStore.getProjects()]);
    setIsSubmitModalOpen(false);
    setNewTitle('');
    setNewTagline('');
    setNewDesc('');
    setNewDemoUrl('');
    setNewGithubUrl('');
    setFeedbackMsg('Project submitted successfully! Welcome to the Atria Product Showcase (+100 XP).');
    setTimeout(() => setFeedbackMsg(null), 4000);
  };

  const getCategoryIcon = (cat: string) => {
    switch (cat) {
      case 'AI & ML':
        return <Cpu className="w-4 h-4 text-[#C7FF4A]" />;
      case 'Web':
        return <Globe className="w-4 h-4 text-cyan-400" />;
      case 'Cybersecurity':
        return <Shield className="w-4 h-4 text-emerald-400" />;
      case 'Mobile':
        return <Smartphone className="w-4 h-4 text-amber-400" />;
      default:
        return <Layers className="w-4 h-4 text-purple-400" />;
    }
  };

  return (
    <div className="min-h-screen bg-[#050505] text-[#F5F5F5] pb-24 overflow-x-hidden selection:bg-[#C7FF4A] selection:text-black">
      {/* Hero Header */}
      <div className="relative border-b border-[#262626] bg-[#0C0C0C]/80 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="max-w-3xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#141414] border border-[#262626] text-xs font-mono text-[#C7FF4A] mb-4">
                <Rocket className="w-3.5 h-3.5" />
                <span>CAMPUS PRODUCT HUNT • ATRIA SHOWCASE</span>
              </div>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-white mb-3">
                Student Innovations <span className="text-[#C7FF4A]">&amp;</span> Capstones
              </h1>
              <p className="text-sm sm:text-base text-[#A1A1AA] leading-relaxed">
                Discover, upvote, and endorse groundbreaking production apps, research prototypes, and open-source tooling built by Atria Institute of Technology students and alumni.
              </p>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <button
                onClick={() => setIsSubmitModalOpen(true)}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#C7FF4A] text-black font-semibold text-sm hover:bg-[#b8f53b] transition-all shadow-[0_0_20px_rgba(199,255,74,0.25)] hover:scale-[1.02] active:scale-[0.98]"
              >
                <Plus className="w-4 h-4 stroke-[2.5]" />
                Launch Project
              </button>
            </div>
          </div>

          {/* Feedback banner */}
          {feedbackMsg && (
            <div className="mt-6 p-4 rounded-xl bg-[#C7FF4A]/10 border border-[#C7FF4A]/30 text-[#C7FF4A] text-sm flex items-center gap-3 animate-in fade-in slide-in-from-top-2">
              <Sparkles className="w-4 h-4 shrink-0" />
              <span>{feedbackMsg}</span>
            </div>
          )}

          {/* Search and Filters */}
          <div className="mt-8 flex flex-col sm:flex-row gap-4 items-stretch sm:items-center justify-between">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#71717A]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search projects, authors, tech stack..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#141414] border border-[#262626] text-sm text-[#F5F5F5] placeholder-[#71717A] focus:outline-none focus:border-[#C7FF4A] transition-colors"
              />
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto pb-2 sm:pb-0">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                    selectedCategory === cat
                      ? 'bg-[#C7FF4A] text-black font-semibold shadow-sm'
                      : 'bg-[#141414] text-[#A1A1AA] hover:text-white border border-[#262626]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Main Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {filteredProjects.length === 0 ? (
          <div className="text-center py-20 px-4 rounded-2xl bg-[#0C0C0C] border border-[#262626]">
            <Rocket className="w-12 h-12 text-[#71717A] mx-auto mb-4" />
            <h3 className="text-lg font-bold text-white mb-1">No Projects Found</h3>
            <p className="text-sm text-[#A1A1AA] max-w-md mx-auto mb-6">
              No student projects match your current filter or search criteria. Be the first to launch one!
            </p>
            <button
              onClick={() => setIsSubmitModalOpen(true)}
              className="px-4 py-2 rounded-xl bg-[#C7FF4A] text-black font-semibold text-xs hover:bg-[#b8f53b]"
            >
              Submit Your Project
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProjects.map((proj) => {
              const hasUpvoted = proj.upvoted_by.includes(currentUserId);
              return (
                <div
                  key={proj.id}
                  className="group relative flex flex-col justify-between rounded-2xl bg-[#0C0C0C] border border-[#262626] hover:border-[#C7FF4A]/50 transition-all duration-300 p-6 overflow-hidden hover:shadow-[0_8px_30px_rgba(0,0,0,0.8)]"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-4">
                      <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#141414] border border-[#262626] text-xs font-mono text-[#A1A1AA]">
                        {getCategoryIcon(proj.category)}
                        <span>{proj.category}</span>
                      </div>
                      {proj.alumni_endorsed && (
                        <div className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#C7FF4A]/10 border border-[#C7FF4A]/30 text-[11px] font-mono text-[#C7FF4A]">
                          <Award className="w-3 h-3" />
                          <span>ALUMNI ENDORSED</span>
                        </div>
                      )}
                    </div>

                    <h3 className="text-lg font-bold text-white group-hover:text-[#C7FF4A] transition-colors mb-1.5 break-words">
                      {proj.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#A1A1AA] line-clamp-2 mb-4 break-words">
                      {proj.tagline}
                    </p>

                    <div className="flex flex-wrap gap-1.5 mb-6">
                      {proj.tags.map((t, idx) => (
                        <span
                          key={idx}
                          className="px-2 py-0.5 rounded bg-[#141414] border border-[#262626] text-[10px] font-mono text-[#71717A]"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>

                  {proj.alumni_endorsed && proj.endorsed_by && (
                    <div className="mb-5 p-3 rounded-xl bg-[#141414] border border-[#262626] text-xs">
                      <div className="flex items-center gap-2 text-[#C7FF4A] font-semibold text-[11px]">
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                        <span>Endorsed by {proj.endorsed_by}</span>
                      </div>
                    </div>
                  )}

                  <div className="pt-4 border-t border-[#1C1C1C]">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <img
                          src={
                            proj.student_avatar ||
                            'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150'
                          }
                          alt={proj.student_name}
                          className="w-8 h-8 rounded-full border border-[#262626] object-cover shrink-0"
                        />
                        <div className="min-w-0">
                          <div className="text-xs font-medium text-white truncate">{proj.student_name}</div>
                          <div className="text-[10px] text-[#71717A] truncate">{proj.student_department}</div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        {proj.github_url && (
                          <a
                            href={proj.github_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-1.5 rounded-lg bg-[#141414] hover:bg-[#262626] text-[#A1A1AA] hover:text-white transition-colors"
                            title="View Repository"
                          >
                            <GitBranch className="w-4 h-4" />
                          </a>
                        )}
                        {proj.demo_url && (
                          <a
                            href={proj.demo_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-1.5 rounded-lg bg-[#141414] hover:bg-[#262626] text-[#A1A1AA] hover:text-white transition-colors"
                            title="Open Live Preview"
                          >
                            <ExternalLink className="w-4 h-4" />
                          </a>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <button
                        onClick={() => handleUpvote(proj.id)}
                        className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl border text-xs font-semibold transition-all active:scale-95 ${
                          hasUpvoted
                            ? 'bg-[#C7FF4A]/15 border-[#C7FF4A] text-[#C7FF4A]'
                            : 'bg-[#141414] hover:bg-[#1C1C1C] border-[#262626] hover:border-[#C7FF4A]/40 text-white'
                        }`}
                      >
                        <ThumbsUp className="w-3.5 h-3.5 text-[#C7FF4A]" />
                        <span>Upvote ({proj.upvotes})</span>
                      </button>

                      <button
                        onClick={() => handleEndorse(proj.id)}
                        className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-[#141414] hover:bg-[#1C1C1C] border border-[#262626] hover:border-[#C7FF4A]/40 text-xs font-semibold text-[#A1A1AA] hover:text-[#C7FF4A] transition-all"
                      >
                        <Award className="w-3.5 h-3.5" />
                        <span>{proj.alumni_endorsed ? 'Endorsed' : 'Endorse'}</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Submission Modal */}
      {isSubmitModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="relative w-full max-w-lg rounded-2xl bg-[#0C0C0C] border border-[#262626] p-6 sm:p-8 shadow-2xl max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setIsSubmitModalOpen(false)}
              className="absolute top-5 right-5 p-2 rounded-lg bg-[#141414] text-[#A1A1AA] hover:text-white border border-[#262626]"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="mb-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#141414] border border-[#262626] text-xs font-mono text-[#C7FF4A] mb-2">
                <Rocket className="w-3.5 h-3.5" />
                <span>LAUNCH YOUR WORK</span>
              </div>
              <h2 className="text-xl font-bold text-white">Showcase Atria Project</h2>
              <p className="text-xs text-[#A1A1AA] mt-1">
                Broadcast your capstone or side-project to Atria alumni, engineering mentors, and tech recruiters.
              </p>
            </div>

            <form onSubmit={handleSubmitProject} className="space-y-4">
              <div>
                <label className="block text-xs font-mono text-[#A1A1AA] mb-1">PROJECT TITLE *</label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. VortexDB, SentinelAI, CampusFlow"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#141414] border border-[#262626] text-sm text-white placeholder-[#71717A] focus:outline-none focus:border-[#C7FF4A]"
                />
              </div>

              <div>
                <label className="block text-xs font-mono text-[#A1A1AA] mb-1">ELEVATOR PITCH / TAGLINE *</label>
                <input
                  type="text"
                  required
                  value={newTagline}
                  onChange={(e) => setNewTagline(e.target.value)}
                  placeholder="One sentence describing what it solves"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#141414] border border-[#262626] text-sm text-white placeholder-[#71717A] focus:outline-none focus:border-[#C7FF4A]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-mono text-[#A1A1AA] mb-1">CATEGORY</label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value as StudentProject['category'])}
                    className="w-full px-3 py-2.5 rounded-xl bg-[#141414] border border-[#262626] text-xs text-white focus:outline-none focus:border-[#C7FF4A]"
                  >
                    <option value="AI & ML">AI &amp; ML</option>
                    <option value="Web">Web</option>
                    <option value="Cloud & Systems">Cloud &amp; Systems</option>
                    <option value="Cybersecurity">Cybersecurity</option>
                    <option value="Mobile">Mobile</option>
                    <option value="Hardware & IoT">Hardware &amp; IoT</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-mono text-[#A1A1AA] mb-1">TECH TAGS (COMMA SEPARATED)</label>
                  <input
                    type="text"
                    value={newTags}
                    onChange={(e) => setNewTags(e.target.value)}
                    placeholder="Go, Docker, React"
                    className="w-full px-3 py-2.5 rounded-xl bg-[#141414] border border-[#262626] text-xs text-white placeholder-[#71717A] focus:outline-none focus:border-[#C7FF4A]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-mono text-[#A1A1AA] mb-1">GITHUB REPO URL</label>
                  <input
                    type="url"
                    value={newGithubUrl}
                    onChange={(e) => setNewGithubUrl(e.target.value)}
                    placeholder="https://github.com/..."
                    className="w-full px-3 py-2.5 rounded-xl bg-[#141414] border border-[#262626] text-xs text-white placeholder-[#71717A] focus:outline-none focus:border-[#C7FF4A]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono text-[#A1A1AA] mb-1">LIVE DEMO URL (OPTIONAL)</label>
                  <input
                    type="url"
                    value={newDemoUrl}
                    onChange={(e) => setNewDemoUrl(e.target.value)}
                    placeholder="https://myproject.app"
                    className="w-full px-3 py-2.5 rounded-xl bg-[#141414] border border-[#262626] text-xs text-white placeholder-[#71717A] focus:outline-none focus:border-[#C7FF4A]"
                  />
                </div>
              </div>

              <div className="pt-4 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsSubmitModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-[#141414] border border-[#262626] text-xs font-medium text-[#A1A1AA] hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-[#C7FF4A] text-black font-semibold text-xs hover:bg-[#b8f53b] transition-all"
                >
                  Publish to Showcase
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
