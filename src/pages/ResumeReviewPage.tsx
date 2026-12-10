import React, { useState } from 'react';
import {
  FileText,
  Upload,
  CheckCircle2,
  Clock,
  Star,
  ExternalLink,
  MessageSquare,
  Sparkles,
  Award,
  ChevronRight,
  ShieldCheck,
  Zap,
  AlertCircle,
  Search,
  ArrowRight,
  Copy,
  Check,
  Target,
  RefreshCw,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { demoStore } from '../services/demoStore';
import { ResumeReview } from '../types/database';
import { backendApi, ResumeAtsResult } from '../services/apiClient';

export const ResumeReviewPage: React.FC = () => {
  const { user, profile, role } = useAuth();
  const state = demoStore.getState();

  // Mode: ATS Tailor & Scanner vs Alumni Review Desk
  const [activeTab, setActiveTab] = useState<'ats-tailor' | 'peer-reviews'>('ats-tailor');

  // ATS Scanner state
  const [targetJobDesc, setTargetJobDesc] = useState<string>(
    `We are looking for a Senior / Staff Software Engineer to build high-throughput distributed systems in Go / Rust / TypeScript. Experience with Kubernetes, Kafka event streaming, PostgreSQL partitioning, gRPC, and microservice reliability (SLOs/SLAs) is strongly preferred. Familiarity with AWS/GCP and Redis caching required.`
  );
  const [resumeText, setResumeText] = useState<string>(
    `• Engineered microservices using Go and PostgreSQL handling 2.4M requests daily.\n• Deployed containerized applications to AWS EKS with Terraform.\n• Built Redis caching layer reducing API response time from 340ms to 45ms.\n• Managed team code reviews and continuous integration via GitHub Actions.`
  );
  const [atsMatchScore, setAtsMatchScore] = useState<number | null>(null);
  const [foundKeywords, setFoundKeywords] = useState<string[]>([]);
  const [missingKeywords, setMissingKeywords] = useState<string[]>([]);
  const [isScanning, setIsScanning] = useState(false);

  // Google XYZ Bullet Rewriter
  const [rawBullet, setRawBullet] = useState(
    'Worked on Redis caching to make the backend run faster for customers.'
  );
  const [tailoredBullet, setTailoredBullet] = useState<string | null>(null);
  const [copiedBullet, setCopiedBullet] = useState(false);

  // Submission modal state
  const [isSubmitModalOpen, setIsSubmitModalOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [targetRole, setTargetRole] = useState('');
  const [resumeUrl, setResumeUrl] = useState('');
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Mentor Reviewing modal state
  const [activeReviewItem, setActiveReviewItem] = useState<ResumeReview | null>(null);
  const [feedbackText, setFeedbackText] = useState('');
  const [impactScore, setImpactScore] = useState(4);
  const [formatScore, setFormatScore] = useState(4);
  const [depthScore, setDepthScore] = useState(4);
  const [relevanceScore, setRelevanceScore] = useState(4);
  const [isSavingReview, setIsSavingReview] = useState(false);

  const resumes = state.resumes || [];

  const handleRunAtsScan = async () => {
    if (!targetJobDesc.trim() || !resumeText.trim()) {
      alert('Please enter both the Job Description and your Resume text.');
      return;
    }
    setIsScanning(true);
    try {
      const result = await backendApi.evaluateResumeAts(
        targetJobDesc.slice(0, 160),
        resumeText
      );
      setFoundKeywords(result.foundKeywords || []);
      setMissingKeywords(result.missingKeywords || []);
      setAtsMatchScore(result.overallAts);
    } catch (err: any) {
      alert('ATS Analyzer Error: ' + err.message);
    } finally {
      setIsScanning(false);
    }
  };

  const [isRewritingBullet, setIsRewritingBullet] = useState(false);

  const handleRewriteBullet = async () => {
    if (!rawBullet.trim()) return;
    setIsRewritingBullet(true);
    try {
      const res = await backendApi.rewriteResumeBullet(
        rawBullet.trim(),
        targetJobDesc.trim().slice(0, 100) || 'Software Engineer'
      );
      setTailoredBullet(`${res.rewritten}\n\nCoach Note (${res.source || 'xyz'}): ${res.tip}`);
    } catch (err: any) {
      setTailoredBullet(`Error transforming bullet: ${err?.message || 'Service unavailable'}`);
    } finally {
      setIsRewritingBullet(false);
    }
  };

  const handleStudentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setIsSubmitting(true);
    demoStore.submitResume({
      student_id: user.id,
      title,
      target_role: targetRole,
      resume_url: resumeUrl,
      notes: notes + (atsMatchScore ? ` [Pre-scan ATS Score: ${atsMatchScore}%]` : ''),
    });

    setIsSubmitting(false);
    setIsSubmitModalOpen(false);
    setTitle('');
    setTargetRole('');
    setResumeUrl('');
    setNotes('');
  };

  const handleMentorSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeReviewItem || !user) return;

    setIsSavingReview(true);
    const overall = Math.round((impactScore + formatScore + depthScore + relevanceScore) / 4);

    demoStore.reviewResume(activeReviewItem.id, user.id, feedbackText, overall, {
      impact_metrics: impactScore,
      formatting_clarity: formatScore,
      technical_depth: depthScore,
      role_relevance: relevanceScore,
    });

    setIsSavingReview(false);
    setActiveReviewItem(null);
    setFeedbackText('');
  };

  return (
    <div className="min-h-screen bg-[#050505] text-[#F5F5F5] pb-24 overflow-x-hidden selection:bg-[#C7FF4A] selection:text-black">
      {/* Hero Header */}
      <div className="border-b border-[#262626] bg-[#0C0C0C]/80 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#141414] border border-[#262626] text-xs font-mono text-[#C7FF4A] mb-3">
                <Target className="w-3.5 h-3.5" />
                <span>AI RESUME ATS MATCHER &amp; ALUMNI CLINIC • ATRIA CAREER HUB</span>
              </div>
              <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-white mb-2">
                Resume ATS &amp; <span className="text-[#C7FF4A]">Keyword Optimizer</span>
              </h1>
              <p className="text-xs sm:text-sm text-[#A1A1AA] max-w-2xl leading-relaxed">
                Scan your resume against any target Job Description, fix keyword gaps before submitting, and request line-by-line alumni peer reviews.
              </p>
            </div>

            {/* Tab Switcher */}
            <div className="flex items-center bg-[#141414] p-1.5 rounded-xl border border-[#262626] self-start md:self-auto">
              <button
                onClick={() => setActiveTab('ats-tailor')}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                  activeTab === 'ats-tailor'
                    ? 'bg-[#C7FF4A] text-black shadow-sm'
                    : 'text-[#A1A1AA] hover:text-white'
                }`}
              >
                <Zap className="w-3.5 h-3.5" />
                <span>AI ATS Scanner</span>
              </button>
              <button
                onClick={() => setActiveTab('peer-reviews')}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                  activeTab === 'peer-reviews'
                    ? 'bg-[#C7FF4A] text-black shadow-sm'
                    : 'text-[#A1A1AA] hover:text-white'
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Alumni Reviews ({resumes.length})</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'ats-tailor' ? (
          /* ==================== AI ATS SCANNER & TAILOR ==================== */
          <div className="space-y-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left Column: Target JD & Resume Input (7 cols) */}
              <div className="lg:col-span-7 space-y-5">
                {/* Job Description Input */}
                <div className="p-5 rounded-2xl bg-[#0C0C0C] border border-[#262626]">
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-xs font-mono text-[#C7FF4A] flex items-center gap-1.5">
                      <Target className="w-3.5 h-3.5" />
                      <span>TARGET JOB DESCRIPTION (PASTE REQUIREMENTS)</span>
                    </label>
                  </div>
                  <textarea
                    rows={5}
                    value={targetJobDesc}
                    onChange={(e) => setTargetJobDesc(e.target.value)}
                    placeholder="Paste the job posting requirements, stack, and responsibilities here..."
                    className="w-full p-3.5 rounded-xl bg-[#141414] border border-[#262626] text-xs text-white placeholder-[#71717A] font-mono leading-relaxed focus:outline-none focus:border-[#C7FF4A] resize-none"
                  />
                </div>

                {/* Resume Bullets Input */}
                <div className="p-5 rounded-2xl bg-[#0C0C0C] border border-[#262626]">
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-xs font-mono text-white flex items-center gap-1.5">
                      <FileText className="w-3.5 h-3.5 text-cyan-400" />
                      <span>YOUR RESUME CONTENT / BULLETS</span>
                    </label>
                  </div>
                  <textarea
                    rows={6}
                    value={resumeText}
                    onChange={(e) => setResumeText(e.target.value)}
                    placeholder="Paste your resume bullet points, project descriptions, or skills section..."
                    className="w-full p-3.5 rounded-xl bg-[#141414] border border-[#262626] text-xs text-white placeholder-[#71717A] font-mono leading-relaxed focus:outline-none focus:border-[#C7FF4A] resize-none"
                  />

                  {/* Scan Trigger */}
                  <div className="mt-4 flex items-center justify-between">
                    <span className="text-[11px] text-[#71717A] font-mono">
                      Parses hard technical skills, action verbs &amp; cloud stacks
                    </span>
                    <button
                      onClick={handleRunAtsScan}
                      disabled={isScanning}
                      className="px-5 py-2.5 rounded-xl bg-[#C7FF4A] text-black font-semibold text-xs hover:bg-[#b8f53b] transition-all flex items-center gap-2 shadow-[0_0_20px_rgba(199,255,74,0.25)] active:scale-95 disabled:opacity-50"
                    >
                      {isScanning ? (
                        <div className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" />
                      ) : (
                        <Zap className="w-3.5 h-3.5" />
                      )}
                      <span>{isScanning ? 'Analyzing ATS Match...' : 'Calculate ATS Match'}</span>
                    </button>
                  </div>
                </div>

                {/* Google XYZ Formula Rewriter Tool */}
                <div className="p-6 rounded-2xl bg-[#0C0C0C] border border-[#262626]">
                  <div className="flex items-center gap-2 mb-2">
                    <Sparkles className="w-4 h-4 text-[#C7FF4A]" />
                    <h3 className="text-sm font-bold text-white">Google XYZ Bullet Point Transformer</h3>
                  </div>
                  <p className="text-xs text-[#A1A1AA] mb-4">
                    Transform passive statements into elite Google-standard bullets: <span className="text-white font-mono font-medium">"Accomplished [X] as measured by [Y], by doing [Z]"</span>.
                  </p>

                  <div className="space-y-3">
                    <input
                      type="text"
                      value={rawBullet}
                      onChange={(e) => setRawBullet(e.target.value)}
                      placeholder="e.g. Worked on Redis caching to make the backend run faster"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#141414] border border-[#262626] text-xs text-white placeholder-[#71717A] focus:outline-none focus:border-[#C7FF4A]"
                    />

                    <button
                      onClick={() => void handleRewriteBullet()}
                      disabled={isRewritingBullet || !rawBullet.trim()}
                      className="px-4 py-2 rounded-xl bg-[#141414] hover:bg-[#1C1C1C] disabled:opacity-50 border border-[#262626] hover:border-[#C7FF4A]/40 text-xs font-semibold text-white transition-all flex items-center gap-1.5 cursor-pointer"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-[#C7FF4A]" />
                      <span>{isRewritingBullet ? 'Rewriting Bullet...' : 'Rewrite with Metric-Driven Impact'}</span>
                    </button>

                    {tailoredBullet && (
                      <div className="p-4 rounded-xl bg-[#141414] border border-[#C7FF4A]/30 text-xs space-y-2 mt-2 animate-in fade-in">
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-[#C7FF4A] text-[11px] font-semibold">
                            OPTIMIZED GOOGLE XYZ BULLET:
                          </span>
                          <button
                            onClick={() => {
                              navigator.clipboard.writeText(tailoredBullet);
                              setCopiedBullet(true);
                              setTimeout(() => setCopiedBullet(false), 2000);
                            }}
                            className="p-1 rounded text-[#71717A] hover:text-white"
                            title="Copy to clipboard"
                          >
                            {copiedBullet ? (
                              <Check className="w-3.5 h-3.5 text-[#C7FF4A]" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </div>
                        <p className="text-white font-mono leading-relaxed">{tailoredBullet}</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Right Column: ATS Match Gauge & Keyword Breakdown (5 cols) */}
              <div className="lg:col-span-5 space-y-5">
                <div className="p-6 rounded-2xl bg-[#0C0C0C] border border-[#262626]">
                  <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-[#C7FF4A]" />
                    <span>ATS Readiness Analysis</span>
                  </h3>

                  {atsMatchScore !== null ? (
                    <div className="space-y-5 animate-in fade-in">
                      {/* Gauge */}
                      <div className="p-5 rounded-xl bg-[#141414] border border-[#262626] text-center">
                        <div className="text-5xl font-black text-[#C7FF4A] font-mono mb-1">
                          {atsMatchScore}%
                        </div>
                        <div className="text-xs font-semibold text-white uppercase tracking-wider">
                          {atsMatchScore >= 80 ? 'EXCELLENT MATCH (ATS PASS)' : 'NEEDS KEYWORD POLISH'}
                        </div>
                        <p className="text-[11px] text-[#A1A1AA] mt-1">
                          Matches {foundKeywords.length} critical skills from the job description.
                        </p>
                      </div>

                      {/* Found Keywords */}
                      <div className="p-4 rounded-xl bg-[#141414] border border-[#262626]">
                        <div className="flex items-center gap-1.5 text-xs font-bold text-white mb-2">
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#C7FF4A]" />
                          <span>Matching Tech Keywords Detected ({foundKeywords.length})</span>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {foundKeywords.map((kw, i) => (
                            <span
                              key={i}
                              className="px-2 py-0.5 rounded bg-[#C7FF4A]/10 border border-[#C7FF4A]/30 text-[#C7FF4A] text-[11px] font-mono font-medium"
                            >
                              ✓ {kw}
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* Missing Keywords */}
                      {missingKeywords.length > 0 && (
                        <div className="p-4 rounded-xl bg-[#141414] border border-amber-500/20">
                          <div className="flex items-center gap-1.5 text-xs font-bold text-amber-400 mb-2">
                            <AlertCircle className="w-3.5 h-3.5" />
                            <span>Missing High-Impact Keywords ({missingKeywords.length})</span>
                          </div>
                          <p className="text-[11px] text-[#A1A1AA] mb-3">
                            ATS screening bots look for these exact terms. Consider adding them to your experience:
                          </p>
                          <div className="flex flex-wrap gap-1.5">
                            {missingKeywords.map((kw, i) => (
                              <span
                                key={i}
                                className="px-2 py-0.5 rounded bg-amber-500/10 border border-amber-500/30 text-amber-300 text-[11px] font-mono"
                              >
                                + {kw}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      <button
                        onClick={() => setIsSubmitModalOpen(true)}
                        className="w-full py-2.5 rounded-xl bg-[#C7FF4A] text-black font-semibold text-xs hover:bg-[#b8f53b] transition-all"
                      >
                        Submit to Alumni for Line-by-Line Review
                      </button>
                    </div>
                  ) : (
                    <div className="py-16 text-center text-[#71717A] space-y-2">
                      <Target className="w-10 h-10 mx-auto text-[#383838]" />
                      <p className="text-xs max-w-xs mx-auto">
                        Click "Calculate ATS Match" to check keyword frequency, ATS pass probability, and missing stack components.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* ==================== ALUMNI PEER REVIEW DESK ==================== */
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <div>
                <h2 className="text-lg font-bold text-white">Alumni Peer Reviews</h2>
                <p className="text-xs text-[#71717A]">
                  Real reviews and line-by-line critiques from verified engineering alumni.
                </p>
              </div>
              <button
                onClick={() => setIsSubmitModalOpen(true)}
                className="px-4 py-2 rounded-xl bg-[#C7FF4A] text-black font-semibold text-xs hover:bg-[#b8f53b]"
              >
                Submit Resume
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {resumes.map((item) => {
                const student = state.profiles.find((p) => p.id === item.student_id);
                const mentor = state.profiles.find((p) => p.id === item.mentor_id);
                const mentorDetails = state.mentorProfiles.find((m) => m.profile_id === item.mentor_id);

                return (
                  <div
                    key={item.id}
                    className="bg-[#0C0C0C] rounded-2xl border border-[#262626] p-6 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3 mb-2">
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <span
                              className={`px-2 py-0.5 rounded text-[10px] font-mono ${
                                item.status === 'reviewed'
                                  ? 'bg-[#C7FF4A]/10 text-[#C7FF4A] border border-[#C7FF4A]/30'
                                  : 'bg-amber-500/10 text-amber-400 border border-amber-500/30'
                              }`}
                            >
                              {item.status === 'reviewed' ? 'REVIEWED ✓' : 'PENDING REVIEW'}
                            </span>
                          </div>
                          <h3 className="font-bold text-white text-base">{item.title}</h3>
                          <p className="text-xs font-mono text-[#C7FF4A] mt-0.5">
                            Target: {item.target_role}
                          </p>
                        </div>

                        <a
                          href={item.resume_url}
                          target="_blank"
                          rel="noreferrer"
                          className="p-2 rounded-lg bg-[#141414] hover:bg-[#1C1C1C] text-[#A1A1AA] hover:text-white transition-colors"
                          title="Open Resume Document"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </a>
                      </div>

                      <div className="flex items-center gap-2 text-xs text-[#71717A] mb-3">
                        <span>Submitted by {student?.full_name}</span>
                        <span>•</span>
                        <span>{new Date(item.created_at).toLocaleDateString()}</span>
                      </div>

                      {item.notes && (
                        <p className="text-xs text-[#A1A1AA] italic bg-[#141414] p-2.5 rounded-xl border border-[#262626] mb-4">
                          "{item.notes}"
                        </p>
                      )}

                      {item.status !== 'reviewed' && (role === 'mentor' || role === 'admin') && (
                        <button
                          type="button"
                          onClick={() => setActiveReviewItem(item)}
                          className="w-full mb-3 py-2 rounded-xl bg-[#C7FF4A] text-[#09090B] text-xs font-semibold hover:bg-[#d2ff6e] transition-colors cursor-pointer"
                        >
                          Grade &amp; Write Alumni Review
                        </button>
                      )}

                      {/* Feedback Section if Reviewed */}
                      {item.status === 'reviewed' && (
                        <div className="mt-4 pt-4 border-t border-[#1C1C1C] space-y-3">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <img
                                src={
                                  mentor?.avatar_path ||
                                  'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150'
                                }
                                alt="Mentor"
                                className="w-7 h-7 rounded-full object-cover border border-[#262626]"
                              />
                              <div className="text-xs">
                                <span className="font-bold text-white">{mentor?.full_name}</span>
                                <span className="text-[10px] text-[#71717A] block">
                                  {mentorDetails?.designation} @ {mentorDetails?.current_company}
                                </span>
                              </div>
                            </div>

                            <div className="flex items-center gap-1 text-amber-400 font-bold text-xs">
                              <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                              <span>{item.rating || 5}/5 Score</span>
                            </div>
                          </div>

                          {/* Rubric Breakdown */}
                          {item.rubric && (
                            <div className="grid grid-cols-2 gap-2 text-[11px] bg-[#141414] p-2.5 rounded-xl border border-[#262626]">
                              <div>
                                <span className="text-[#71717A]">Impact &amp; Metrics:</span>{' '}
                                <span className="font-bold text-white">{item.rubric.impact_metrics}/5</span>
                              </div>
                              <div>
                                <span className="text-[#71717A]">Formatting:</span>{' '}
                                <span className="font-bold text-white">{item.rubric.formatting_clarity}/5</span>
                              </div>
                              <div>
                                <span className="text-[#71717A]">Technical Depth:</span>{' '}
                                <span className="font-bold text-white">{item.rubric.technical_depth}/5</span>
                              </div>
                              <div>
                                <span className="text-[#71717A]">Role Alignment:</span>{' '}
                                <span className="font-bold text-white">{item.rubric.role_relevance}/5</span>
                              </div>
                            </div>
                          )}

                          <p className="text-xs text-[#A1A1AA] leading-relaxed whitespace-pre-line bg-[#141414] p-3 rounded-xl border border-[#262626]">
                            {item.feedback_text}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Submission Modal */}
      {isSubmitModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="relative w-full max-w-lg rounded-2xl bg-[#0C0C0C] border border-[#262626] p-6 sm:p-8 shadow-2xl">
            <h2 className="text-xl font-bold text-white mb-1">Submit Resume to Alumni Desk</h2>
            <p className="text-xs text-[#A1A1AA] mb-4">
              Your resume will be routed to verified Atria alumni in your target engineering domain.
            </p>

            <form onSubmit={handleStudentSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-mono text-[#A1A1AA] mb-1">RESUME / PROFILE TITLE *</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. SDE-1 Backend Resume (Go/Distributed)"
                  className="w-full px-3.5 py-2 rounded-xl bg-[#141414] border border-[#262626] text-xs text-white focus:outline-none focus:border-[#C7FF4A]"
                />
              </div>

              <div>
                <label className="block text-xs font-mono text-[#A1A1AA] mb-1">TARGET ROLE *</label>
                <input
                  type="text"
                  required
                  value={targetRole}
                  onChange={(e) => setTargetRole(e.target.value)}
                  placeholder="e.g. Software Engineer (L3) @ Google"
                  className="w-full px-3.5 py-2 rounded-xl bg-[#141414] border border-[#262626] text-xs text-white focus:outline-none focus:border-[#C7FF4A]"
                />
              </div>

              <div>
                <label className="block text-xs font-mono text-[#A1A1AA] mb-1">PUBLIC RESUME URL (GOOGLE DRIVE / NOTION) *</label>
                <input
                  type="url"
                  required
                  value={resumeUrl}
                  onChange={(e) => setResumeUrl(e.target.value)}
                  placeholder="https://drive.google.com/file/d/..."
                  className="w-full px-3.5 py-2 rounded-xl bg-[#141414] border border-[#262626] text-xs text-white focus:outline-none focus:border-[#C7FF4A]"
                />
              </div>

              <div>
                <label className="block text-xs font-mono text-[#A1A1AA] mb-1">SPECIFIC QUESTIONS FOR ALUMNI (OPTIONAL)</label>
                <textarea
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Ask about project bullets, format, or whether this aligns with team hiring bars..."
                  className="w-full px-3.5 py-2 rounded-xl bg-[#141414] border border-[#262626] text-xs text-white focus:outline-none focus:border-[#C7FF4A] resize-none"
                />
              </div>

              <div className="pt-3 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsSubmitModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-[#141414] border border-[#262626] text-xs text-[#A1A1AA]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2 rounded-xl bg-[#C7FF4A] text-black font-semibold text-xs hover:bg-[#b8f53b]"
                >
                  Submit for Review
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Mentor Grading Modal */}
      {activeReviewItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="relative w-full max-w-lg rounded-2xl surface-panel p-6 sm:p-8 shadow-2xl space-y-4">
            <h2 className="text-lg font-bold">Grade Resume: {activeReviewItem.title}</h2>
            <p className="text-xs text-zinc-400">Target Role: {activeReviewItem.target_role}</p>

            <form onSubmit={handleMentorSubmitReview} className="space-y-4">
              <div className="grid grid-cols-2 gap-3 text-xs">
                {[
                  { label: 'Impact Metrics (1-5)', val: impactScore, set: setImpactScore },
                  { label: 'Formatting Clarity (1-5)', val: formatScore, set: setFormatScore },
                  { label: 'Technical Depth (1-5)', val: depthScore, set: setDepthScore },
                  { label: 'Role Relevance (1-5)', val: relevanceScore, set: setRelevanceScore },
                ].map((f) => (
                  <label key={f.label} className="block space-y-1">
                    <span className="font-mono text-[10px] text-zinc-400">{f.label}</span>
                    <input
                      type="number"
                      min={1}
                      max={5}
                      value={f.val}
                      onChange={(e) => f.set(Number(e.target.value))}
                      className="w-full px-3 py-1.5 rounded-lg surface-inset text-xs"
                    />
                  </label>
                ))}
              </div>

              <div>
                <label className="block text-[10px] font-mono text-zinc-400 mb-1">MENTOR FEEDBACK *</label>
                <textarea
                  rows={4}
                  required
                  value={feedbackText}
                  onChange={(e) => setFeedbackText(e.target.value)}
                  placeholder="Provide concrete, line-by-line suggestions..."
                  className="w-full px-3 py-2 rounded-xl surface-inset text-xs resize-none"
                />
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setActiveReviewItem(null)}
                  className="px-4 py-2 rounded-lg surface-inset text-xs cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSavingReview}
                  className="px-4 py-2 rounded-lg bg-[#C7FF4A] text-[#09090B] text-xs font-semibold cursor-pointer"
                >
                  Publish Review
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
