import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Briefcase,
  Search,
  MapPin,
  Sparkles,
  Bookmark,
  BookmarkCheck,
  UserCheck,
  Plus,
  ExternalLink,
  Award,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { demoStore } from '../services/demoStore';
import { useToast } from '../context/ToastContext';
import { Button } from '../components/common/Button';
import { Modal } from '../components/common/Modal';

export const JobsPage: React.FC = () => {
  const { user, profile } = useAuth();
  const toast = useToast();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedLocation, setSelectedLocation] = useState('all');
  const [selectedType, setSelectedType] = useState('all');
  const [selectedJobId, setSelectedJobId] = useState<string>('');
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [showPostJobModal, setShowPostJobModal] = useState(false);
  const [applyNotes, setApplyNotes] = useState('');
  const [isSubmittingApp, setIsSubmittingApp] = useState(false);
  const [, setStoreTick] = useState(0);

  const [newTitle, setNewTitle] = useState('');
  const [newCompany, setNewCompany] = useState('');
  const [newLocation, setNewLocation] = useState('');
  const [newWorkMode, setNewWorkMode] = useState<any>('hybrid');
  const [newType, setNewType] = useState<any>('full_time');
  const [newSkills, setNewSkills] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [newAppUrl] = useState('');

  useEffect(() => {
    return demoStore.subscribe(() => setStoreTick((t) => t + 1));
  }, []);

  const state = demoStore.getState();
  const opportunities = state.opportunities;

  useEffect(() => {
    if (!selectedJobId && opportunities.length > 0) {
      setSelectedJobId(opportunities[0].id);
    }
  }, [opportunities, selectedJobId]);

  const filteredJobs = opportunities.filter((job) => {
    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase();
      const matchTitle = job.title.toLowerCase().includes(q);
      const matchCompany = job.company.toLowerCase().includes(q);
      const matchSkills = job.required_skills.some((s) => s.toLowerCase().includes(q));
      if (!matchTitle && !matchCompany && !matchSkills) return false;
    }
    if (selectedType !== 'all' && job.opportunity_type !== selectedType) return false;
    if (selectedLocation !== 'all' && job.work_mode !== selectedLocation) return false;
    return true;
  });

  const selectedJob = opportunities.find((j) => j.id === selectedJobId) || opportunities[0];

  const handleToggleSave = (jobId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const currentUid = user?.id || '20000000-0000-0000-0000-000000000001';
    demoStore.toggleSaveOpportunity(currentUid, jobId);
    const isSaved = state.savedOpportunities.includes(jobId);
    toast.info(!isSaved ? 'Job saved to bookmarks' : 'Removed from bookmarks');
  };

  const handleApplySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !selectedJob) return;

    setIsSubmittingApp(true);
    setTimeout(() => {
      demoStore.addApplication({
        user_id: user.id,
        opportunity_id: selectedJob.id,
        company: selectedJob.company,
        position: selectedJob.title,
        location: selectedJob.location,
        stage: 'applied',
        applied_date: new Date().toISOString().split('T')[0],
        notes: applyNotes || 'Applied with Atria student profile.',
      });

      setIsSubmittingApp(false);
      setShowApplyModal(false);
      setApplyNotes('');
      toast.celebrate(`Application submitted to ${selectedJob.company}! Good luck!`);
    }, 800);
  };

  const handleCreateJob = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !newTitle || !newCompany) return;

    const skillsArray = newSkills
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    demoStore.addOpportunity({
      title: newTitle.trim(),
      company: newCompany.trim(),
      location: newLocation.trim() || 'Bangalore, India',
      work_mode: newWorkMode,
      opportunity_type: newType,
      description: newDescription.trim(),
      required_skills: skillsArray.length > 0 ? skillsArray : ['Engineering', 'Problem Solving'],
      application_url: newAppUrl.trim() || 'https://careers.google.com',
      posted_by: user.id,
      moderation_status: 'approved',
    });

    setShowPostJobModal(false);
    setNewTitle('');
    setNewCompany('');
    setNewDescription('');
    setNewSkills('');
    toast.celebrate('Job / Referral published to the Atria network!');
  };

  const alumniAtCompany = selectedJob
    ? state.mentorProfiles
        .filter(
          (m) =>
            m.current_company.toLowerCase().includes(selectedJob.company.toLowerCase()) ||
            selectedJob.company.toLowerCase().includes(m.current_company.toLowerCase())
        )
        .map((mp) => state.profiles.find((p) => p.id === mp.profile_id))
        .filter(Boolean)
    : [];

  return (
    <div className="min-h-screen bg-[#050505] text-[#F5F5F5] py-6 overflow-x-hidden selection:bg-[#C7FF4A] selection:text-[#050505]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Top Search & Filter Bar */}
        <div className="bg-[#0C0C0C] rounded-2xl border border-[#262626] p-4 shadow-xl mb-6">
          <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3">
            <div className="relative flex-1 w-full">
              <Search className="w-4 h-4 absolute left-3.5 top-3 text-[#71717A]" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search jobs by title, skill, or company (e.g. Google, React, Cloud)..."
                className="w-full pl-10 pr-4 py-2 text-sm bg-[#141414] border border-[#262626] rounded-xl text-white placeholder-[#71717A] focus:outline-none focus:border-[#C7FF4A]"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
              <select
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value)}
                className="text-xs font-semibold bg-[#141414] border border-[#262626] rounded-xl px-3 py-2 text-[#F5F5F5] focus:outline-none focus:border-[#C7FF4A]"
              >
                <option value="all">All Job Types</option>
                <option value="internship">Internships</option>
                <option value="full_time">Full-time</option>
              </select>

              <select
                value={selectedLocation}
                onChange={(e) => setSelectedLocation(e.target.value)}
                className="text-xs font-semibold bg-[#141414] border border-[#262626] rounded-xl px-3 py-2 text-[#F5F5F5] focus:outline-none focus:border-[#C7FF4A]"
              >
                <option value="all">All Work Modes</option>
                <option value="remote">Remote Only</option>
                <option value="hybrid">Hybrid</option>
                <option value="on_site">On-site</option>
              </select>

              <Button
                variant="primary"
                size="sm"
                onClick={() => setShowPostJobModal(true)}
                className="shrink-0 flex items-center gap-1.5 whitespace-nowrap"
              >
                <Plus className="w-4 h-4" />
                <span>Post a Role</span>
              </Button>
            </div>
          </div>

          <div className="mt-3 pt-3 border-t border-[#1C1C1C] flex flex-wrap items-center justify-between gap-2 text-xs text-[#A1A1AA]">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#C7FF4A] shrink-0" />
              <span>
                <strong className="text-white">Atria Alumni Advantage:</strong> Connect directly with Atria alumni for verified referrals.
              </span>
            </div>
            <div className="flex items-center gap-4 shrink-0 font-mono">
              <Link to="/referrals" className="font-semibold text-[#C7FF4A] hover:underline">
                Open Referral Desk →
              </Link>
              <Link to="/companies" className="font-semibold text-[#A1A1AA] hover:text-white hover:underline">
                View Companies →
              </Link>
            </div>
          </div>
        </div>

        {/* Dual-Pane Job Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Job Cards */}
          <div className="lg:col-span-5 space-y-3">
            <div className="text-xs font-mono font-bold text-[#A1A1AA] uppercase tracking-wider mb-2">
              Top Job Picks ({filteredJobs.length})
            </div>

            {filteredJobs.length === 0 ? (
              <div className="bg-[#0C0C0C] rounded-2xl border border-[#262626] p-8 text-center">
                <Briefcase className="w-8 h-8 text-[#71717A] mx-auto mb-2" />
                <p className="text-sm font-bold text-white">No jobs match your search</p>
                <p className="text-xs text-[#A1A1AA] mt-1">Try clearing filters or search terms</p>
              </div>
            ) : (
              filteredJobs.map((job) => {
                const isSelected = selectedJob?.id === job.id;
                const isSaved = state.savedOpportunities.includes(job.id);

                return (
                  <div
                    key={job.id}
                    onClick={() => setSelectedJobId(job.id)}
                    className={`p-4 rounded-2xl border transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-[#141414] border-[#C7FF4A] ring-1 ring-[#C7FF4A]/40 shadow-lg'
                        : 'bg-[#0C0C0C] border-[#262626] hover:border-[#3f3f46]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3 min-w-0">
                        <div className="w-12 h-12 rounded-xl bg-[#141414] border border-[#262626] flex items-center justify-center font-mono font-bold text-[#C7FF4A] shrink-0 overflow-hidden">
                          {job.company_logo_url ? (
                            <img src={job.company_logo_url} alt={job.company} className="w-7 h-7 object-contain" />
                          ) : (
                            job.company.slice(0, 2).toUpperCase()
                          )}
                        </div>

                        <div className="min-w-0">
                          <h4 className="text-sm font-bold text-white line-clamp-1">
                            {job.title}
                          </h4>
                          <p className="text-xs font-semibold text-[#C7FF4A] mt-0.5">
                            {job.company}
                          </p>
                          <p className="text-xs text-[#A1A1AA] flex items-center gap-1.5 mt-1">
                            <MapPin className="w-3.5 h-3.5 shrink-0" />
                            <span className="truncate">{job.location} ({job.work_mode})</span>
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={(e) => handleToggleSave(job.id, e)}
                        className="text-[#71717A] hover:text-[#C7FF4A] p-1 shrink-0 cursor-pointer"
                        title={isSaved ? 'Saved' : 'Save job'}
                      >
                        {isSaved ? (
                          <BookmarkCheck className="w-5 h-5 text-[#C7FF4A]" />
                        ) : (
                          <Bookmark className="w-5 h-5" />
                        )}
                      </button>
                    </div>

                    <div className="mt-3 flex items-center gap-2 flex-wrap text-[11px] font-mono">
                      <span className="px-2.5 py-0.5 rounded-full font-semibold bg-[#C7FF4A]/10 text-[#C7FF4A] border border-[#C7FF4A]/30">
                        {job.opportunity_type === 'internship' ? 'Internship' : 'Full-time'}
                      </span>
                      <span className="text-[#71717A]">
                        Posted {new Date(job.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Right Column: Sticky Job Details Preview */}
          <div className="lg:col-span-7 lg:sticky lg:top-20">
            {selectedJob ? (
              <div className="bg-[#0C0C0C] rounded-2xl border border-[#262626] p-6 shadow-xl space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-6 border-b border-[#1C1C1C]">
                  <div>
                    <h2 className="text-xl font-bold text-white">{selectedJob.title}</h2>
                    <div className="mt-1 flex items-center gap-2 text-sm font-semibold text-[#C7FF4A]">
                      <span>{selectedJob.company}</span>
                      <span className="text-[#52525B]">•</span>
                      <span className="text-[#A1A1AA] font-normal">{selectedJob.location}</span>
                    </div>

                    <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-[#A1A1AA] font-mono">
                      <span>
                        Work Mode: <strong className="text-white capitalize">{selectedJob.work_mode}</strong>
                      </span>
                      <span>•</span>
                      <span>
                        Type: <strong className="text-white capitalize">{selectedJob.opportunity_type}</strong>
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <Link
                      to="/referrals"
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#141414] hover:bg-[#1C1C1C] border border-[#262626] hover:border-[#C7FF4A]/40 text-xs font-semibold text-[#C7FF4A] transition-all"
                    >
                      <Award className="w-4 h-4" />
                      <span>Ask Referral</span>
                    </Link>
                    <Button
                      variant="primary"
                      size="md"
                      onClick={() => setShowApplyModal(true)}
                      className="flex items-center gap-2 font-bold"
                    >
                      <Briefcase className="w-4 h-4" />
                      <span>Easy Apply</span>
                    </Button>
                  </div>
                </div>

                {alumniAtCompany.length > 0 && (
                  <div className="p-4 bg-[#141414] border border-[#262626] rounded-xl space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-xs font-bold text-white flex items-center gap-1.5">
                        <UserCheck className="w-4 h-4 text-[#C7FF4A]" />
                        <span>Atria Alumni at {selectedJob.company} ({alumniAtCompany.length})</span>
                      </p>
                      <span className="text-[11px] font-mono text-[#C7FF4A] font-semibold">
                        Direct Referral Ready
                      </span>
                    </div>

                    <div className="flex items-center gap-3 flex-wrap">
                      {alumniAtCompany.slice(0, 3).map((alum: any) => (
                        <div
                          key={alum.id}
                          className="flex items-center gap-2 bg-[#0C0C0C] px-3 py-1.5 rounded-xl border border-[#262626]"
                        >
                          <img
                            src={alum.avatar_path || 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150'}
                            alt={alum.full_name}
                            className="w-6 h-6 rounded-full object-cover"
                          />
                          <div className="text-left">
                            <Link
                              to={`/in/${alum.id}`}
                              className="text-xs font-bold text-white hover:text-[#C7FF4A] block leading-tight"
                            >
                              {alum.full_name}
                            </Link>
                            <span className="text-[10px] text-[#71717A]">Atria Alum</span>
                          </div>
                          <Link
                            to="/referrals"
                            className="ml-2 px-2 py-0.5 rounded text-[10px] font-bold bg-[#C7FF4A] text-[#050505] hover:bg-[#b8f53a]"
                          >
                            Refer
                          </Link>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="space-y-3">
                  <h3 className="text-sm font-bold text-white">About the Role</h3>
                  <p className="text-sm text-[#D4D4D8] leading-relaxed whitespace-pre-wrap">
                    {selectedJob.description}
                  </p>
                </div>

                <div className="space-y-3">
                  <h3 className="text-sm font-bold text-white">Required Skills</h3>
                  <div className="flex flex-wrap gap-2">
                    {selectedJob.required_skills.map((skill) => (
                      <span
                        key={skill}
                        className="px-3 py-1 rounded-full text-xs font-mono font-semibold bg-[#141414] text-[#F5F5F5] border border-[#262626]"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="pt-4 border-t border-[#1C1C1C] flex items-center justify-between text-xs text-[#71717A] font-mono">
                  <span>Ref: {selectedJob.id}</span>
                  <a
                    href={selectedJob.application_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-semibold text-[#C7FF4A] hover:underline"
                  >
                    <span>External Portal</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            ) : (
              <div className="p-8 text-center text-[#71717A] bg-[#0C0C0C] rounded-2xl border border-[#262626]">
                Select a job from the list to preview details.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Easy Apply Modal */}
      {showApplyModal && selectedJob && (
        <Modal
          isOpen={showApplyModal}
          onClose={() => setShowApplyModal(false)}
          title={`Easy Apply to ${selectedJob.company}`}
        >
          <form onSubmit={handleApplySubmit} className="space-y-4">
            <div className="p-3 bg-[#141414] rounded-xl border border-[#262626] text-xs space-y-1">
              <p className="font-bold text-white">{selectedJob.title}</p>
              <p className="text-[#A1A1AA]">
                {selectedJob.company} • {selectedJob.location}
              </p>
            </div>

            <div>
              <label className="block text-xs font-mono text-[#A1A1AA] mb-1">
                APPLICANT NAME &amp; DEPARTMENT
              </label>
              <input
                type="text"
                disabled
                value={`${profile?.full_name || 'Student'} (${profile?.department || 'CSE'})`}
                className="w-full px-3 py-2 text-xs bg-[#141414] border border-[#262626] rounded-xl text-[#A1A1AA]"
              />
            </div>

            <div>
              <label className="block text-xs font-mono text-[#A1A1AA] mb-1">
                VERIFIED INSTITUTIONAL EMAIL
              </label>
              <input
                type="email"
                disabled
                value={profile?.email || 'student@atria.edu'}
                className="w-full px-3 py-2 text-xs bg-[#141414] border border-[#262626] rounded-xl text-[#A1A1AA]"
              />
            </div>

            <div>
              <label className="block text-xs font-mono text-[#A1A1AA] mb-1">
                INTRODUCTION / REFERRAL NOTE (OPTIONAL)
              </label>
              <textarea
                rows={3}
                value={applyNotes}
                onChange={(e) => setApplyNotes(e.target.value)}
                placeholder="Mention relevant projects, ATS match score, or Atria alumni referral..."
                className="w-full px-3 py-2 text-xs bg-[#141414] border border-[#262626] rounded-xl text-white focus:outline-none focus:border-[#C7FF4A]"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <Button type="button" variant="ghost" size="sm" onClick={() => setShowApplyModal(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" size="sm" isLoading={isSubmittingApp}>
                Submit Application
              </Button>
            </div>
          </form>
        </Modal>
      )}

      {/* Post Job Modal */}
      {showPostJobModal && (
        <Modal
          isOpen={showPostJobModal}
          onClose={() => setShowPostJobModal(false)}
          title="Post a Job or Alumni Referral"
        >
          <form onSubmit={handleCreateJob} className="space-y-4">
            <div>
              <label className="block text-xs font-mono text-[#A1A1AA] mb-1">ROLE TITLE *</label>
              <input
                type="text"
                required
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="e.g. Software Engineer - Cloud Platforms"
                className="w-full px-3 py-2 text-xs bg-[#141414] border border-[#262626] rounded-xl text-white focus:outline-none focus:border-[#C7FF4A]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-mono text-[#A1A1AA] mb-1">COMPANY *</label>
                <input
                  type="text"
                  required
                  value={newCompany}
                  onChange={(e) => setNewCompany(e.target.value)}
                  placeholder="e.g. Google"
                  className="w-full px-3 py-2 text-xs bg-[#141414] border border-[#262626] rounded-xl text-white focus:outline-none focus:border-[#C7FF4A]"
                />
              </div>
              <div>
                <label className="block text-xs font-mono text-[#A1A1AA] mb-1">LOCATION</label>
                <input
                  type="text"
                  value={newLocation}
                  onChange={(e) => setNewLocation(e.target.value)}
                  placeholder="e.g. Bangalore, India"
                  className="w-full px-3 py-2 text-xs bg-[#141414] border border-[#262626] rounded-xl text-white focus:outline-none focus:border-[#C7FF4A]"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-mono text-[#A1A1AA] mb-1">TYPE</label>
                <select
                  value={newType}
                  onChange={(e) => setNewType(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-[#141414] border border-[#262626] rounded-xl text-white focus:outline-none"
                >
                  <option value="full_time">Full-time</option>
                  <option value="internship">Internship</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-mono text-[#A1A1AA] mb-1">WORK MODE</label>
                <select
                  value={newWorkMode}
                  onChange={(e) => setNewWorkMode(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-[#141414] border border-[#262626] rounded-xl text-white focus:outline-none"
                >
                  <option value="hybrid">Hybrid</option>
                  <option value="remote">Remote</option>
                  <option value="on_site">On-site</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-mono text-[#A1A1AA] mb-1">REQUIRED SKILLS</label>
              <input
                type="text"
                value={newSkills}
                onChange={(e) => setNewSkills(e.target.value)}
                placeholder="React, TypeScript, Go"
                className="w-full px-3 py-2 text-xs bg-[#141414] border border-[#262626] rounded-xl text-white focus:outline-none focus:border-[#C7FF4A]"
              />
            </div>

            <div>
              <label className="block text-xs font-mono text-[#A1A1AA] mb-1">DESCRIPTION *</label>
              <textarea
                rows={3}
                required
                value={newDescription}
                onChange={(e) => setNewDescription(e.target.value)}
                placeholder="Role details and how Atria students can apply..."
                className="w-full px-3 py-2 text-xs bg-[#141414] border border-[#262626] rounded-xl text-white focus:outline-none focus:border-[#C7FF4A]"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <Button type="button" variant="ghost" size="sm" onClick={() => setShowPostJobModal(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" size="sm">
                Publish Opportunity
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};
