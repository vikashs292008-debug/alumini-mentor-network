import React, { useState, useMemo } from 'react';
import {
  Briefcase,
  Search,
  Filter,
  MapPin,
  Building2,
  Clock,
  Bookmark,
  ExternalLink,
  Plus,
  CheckCircle2,
  Sparkles,
  Send,
  FileText,
  UserCheck,
  Kanban,
  ArrowRight,
  ArrowLeft,
  Trash2,
  Calendar,
  DollarSign,
  TrendingUp,
  Check,
} from 'lucide-react';
import { Button } from '../components/common/Button';
import { Badge } from '../components/common/Badge';
import { Modal } from '../components/common/Modal';
import { EmptyState } from '../components/common/EmptyState';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { demoStore } from '../services/demoStore';
import { Opportunity, OpportunityType, WorkMode, JobApplicationTracker, ApplicationStage } from '../types/database';

export const OpportunitiesPage: React.FC = () => {
  const { user, profile, role } = useAuth();
  const toast = useToast();
  const state = demoStore.getState();

  const [viewMode, setViewMode] = useState<'browse' | 'tracker'>('browse');

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState<string>('all');
  const [selectedMode, setSelectedMode] = useState<string>('all');

  // Post opportunity modal
  const [isPostModalOpen, setIsPostModalOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [company, setCompany] = useState('');
  const [oppType, setOppType] = useState<OpportunityType>('internship');
  const [location, setLocation] = useState('');
  const [workMode, setWorkMode] = useState<WorkMode>('hybrid');
  const [skills, setSkills] = useState('React, TypeScript, Node.js');
  const [appUrl, setAppUrl] = useState('https://careers.google.com');
  const [description, setDescription] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [postSuccess, setPostSuccess] = useState(false);

  // Ask for referral state
  const [isReferralModalOpen, setIsReferralModalOpen] = useState(false);
  const [targetOpp, setTargetOpp] = useState<Opportunity | null>(null);
  const [referralNote, setReferralNote] = useState('');
  const [selectedResumeUrl, setSelectedResumeUrl] = useState('');
  const [isSubmittingReferral, setIsSubmittingReferral] = useState(false);

  // New Application Tracker Modal State
  const [isAddAppModalOpen, setIsAddAppModalOpen] = useState(false);
  const [appCompany, setAppCompany] = useState('');
  const [appPosition, setAppPosition] = useState('');
  const [appStage, setAppStage] = useState<ApplicationStage>('applied');
  const [appLocation, setAppLocation] = useState('Remote');
  const [appSalary, setAppSalary] = useState('');
  const [appNotes, setAppNotes] = useState('');
  const [appAppliedDate, setAppAppliedDate] = useState(new Date().toISOString().slice(0, 10));
  const [appInterviewDate, setAppInterviewDate] = useState('');

  // User Applications
  const myApplications = useMemo(() => {
    return (state.applications || []).filter((a) => a.user_id === user?.id);
  }, [state.applications, user?.id]);

  const handleOpenReferralModal = (opp: Opportunity) => {
    setTargetOpp(opp);
    const poster = state.profiles.find((p) => p.id === opp.posted_by);
    const candidateResumes = state.resumes.filter((r) => r.student_id === user?.id);
    if (candidateResumes.length > 0) {
      setSelectedResumeUrl(candidateResumes[0].resume_url);
    } else {
      setSelectedResumeUrl('');
    }

    setReferralNote(
      `Hi ${poster?.full_name || 'Alum'},\n\nI am currently a student at Atria studying ${profile?.department || 'Computer Science'} (Class of ${profile?.graduation_year || '2026'}). I am very interested in the ${opp.title} opportunity at ${opp.company}. My core background includes ${opp.required_skills.slice(0, 3).join(', ')}. Would you be open to reviewing my profile for an internal referral? Thank you so much for your guidance!`
    );
    setIsReferralModalOpen(true);
  };

  const handleSendReferralRequest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !targetOpp || !targetOpp.posted_by) return;

    setIsSubmittingReferral(true);
    const poster = state.profiles.find((p) => p.id === targetOpp.posted_by);
    const conv = demoStore.getOrCreateConversation(user.id, targetOpp.posted_by);

    const messageText = `💼 **INTERNAL REFERRAL REQUEST**\n**Position:** ${targetOpp.title} @ ${targetOpp.company}\n\n${referralNote}\n\n📎 **Attached Resume / Portfolio:** ${selectedResumeUrl}`;

    demoStore.sendMessage(conv.id, user.id, messageText);

    setTimeout(() => {
      setIsSubmittingReferral(false);
      setIsReferralModalOpen(false);
      toast.celebrate(`Referral request sent to ${poster?.full_name || 'Alum'}! Check your Messages tab for updates.`);
    }, 600);
  };

  // Compatibility score calculation
  const getMatchScore = (opp: Opportunity) => {
    if (!profile) return 85;
    const userText = `${profile.department || ''} ${profile.headline || ''} ${profile.bio || ''}`.toLowerCase();
    let matches = 0;
    for (const s of opp.required_skills) {
      if (userText.includes(s.toLowerCase())) matches++;
    }
    if (opp.required_skills.length === 0) return 90;
    return Math.min(99, Math.max(74, Math.round((matches / opp.required_skills.length) * 100)));
  };

  // Add opp directly to pipeline
  const handleAddToPipeline = (opp: Opportunity) => {
    if (!user) {
      toast.error('Please log in to track applications in your pipeline.', 'Sign In Required');
      return;
    }
    const alreadyTracked = myApplications.some((a) => a.company === opp.company && a.position === opp.title);
    if (alreadyTracked) {
      toast.info(`Already tracking ${opp.title} at ${opp.company}.`, 'In Pipeline');
      return;
    }
    demoStore.addApplication({
      user_id: user.id,
      opportunity_id: opp.id,
      company: opp.company,
      position: opp.title,
      stage: 'applied',
      location: opp.location,
      notes: `Alumni-posted role from ${opp.company}`,
    });
    toast.celebrate(`Added ${opp.title} to your Application Pipeline!`);
  };

  // Filtered approved opportunities
  const filteredOpportunities = useMemo(() => {
    return state.opportunities
      .filter((o) => o.moderation_status === 'approved' || o.posted_by === user?.id)
      .filter((o) => {
        const matchesSearch =
          searchTerm === '' ||
          o.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
          o.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
          o.required_skills.some((s) => s.toLowerCase().includes(searchTerm.toLowerCase()));

        const matchesType = selectedType === 'all' || o.opportunity_type === selectedType;
        const matchesMode = selectedMode === 'all' || o.work_mode === selectedMode;

        return matchesSearch && matchesType && matchesMode;
      });
  }, [state.opportunities, user?.id, searchTerm, selectedType, selectedMode]);

  const handleToggleSave = (oppId: string) => {
    if (user) {
      demoStore.toggleSaveOpportunity(user.id, oppId);
    }
  };

  const handleCreateOpportunity = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setIsSubmitting(true);
    demoStore.addOpportunity({
      posted_by: user.id,
      title,
      company,
      description,
      opportunity_type: oppType,
      location: location || 'Remote',
      work_mode: workMode,
      required_skills: skills.split(',').map((s) => s.trim()).filter(Boolean),
      application_url: appUrl,
      moderation_status: role === 'admin' ? 'approved' : 'pending',
    });

    setIsSubmitting(false);
    setPostSuccess(true);
    setTimeout(() => {
      setIsPostModalOpen(false);
      setPostSuccess(false);
      setTitle('');
      setCompany('');
      setDescription('');
    }, 1500);
  };

  const handleCreateApplication = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    demoStore.addApplication({
      user_id: user.id,
      company: appCompany,
      position: appPosition,
      stage: appStage,
      location: appLocation,
      salary: appSalary,
      notes: appNotes,
      applied_date: appAppliedDate,
      interview_date: appInterviewDate,
    });
    setIsAddAppModalOpen(false);
    setAppCompany('');
    setAppPosition('');
    setAppSalary('');
    setAppNotes('');
    toast.celebrate('Application added to your pipeline!');
  };

  // Pipeline stages definition
  const STAGES: { key: ApplicationStage; label: string; color: string; badgeVariant: 'neutral' | 'info' | 'warning' | 'success' }[] = [
    { key: 'saved', label: 'Shortlisted', color: 'border-[#262626] bg-[#050505]', badgeVariant: 'neutral' },
    { key: 'applied', label: 'Applied', color: 'border-cyan-500/30 bg-cyan-500/5', badgeVariant: 'info' },
    { key: 'interviewing', label: 'Interviewing', color: 'border-amber-500/30 bg-amber-500/5', badgeVariant: 'warning' },
    { key: 'offered', label: 'Offer Received 🎉', color: 'border-emerald-500/30 bg-emerald-500/5', badgeVariant: 'success' },
  ];

  const advanceStage = (id: string, current: ApplicationStage) => {
    const order: ApplicationStage[] = ['saved', 'applied', 'interviewing', 'offered'];
    const idx = order.indexOf(current);
    if (idx < order.length - 1) {
      demoStore.updateApplicationStage(id, order[idx + 1]);
    }
  };

  const previousStage = (id: string, current: ApplicationStage) => {
    const order: ApplicationStage[] = ['saved', 'applied', 'interviewing', 'offered'];
    const idx = order.indexOf(current);
    if (idx > 0) {
      demoStore.updateApplicationStage(id, order[idx - 1]);
    }
  };

  return (
    <div className="min-h-screen bg-[#050505] py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Top Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#141414] text-[#C7FF4A] text-xs font-semibold mb-1">
              <Briefcase className="w-3.5 h-3.5 text-[#C7FF4A]" />
              <span>Campus Career Hub</span>
            </div>
            <h1 className="text-3xl font-extrabold text-white tracking-tight">
              Opportunities &amp; Application CRM
            </h1>
            <p className="text-xs sm:text-sm text-[#A1A1AA] mt-1">
              Roles shared by alumni, internal referrals, and personal interview pipeline tracker.
            </p>
          </div>

          <div className="flex items-center gap-2">
            {viewMode === 'tracker' && (
              <Button
                size="sm"
                variant="primary"
                leftIcon={<Plus className="w-4 h-4" />}
                onClick={() => setIsAddAppModalOpen(true)}
              >
                + Track New Role
              </Button>
            )}

            {(role === 'mentor' || role === 'admin') && (
              <Button
                size="sm"
                variant="outline"
                leftIcon={<Plus className="w-4 h-4" />}
                onClick={() => setIsPostModalOpen(true)}
              >
                Post Opportunity
              </Button>
            )}
          </div>
        </div>

        {/* View Switcher Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-[#262626]">
          <div className="flex items-center bg-slate-200/80 p-1 rounded-xl w-fit">
            <button
              onClick={() => setViewMode('browse')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                viewMode === 'browse'
                  ? 'bg-[#0C0C0C] text-[#C7FF4A] shadow-xs'
                  : 'text-[#A1A1AA] hover:text-white'
              }`}
            >
              <Briefcase className="w-4 h-4 text-[#C7FF4A]" />
              <span>Explore Roles ({filteredOpportunities.length})</span>
            </button>
            <button
              onClick={() => setViewMode('tracker')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                viewMode === 'tracker'
                  ? 'bg-[#0C0C0C] text-[#C7FF4A] shadow-xs'
                  : 'text-[#A1A1AA] hover:text-white'
              }`}
            >
              <Kanban className="w-4 h-4 text-teal-600" />
              <span>Application Pipeline ({myApplications.length})</span>
            </button>
          </div>

          <span className="text-xs text-[#A1A1AA] font-medium">
            {viewMode === 'browse'
              ? `${filteredOpportunities.length} opportunities verified by college admins`
              : `${myApplications.length} active applications in progress`}
          </span>
        </div>

        {/* ============================================================
            VIEW 1: EXPLORE ROLES (BROWSE)
        ============================================================ */}
        {viewMode === 'browse' && (
          <div className="space-y-6">
            {/* Filter bar */}
            <div className="bg-[#0C0C0C] p-4 rounded-xl border border-[#262626] shadow-xs flex flex-col md:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 absolute left-3.5 top-3.5 text-[#71717A]" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search by title, company, or required skill (e.g. Go, PyTorch, React)..."
                  className="w-full pl-10 pr-4 py-2 text-sm bg-[#050505] border border-[#262626] rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-700 text-white"
                />
              </div>

              <div className="w-full md:w-52">
                <select
                  value={selectedType}
                  onChange={(e) => setSelectedType(e.target.value)}
                  className="w-full py-2 px-3 text-sm bg-[#050505] border border-[#262626] rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-700 text-[#D4D4D8]"
                >
                  <option value="all">All Types</option>
                  <option value="internship">Internship</option>
                  <option value="full_time">Full-Time</option>
                  <option value="part_time">Part-Time</option>
                  <option value="fellowship">Research Fellowship</option>
                </select>
              </div>

              <div className="w-full md:w-48">
                <select
                  value={selectedMode}
                  onChange={(e) => setSelectedMode(e.target.value)}
                  className="w-full py-2 px-3 text-sm bg-[#050505] border border-[#262626] rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-700 text-[#D4D4D8]"
                >
                  <option value="all">All Work Modes</option>
                  <option value="remote">Remote</option>
                  <option value="hybrid">Hybrid</option>
                  <option value="on_site">On-Site</option>
                </select>
              </div>
            </div>

            {/* Opportunities Cards Grid */}
            {filteredOpportunities.length === 0 ? (
              <EmptyState
                icon={Briefcase}
                title="No opportunities found"
                description="Try clearing your search terms or filters to view other available positions."
              />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {filteredOpportunities.map((opp) => {
                  const isSaved = state.savedOpportunities.includes(opp.id);
                  const poster = state.profiles.find((p) => p.id === opp.posted_by);
                  const score = getMatchScore(opp);
                  const isTracked = myApplications.some((a) => a.company === opp.company && a.position === opp.title);

                  return (
                    <div
                      key={opp.id}
                      className="bg-[#0C0C0C] rounded-xl border border-[#262626] shadow-xs hover-lift p-6 flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-3 mb-2">
                          <div>
                            <div className="flex flex-wrap items-center gap-2 mb-1">
                              <Badge variant="purple" size="sm">
                                {opp.opportunity_type.replace('_', ' ').toUpperCase()}
                              </Badge>
                              <Badge variant="neutral" size="sm">
                                {opp.work_mode.toUpperCase()}
                              </Badge>
                              {score && (
                                <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-300 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/30">
                                  <Sparkles className="w-3 h-3 text-emerald-400" />
                                  {score}% Match
                                </span>
                              )}
                            </div>
                            <h3 className="font-bold text-white text-base">{opp.title}</h3>
                            <p className="text-xs font-semibold text-[#C7FF4A] flex items-center gap-1.5 mt-0.5">
                              <Building2 className="w-3.5 h-3.5 text-[#71717A]" />
                              <span>{opp.company}</span>
                              <span>•</span>
                              <span className="text-[#A1A1AA] font-normal">{opp.location}</span>
                            </p>
                          </div>

                          <button
                            onClick={() => handleToggleSave(opp.id)}
                            className={`p-2 rounded-lg transition-colors ${
                              isSaved ? 'text-[#C7FF4A] bg-[#141414]' : 'text-[#71717A] hover:bg-[#141414]'
                            }`}
                            title={isSaved ? 'Saved' : 'Save Opportunity'}
                          >
                            <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
                          </button>
                        </div>

                        <p className="text-xs text-[#A1A1AA] leading-relaxed line-clamp-3 mb-4 mt-2">
                          {opp.description}
                        </p>

                        <div className="flex flex-wrap gap-1.5 mb-4">
                          {opp.required_skills.map((skill) => (
                            <span
                              key={skill}
                              className="text-[11px] px-2 py-0.5 rounded-md bg-[#141414] text-[#D4D4D8] font-medium"
                            >
                              {skill}
                            </span>
                          ))}
                        </div>

                        {poster && (
                          <p className="text-[11px] text-[#71717A] flex items-center gap-1 mb-4">
                            <span>Referred by alumna/alumnus:</span>
                            <span className="font-semibold text-[#D4D4D8]">{poster.full_name}</span>
                          </p>
                        )}
                      </div>

                      <div className="pt-3 border-t border-[#1C1C1C] flex flex-wrap items-center justify-between gap-2">
                        <span className="text-[11px] text-[#71717A]">
                          Posted {new Date(opp.created_at).toLocaleDateString()}
                        </span>
                        <div className="flex items-center gap-2">
                          <Button
                            size="sm"
                            variant="secondary"
                            className="text-xs"
                            onClick={() => handleAddToPipeline(opp)}
                            leftIcon={isTracked ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Kanban className="w-3.5 h-3.5 text-[#C7FF4A]" />}
                          >
                            {isTracked ? 'Tracked' : '+ Pipeline'}
                          </Button>

                          {poster && poster.id !== user?.id && role === 'student' && (
                            <Button
                              size="sm"
                              variant="outline"
                              leftIcon={<Send className="w-3.5 h-3.5 text-[#C7FF4A]" />}
                              onClick={() => handleOpenReferralModal(opp)}
                            >
                              Ask Referral
                            </Button>
                          )}

                          <a
                            href={opp.application_url}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            <Button size="sm" variant="primary" rightIcon={<ExternalLink className="w-3.5 h-3.5" />}>
                              Apply
                            </Button>
                          </a>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ============================================================
            VIEW 2: APPLICATION TRACKER PIPELINE (KANBAN BOARD)
        ============================================================ */}
        {viewMode === 'tracker' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-start">
              {STAGES.map((col) => {
                const stageApps = myApplications.filter((a) => a.stage === col.key);

                return (
                  <div
                    key={col.key}
                    className="bg-[#0C0C0C] rounded-xl border border-[#262626] shadow-xs p-4 flex flex-col min-h-[460px]"
                  >
                    {/* Column Header */}
                    <div className="flex items-center justify-between pb-3 mb-3 border-b border-[#1C1C1C]">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-white text-sm">{col.label}</span>
                        <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-[#141414] text-[#A1A1AA]">
                          {stageApps.length}
                        </span>
                      </div>
                    </div>

                    {/* Column Cards */}
                    <div className="space-y-3 flex-1 overflow-y-auto">
                      {stageApps.length === 0 ? (
                        <div className="text-center py-10 px-2 text-[#71717A] border border-dashed border-[#262626] rounded-lg text-xs">
                          No roles in {col.label}
                        </div>
                      ) : (
                        stageApps.map((item) => (
                          <div
                            key={item.id}
                            className="p-3.5 bg-[#050505] hover:bg-[#0C0C0C] rounded-xl border border-[#262626] shadow-xs space-y-2 transition-all hover:shadow-sm"
                          >
                            <div className="flex items-start justify-between gap-1">
                              <div>
                                <h4 className="font-bold text-white text-xs leading-tight">{item.position}</h4>
                                <p className="text-[11px] font-semibold text-[#C7FF4A] flex items-center gap-1 mt-0.5">
                                  <Building2 className="w-3 h-3 text-[#71717A]" />
                                  <span>{item.company}</span>
                                </p>
                              </div>
                              <button
                                onClick={() => demoStore.deleteApplication(item.id)}
                                className="text-[#71717A] hover:text-rose-600 p-1"
                                title="Remove application"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            </div>

                            {item.location && (
                              <p className="text-[10px] text-[#A1A1AA] flex items-center gap-1">
                                <MapPin className="w-2.5 h-2.5" />
                                {item.location}
                              </p>
                            )}

                            {item.salary && (
                              <p className="text-[10px] text-emerald-700 font-semibold flex items-center gap-1">
                                <DollarSign className="w-2.5 h-2.5" />
                                {item.salary}
                              </p>
                            )}

                            {item.interview_date && (
                              <div className="p-1.5 bg-amber-500/10 text-amber-300 border border-amber-500/30 rounded text-[10px] font-medium flex items-center gap-1">
                                <Calendar className="w-3 h-3 text-amber-400" />
                                <span>Interview: {item.interview_date}</span>
                              </div>
                            )}

                            {item.notes && (
                              <p className="text-[10px] text-[#A1A1AA] italic bg-[#0C0C0C] p-1.5 rounded border border-[#1C1C1C] line-clamp-2">
                                "{item.notes}"
                              </p>
                            )}

                            {/* Move Stage Actions */}
                            <div className="pt-2 border-t border-[#262626] flex items-center justify-between text-[11px]">
                              {col.key !== 'saved' ? (
                                <button
                                  onClick={() => previousStage(item.id, item.stage)}
                                  className="text-[#A1A1AA] hover:text-[#C7FF4A] flex items-center gap-0.5 font-medium"
                                  title="Move to previous stage"
                                >
                                  <ArrowLeft className="w-3 h-3" />
                                  <span>Back</span>
                                </button>
                              ) : <span />}

                              {col.key !== 'offered' ? (
                                <button
                                  onClick={() => advanceStage(item.id, item.stage)}
                                  className="text-[#C7FF4A] hover:text-[#C7FF4A] flex items-center gap-0.5 font-bold ml-auto"
                                  title="Advance to next stage"
                                >
                                  <span>Advance</span>
                                  <ArrowRight className="w-3 h-3" />
                                </button>
                              ) : (
                                <span className="text-emerald-700 font-bold flex items-center gap-1 text-[10px]">
                                  <Check className="w-3 h-3" /> Offer!
                                </span>
                              )}
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Modal: Add New Application */}
        <Modal
          isOpen={isAddAppModalOpen}
          onClose={() => setIsAddAppModalOpen(false)}
          title="Track New Job Application"
          description="Keep track of your internship & full-time job pipeline in one organized place."
        >
          <form onSubmit={handleCreateApplication} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#D4D4D8] mb-1">Company Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Google, Stripe"
                  value={appCompany}
                  onChange={(e) => setAppCompany(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-[#262626] rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-700 text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#D4D4D8] mb-1">Position Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Software Engineer Intern"
                  value={appPosition}
                  onChange={(e) => setAppPosition(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-[#262626] rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-700 text-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#D4D4D8] mb-1">Pipeline Stage</label>
                <select
                  value={appStage}
                  onChange={(e) => setAppStage(e.target.value as ApplicationStage)}
                  className="w-full px-3 py-2 text-sm border border-[#262626] rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-700 text-white"
                >
                  <option value="saved">Shortlisted / Saved</option>
                  <option value="applied">Applied</option>
                  <option value="interviewing">Interview Scheduled</option>
                  <option value="offered">Offer Received 🎉</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#D4D4D8] mb-1">Location</label>
                <input
                  type="text"
                  placeholder="e.g. Remote, San Francisco"
                  value={appLocation}
                  onChange={(e) => setAppLocation(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-[#262626] rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-700 text-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#D4D4D8] mb-1">Compensation / Stipend</label>
                <input
                  type="text"
                  placeholder="e.g. $52/hr, $120k/yr"
                  value={appSalary}
                  onChange={(e) => setAppSalary(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-[#262626] rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-700 text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#D4D4D8] mb-1">Interview Date (Optional)</label>
                <input
                  type="text"
                  placeholder="e.g. Nov 28 at 2:00 PM"
                  value={appInterviewDate}
                  onChange={(e) => setAppInterviewDate(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-[#262626] rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-700 text-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#D4D4D8] mb-1">Notes &amp; Referral Details</label>
              <textarea
                rows={2}
                placeholder="e.g. Referred after 1-on-1 mentorship session. Recruiter screening scheduled."
                value={appNotes}
                onChange={(e) => setAppNotes(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-[#262626] rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-700 text-white"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <Button type="button" variant="outline" size="sm" onClick={() => setIsAddAppModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" size="sm">
                Add to Pipeline
              </Button>
            </div>
          </form>
        </Modal>

        {/* Post Opportunity Modal */}
        <Modal
          isOpen={isPostModalOpen}
          onClose={() => setIsPostModalOpen(false)}
          title="Share an Opportunity"
          description="Help students from your alma mater launch their careers."
        >
          {postSuccess ? (
            <div className="text-center py-8 space-y-3">
              <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto" />
              <h3 className="text-lg font-bold text-[#F5F5F5]">Opportunity Submitted</h3>
              <p className="text-sm text-[#A1A1AA]">
                {role === 'admin'
                  ? 'Your opportunity has been published directly.'
                  : 'Your submission will be reviewed by college administrators before appearing on the public board.'}
              </p>
            </div>
          ) : (
            <form onSubmit={handleCreateOpportunity} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#D4D4D8] mb-1">Job Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Software Engineer Intern (Summer 2026)"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-[#262626] rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-700 text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#D4D4D8] mb-1">Company *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Google, Microsoft, Startup"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-[#262626] rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-700 text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#D4D4D8] mb-1">Opportunity Type</label>
                  <select
                    value={oppType}
                    onChange={(e) => setOppType(e.target.value as OpportunityType)}
                    className="w-full px-3 py-2 text-sm border border-[#262626] rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-700 text-white"
                  >
                    <option value="internship">Internship</option>
                    <option value="full_time">Full-Time</option>
                    <option value="part_time">Part-Time</option>
                    <option value="fellowship">Research Fellowship</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#D4D4D8] mb-1">Work Mode</label>
                  <select
                    value={workMode}
                    onChange={(e) => setWorkMode(e.target.value as WorkMode)}
                    className="w-full px-3 py-2 text-sm border border-[#262626] rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-700 text-white"
                  >
                    <option value="hybrid">Hybrid</option>
                    <option value="remote">Remote</option>
                    <option value="on_site">On-Site</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#D4D4D8] mb-1">Location</label>
                  <input
                    type="text"
                    placeholder="e.g. San Francisco, CA"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-[#262626] rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-700 text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#D4D4D8] mb-1">
                  Required Skills (Comma-separated)
                </label>
                <input
                  type="text"
                  placeholder="e.g. React, TypeScript, Python, Docker"
                  value={skills}
                  onChange={(e) => setSkills(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-[#262626] rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-700 text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#D4D4D8] mb-1">
                  Application Link or Referral Portal *
                </label>
                <input
                  type="url"
                  required
                  placeholder="https://company.com/jobs/123"
                  value={appUrl}
                  onChange={(e) => setAppUrl(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-[#262626] rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-700 text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#D4D4D8] mb-1">Role Description &amp; Details</label>
                <textarea
                  rows={4}
                  required
                  placeholder="Provide an overview of the role, candidate requirements, and mentorship opportunities..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-[#262626] rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-700 text-white"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <Button type="button" variant="outline" size="sm" onClick={() => setIsPostModalOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" variant="primary" size="sm" isLoading={isSubmitting}>
                  Submit Role
                </Button>
              </div>
            </form>
          )}
        </Modal>

        {/* Modal: Ask Alumni for Internal Referral */}
        {targetOpp && (
          <Modal
            isOpen={isReferralModalOpen}
            onClose={() => setIsReferralModalOpen(false)}
            title={`Request Alumni Referral: ${targetOpp.title}`}
            description={`Connecting with ${state.profiles.find((p) => p.id === targetOpp.posted_by)?.full_name || 'Alumni Mentor'}`}
          >
            <form onSubmit={handleSendReferralRequest} className="space-y-4">
              <div className="p-3 bg-[#141414] border border-[#262626] rounded-lg text-xs space-y-1">
                <p className="font-bold text-[#C7FF4A] flex items-center gap-1.5">
                  <UserCheck className="w-4 h-4 text-[#C7FF4A]" />
                  <span>Verified College Referral Channel</span>
                </p>
                <p className="text-indigo-800">
                  Your request is routed directly to the alumnus who posted this opportunity. Be professional and highlight your relevant achievements.
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#D4D4D8] mb-1">Select Resume / Portfolio *</label>
                <input
                  type="url"
                  required
                  value={selectedResumeUrl}
                  onChange={(e) => setSelectedResumeUrl(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-[#262626] rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-700 text-white font-mono text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#D4D4D8] mb-1">Personal Referral Note *</label>
                <textarea
                  rows={6}
                  required
                  value={referralNote}
                  onChange={(e) => setReferralNote(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-[#262626] rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-700 text-white leading-relaxed font-sans"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <Button type="button" variant="outline" size="sm" onClick={() => setIsReferralModalOpen(false)}>
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  size="sm"
                  isLoading={isSubmittingReferral}
                  leftIcon={<Send className="w-3.5 h-3.5" />}
                >
                  Send Referral Request
                </Button>
              </div>
            </form>
          </Modal>
        )}
      </div>
    </div>
  );
};
