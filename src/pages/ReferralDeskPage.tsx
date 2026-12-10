import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Send,
  Building2,
  CheckCircle2,
  Clock,
  ExternalLink,
  Sparkles,
  Award,
  Users,
  Filter,
  Search,
  ChevronRight,
  Briefcase,
  AlertCircle,
  FileText,
  UserCheck,
  TrendingUp,
  Plus,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { demoStore } from '../services/demoStore';
import { AlumniReferralRequest, ReferralStatus } from '../types/database';
import { useToast } from '../context/ToastContext';

export const ReferralDeskPage: React.FC = () => {
  const { user, profile, role } = useAuth();
  const toast = useToast();
  const currentUid = user?.id || '20000000-0000-0000-0000-000000000001';

  const [activeTab, setActiveTab] = useState<'my_referrals' | 'explore_alumni' | 'alumni_desk'>('my_referrals');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCompany, setSelectedCompany] = useState<string>('all');
  const [showRequestModal, setShowRequestModal] = useState(false);

  // New Request Form state
  const [selectedMentor, setSelectedMentor] = useState<any>(null);
  const [jobTitle, setJobTitle] = useState('');
  const [jobReqId, setJobReqId] = useState('');
  const [jobUrl, setJobUrl] = useState('');
  const [pitch, setPitch] = useState('');
  const [resumeUrl, setResumeUrl] = useState('');

  const referrals = demoStore.getReferrals();
  const myReferrals = referrals.filter((r) => r.student_id === currentUid);
  const storeState = demoStore.getState();

  // Verified alumni derived dynamically from live database / Supabase records
  const alumniDirectory = (storeState.mentorProfiles || [])
    .filter((mp) => mp.verification_status === 'approved')
    .map((mp) => {
      const p = storeState.profiles.find((prof) => prof.id === mp.profile_id);
      return {
        id: mp.profile_id,
        name: p?.full_name || 'Verified Alumnus',
        company: mp.current_company || 'Partner Firm',
        role: mp.designation || 'Alumni Mentor',
        department: p?.department || 'Engineering',
        gradYear: p?.graduation_year || 2020,
        avatar:
          p?.avatar_path ||
          'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150',
        activeOpenings: 3,
        referralAcceptanceRate: `${Math.min(98, 80 + (mp.total_sessions_completed || 0))}%`,
      };
    });

  const filteredAlumni = alumniDirectory.filter((a) => {
    const matchCompany = selectedCompany === 'all' || a.company.toLowerCase() === selectedCompany.toLowerCase();
    const matchQuery =
      searchQuery === '' ||
      a.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      a.company.toLowerCase().includes(searchQuery.toLowerCase()) ||
      a.role.toLowerCase().includes(searchQuery.toLowerCase());
    return matchCompany && matchQuery;
  });

  const getStatusBadge = (status: ReferralStatus) => {
    switch (status) {
      case 'requested':
        return <span className="px-2.5 py-0.5 rounded-full text-xs font-mono font-semibold bg-blue-950/40 text-blue-400 border border-blue-800">1. Requested</span>;
      case 'alumni_reviewed':
        return <span className="px-2.5 py-0.5 rounded-full text-xs font-mono font-semibold bg-amber-950/40 text-amber-400 border border-amber-800">2. Pitch Reviewed</span>;
      case 'submitted_to_hr':
        return <span className="px-2.5 py-0.5 rounded-full text-xs font-mono font-semibold bg-purple-950/40 text-purple-300 border border-purple-800">3. Submitted to HR</span>;
      case 'interview_scheduled':
        return <span className="px-2.5 py-0.5 rounded-full text-xs font-mono font-semibold bg-emerald-950/40 text-emerald-400 border border-emerald-800">4. Interviewing</span>;
      case 'offered':
        return <span className="px-2.5 py-0.5 rounded-full text-xs font-mono font-bold bg-[#C7FF4A]/10 text-[#C7FF4A] border border-[#C7FF4A]/40">5. Offer Extended 🎉</span>;
      case 'rejected':
        return <span className="px-2.5 py-0.5 rounded-full text-xs font-mono font-semibold bg-red-950/40 text-red-400 border border-red-800">Not Advanced</span>;
    }
  };

  const handleOpenRequest = (alumnus: any) => {
    setSelectedMentor(alumnus);
    setShowRequestModal(true);
  };

  const handleSubmitReferral = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMentor) return;

    demoStore.addReferral({
      student_id: currentUid,
      student_name: profile?.full_name || 'Student Member',
      student_email: user?.email || '',
      mentor_id: selectedMentor.id,
      mentor_name: selectedMentor.name,
      mentor_company: selectedMentor.company,
      mentor_avatar: selectedMentor.avatar,
      job_title: jobTitle,
      job_req_id: jobReqId,
      job_url: jobUrl,
      pitch,
      resume_url: resumeUrl || 'https://atria.edu/students/resume.pdf',
      status: 'requested',
    });

    toast.success(`Referral request sent to ${selectedMentor.name} at ${selectedMentor.company}! 🚀`);
    setShowRequestModal(false);
    setJobTitle('');
    setJobReqId('');
    setJobUrl('');
    setPitch('');
    setActiveTab('my_referrals');
  };

  const handleAdvanceStatus = (id: string, newStatus: ReferralStatus) => {
    demoStore.updateReferralStatus(id, newStatus, 'Status updated via Alumni Desk.');
    toast.success(`Referral updated to ${newStatus.replace(/_/g, ' ')}`);
  };

  return (
    <div className="min-h-screen bg-[#050505] text-[#F5F5F5] py-8 selection:bg-[#C7FF4A] selection:text-[#050505] font-sans">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Banner */}
        <div className="bg-[#0C0C0C] rounded-2xl p-6 sm:p-8 text-white border border-[#262626] shadow-2xl relative overflow-hidden font-mono">
          <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[#C7FF4A]/40 to-transparent" />
          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="px-2.5 py-0.5 rounded-full text-xs font-mono font-bold bg-[#141414] text-[#C7FF4A] border border-[#262626]">
                  TECH VORTEX Placement Acceleration
                </span>
                <span className="text-xs text-[#A1A1AA] font-mono">Atria Institute of Technology</span>
              </div>
              <h1 className="text-3xl font-extrabold tracking-tight text-white flex items-center gap-3">
                <Briefcase className="w-7 h-7 text-[#C7FF4A]" />
                Alumni Referral Desk &amp; Pipeline
              </h1>
              <p className="mt-1 text-[#A1A1AA] text-sm max-w-xl font-sans">
                Skip automated applicant filters. Request direct internal employee referrals from verified Atria alumni at Google, Microsoft, Amazon, Stripe, and Cisco.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => setActiveTab('explore_alumni')}
                className="flex items-center gap-2 px-5 py-3 rounded-xl bg-[#C7FF4A] text-[#050505] hover:bg-[#b5f530] font-bold text-xs font-mono shadow-md transition-all cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                Request New Referral
              </button>
            </div>
          </div>

          {/* Live Referral Stats Grid (Computed directly from real store records) */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-8 pt-6 border-t border-[#262626]">
            <div>
              <div className="text-xs text-[#A1A1AA]">Verified Alumni Mentors</div>
              <div className="text-2xl font-bold text-white tabular-nums">
                {storeState.mentorProfiles.filter((m) => m.verification_status === 'approved').length}
              </div>
            </div>
            <div>
              <div className="text-xs text-[#A1A1AA]">Active Companies</div>
              <div className="text-2xl font-bold text-[#C7FF4A] tabular-nums">
                {new Set(storeState.mentorProfiles.map((m) => m.current_company).filter(Boolean)).size}
              </div>
            </div>
            <div>
              <div className="text-xs text-[#A1A1AA]">Referral Requests</div>
              <div className="text-2xl font-bold text-white tabular-nums">{referrals.length}</div>
            </div>
            <div>
              <div className="text-xs text-[#A1A1AA]">Submitted / Referred</div>
              <div className="text-2xl font-bold text-[#22C55E] tabular-nums">
                {
                  referrals.filter(
                    (r) =>
                      r.status === 'submitted_to_hr' ||
                      r.status === 'interview_scheduled' ||
                      r.status === 'offered'
                  ).length
                }
              </div>
            </div>
          </div>
        </div>

        {/* Tab Controls */}
        <div className="flex items-center gap-2 p-1 bg-[#0C0C0C] border border-[#262626] rounded-xl overflow-x-auto font-mono text-xs max-w-fit">
          <button
            onClick={() => setActiveTab('my_referrals')}
            className={`px-4 py-2 rounded-lg font-bold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'my_referrals'
                ? 'bg-[#C7FF4A] text-[#050505] shadow-xs'
                : 'text-[#A1A1AA] hover:text-white'
            }`}
          >
            My Referral Tracker ({myReferrals.length})
          </button>
          <button
            onClick={() => setActiveTab('explore_alumni')}
            className={`px-4 py-2 rounded-lg font-bold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'explore_alumni'
                ? 'bg-[#C7FF4A] text-[#050505] shadow-xs'
                : 'text-[#A1A1AA] hover:text-white'
            }`}
          >
            Explore Alumni by Company ({alumniDirectory.length})
          </button>
          <button
            onClick={() => setActiveTab('alumni_desk')}
            className={`px-4 py-2 rounded-lg font-bold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'alumni_desk'
                ? 'bg-[#C7FF4A] text-[#050505] shadow-xs'
                : 'text-[#A1A1AA] hover:text-white'
            }`}
          >
            Alumni Review Desk ({referrals.length})
          </button>
        </div>

        {/* TAB 1: My Referral Applications */}
        {activeTab === 'my_referrals' && (
          <div className="space-y-4">
            {myReferrals.length === 0 ? (
              <div className="bg-[#0C0C0C] border border-[#262626] rounded-2xl p-12 text-center">
                <Briefcase className="w-12 h-12 text-[#52525B] mx-auto mb-3" />
                <h3 className="text-lg font-bold text-white font-mono">No Active Referral Requests</h3>
                <p className="text-xs text-[#A1A1AA] max-w-md mx-auto mt-1 mb-5">
                  Internal employee referrals dramatically elevate your placement probability. Browse verified alumni at Google, Microsoft, and Amazon to submit your first request.
                </p>
                <button
                  onClick={() => setActiveTab('explore_alumni')}
                  className="px-5 py-2.5 rounded-xl bg-[#C7FF4A] text-[#050505] font-bold text-xs font-mono"
                >
                  Browse Alumni Directory
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {myReferrals.map((ref) => (
                  <div
                    key={ref.id}
                    className="bg-[#0C0C0C] border border-[#262626] rounded-2xl p-6 shadow-xl hover:border-[#C7FF4A]/40 transition-all font-mono"
                  >
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-[#262626]">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-xl bg-[#141414] border border-[#262626] flex items-center justify-center text-white font-bold text-sm">
                          {ref.mentor_company.slice(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="text-base font-bold text-white font-sans">{ref.job_title}</h3>
                            {getStatusBadge(ref.status)}
                          </div>
                          <div className="text-xs text-[#A1A1AA] mt-0.5">
                            Target Company: <strong className="text-white">{ref.mentor_company}</strong> • Req ID: {ref.job_req_id}
                          </div>
                        </div>
                      </div>

                      <div className="text-xs text-[#A1A1AA] flex items-center gap-2">
                        <Clock className="w-3.5 h-3.5 text-[#C7FF4A]" />
                        <span>Submitted {new Date(ref.created_at).toLocaleDateString()}</span>
                      </div>
                    </div>

                    {/* Progress Pipeline */}
                    <div className="py-4">
                      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-center text-[10px] font-mono">
                        <div className={`p-2 rounded-xl border ${ref.status !== 'rejected' ? 'border-[#C7FF4A] bg-[#141414] text-[#C7FF4A]' : 'border-[#262626] text-[#71717A]'}`}>
                          ✓ 1. Requested
                        </div>
                        <div className={`p-2 rounded-xl border ${['alumni_reviewed', 'submitted_to_hr', 'interview_scheduled', 'offered'].includes(ref.status) ? 'border-[#C7FF4A] bg-[#141414] text-[#C7FF4A]' : 'border-[#262626] text-[#71717A]'}`}>
                          ✓ 2. Reviewed
                        </div>
                        <div className={`p-2 rounded-xl border ${['submitted_to_hr', 'interview_scheduled', 'offered'].includes(ref.status) ? 'border-[#C7FF4A] bg-[#141414] text-[#C7FF4A]' : 'border-[#262626] text-[#71717A]'}`}>
                          ✓ 3. HR Submitted
                        </div>
                        <div className={`p-2 rounded-xl border ${['interview_scheduled', 'offered'].includes(ref.status) ? 'border-[#C7FF4A] bg-[#141414] text-[#C7FF4A]' : 'border-[#262626] text-[#71717A]'}`}>
                          ✓ 4. Interview
                        </div>
                        <div className={`p-2 rounded-xl border ${ref.status === 'offered' ? 'border-[#C7FF4A] bg-[#C7FF4A] text-[#050505] font-bold' : 'border-[#262626] text-[#71717A]'}`}>
                          5. Offer
                        </div>
                      </div>
                    </div>

                    {/* Pitch & Mentor Feedback */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 text-xs font-sans">
                      <div className="p-3.5 rounded-xl bg-[#141414] border border-[#262626]">
                        <span className="font-mono text-[10px] uppercase font-bold text-[#A1A1AA] block mb-1">
                          My Pitch to {ref.mentor_name}
                        </span>
                        <p className="text-slate-300 text-xs leading-relaxed">{ref.pitch}</p>
                      </div>

                      <div className="p-3.5 rounded-xl bg-[#141414] border border-[#262626]">
                        <span className="font-mono text-[10px] uppercase font-bold text-[#C7FF4A] block mb-1">
                          Alumni Feedback &amp; Next Steps
                        </span>
                        <p className="text-slate-300 text-xs leading-relaxed">
                          {ref.feedback || 'Your mentor is reviewing your application materials.'}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: Explore Alumni by Company */}
        {activeTab === 'explore_alumni' && (
          <div className="space-y-6">
            {/* Search and Filters */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 font-mono">
              <div className="relative flex-1 max-w-md">
                <Search className="w-4 h-4 absolute left-3.5 top-3.5 text-[#A1A1AA]" />
                <input
                  type="text"
                  placeholder="Search alumni by name, firm, or title..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 text-xs bg-[#0C0C0C] border border-[#262626] rounded-xl focus:border-[#C7FF4A] text-white focus:outline-none"
                />
              </div>

              <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
                {['all', 'Google', 'Microsoft', 'Stripe', 'Amazon'].map((comp) => (
                  <button
                    key={comp}
                    onClick={() => setSelectedCompany(comp)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                      selectedCompany.toLowerCase() === comp.toLowerCase()
                        ? 'bg-[#C7FF4A] text-[#050505]'
                        : 'bg-[#0C0C0C] text-[#A1A1AA] border border-[#262626] hover:text-white'
                    }`}
                  >
                    {comp === 'all' ? 'All Companies' : comp}
                  </button>
                ))}
              </div>
            </div>

            {/* Alumni Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredAlumni.map((alum) => (
                <div
                  key={alum.id}
                  className="bg-[#0C0C0C] border border-[#262626] rounded-2xl p-5 shadow-xl hover:border-[#C7FF4A]/50 transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3 mb-3">
                      <div className="flex items-center gap-3">
                        <img
                          src={alum.avatar}
                          alt={alum.name}
                          className="w-12 h-12 rounded-xl object-cover border border-[#262626]"
                        />
                        <div>
                          <h3 className="text-base font-bold text-white font-sans">{alum.name}</h3>
                          <p className="text-xs text-[#A1A1AA] font-mono">{alum.role}</p>
                          <span className="inline-block mt-1 px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-[#141414] text-[#C7FF4A] border border-[#262626]">
                            {alum.company}
                          </span>
                        </div>
                      </div>

                      <div className="text-right font-mono">
                        <span className="text-[10px] text-[#A1A1AA] block">Acceptance</span>
                        <span className="text-xs font-bold text-[#22C55E]">{alum.referralAcceptanceRate}</span>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-[#262626] flex items-center justify-between text-xs text-[#A1A1AA] font-mono">
                      <span>Atria Class of '{alum.gradYear}</span>
                      <span className="text-[#C7FF4A]">{alum.activeOpenings} Active Openings</span>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-[#262626]">
                    <button
                      onClick={() => handleOpenRequest(alum)}
                      className="w-full py-2.5 rounded-xl bg-[#C7FF4A] hover:bg-[#b5f530] text-[#050505] font-bold text-xs font-mono transition-all flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>Request Referral at {alum.company}</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 3: Alumni Review Desk */}
        {activeTab === 'alumni_desk' && (
          <div className="space-y-4">
            <div className="p-4 bg-[#0C0C0C] border border-[#262626] rounded-2xl flex items-center justify-between font-mono text-xs">
              <div>
                <span className="font-bold text-white block">Atria Alumni Mentor Access Desk</span>
                <span className="text-[#A1A1AA]">Review student submissions, submit to internal HR portal, or request revisions.</span>
              </div>
              <span className="px-2.5 py-1 rounded bg-[#141414] text-[#C7FF4A] border border-[#262626]">
                Mentor Mode Active
              </span>
            </div>

            <div className="space-y-4">
              {referrals.map((r) => (
                <div key={r.id} className="bg-[#0C0C0C] border border-[#262626] rounded-2xl p-5 shadow-xl font-mono">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#262626]">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-white font-sans text-sm">{r.student_name}</span>
                        <span className="text-xs text-[#A1A1AA]">({r.student_email})</span>
                      </div>
                      <div className="text-xs text-[#C7FF4A] mt-0.5">
                        Targeting: {r.job_title} at {r.mentor_company} (Req #{r.job_req_id})
                      </div>
                    </div>
                    {getStatusBadge(r.status)}
                  </div>

                  <div className="py-3 text-xs font-sans text-slate-300">
                    <strong className="text-white font-mono block text-[11px] uppercase mb-1">Student Pitch:</strong>
                    <p className="bg-[#141414] p-3 rounded-xl border border-[#262626] leading-relaxed">{r.pitch}</p>
                  </div>

                  <div className="pt-3 border-t border-[#262626] flex items-center justify-between flex-wrap gap-2 text-xs">
                    <a
                      href={r.resume_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs text-[#C7FF4A] hover:underline flex items-center gap-1 font-mono"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      <span>Inspect Candidate Resume (PDF)</span>
                    </a>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleAdvanceStatus(r.id, 'submitted_to_hr')}
                        className="px-3 py-1.5 rounded-lg bg-purple-950/40 text-purple-300 border border-purple-800 hover:bg-purple-900/60 transition-colors font-bold text-xs cursor-pointer"
                      >
                        Mark Submitted to HR
                      </button>
                      <button
                        onClick={() => handleAdvanceStatus(r.id, 'interview_scheduled')}
                        className="px-3 py-1.5 rounded-lg bg-[#C7FF4A] text-[#050505] font-bold text-xs hover:bg-[#b5f530] transition-colors cursor-pointer"
                      >
                        Advance to Interview Scheduled
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Modal: Request Referral Form */}
        {showRequestModal && selectedMentor && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
            <div className="bg-[#0C0C0C] border border-[#262626] rounded-2xl w-full max-w-lg shadow-2xl p-6 font-mono text-[#F5F5F5] max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between pb-3 border-b border-[#262626] mb-4">
                <div>
                  <h3 className="text-lg font-bold text-white tracking-tight">
                    Request Employee Referral
                  </h3>
                  <p className="text-xs text-[#A1A1AA] font-sans">
                    Submitting directly to <strong>{selectedMentor.name}</strong> ({selectedMentor.company})
                  </p>
                </div>
                <button
                  onClick={() => setShowRequestModal(false)}
                  className="text-[#A1A1AA] hover:text-white text-xs cursor-pointer"
                >
                  ✕ Close
                </button>
              </div>

              <form onSubmit={handleSubmitReferral} className="space-y-4 font-sans">
                <div>
                  <label className="block text-xs font-mono uppercase text-[#A1A1AA] mb-1">
                    Job Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={jobTitle}
                    onChange={(e) => setJobTitle(e.target.value)}
                    placeholder="e.g. Software Engineer - New Grad 2026"
                    className="w-full px-3.5 py-2 rounded-xl bg-[#141414] border border-[#262626] text-white text-xs focus:border-[#C7FF4A] focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-mono uppercase text-[#A1A1AA] mb-1">
                      Job Req ID *
                    </label>
                    <input
                      type="text"
                      required
                      value={jobReqId}
                      onChange={(e) => setJobReqId(e.target.value)}
                      placeholder="e.g. GOOG-19283"
                      className="w-full px-3.5 py-2 rounded-xl bg-[#141414] border border-[#262626] text-white text-xs focus:border-[#C7FF4A] focus:outline-none font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-mono uppercase text-[#A1A1AA] mb-1">
                      Job Posting URL *
                    </label>
                    <input
                      type="url"
                      required
                      value={jobUrl}
                      onChange={(e) => setJobUrl(e.target.value)}
                      placeholder="https://careers.google.com/..."
                      className="w-full px-3.5 py-2 rounded-xl bg-[#141414] border border-[#262626] text-white text-xs focus:border-[#C7FF4A] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-mono uppercase text-[#A1A1AA] mb-1">
                    Resume Link (Google Drive / GitHub / PDF) *
                  </label>
                  <input
                    type="url"
                    required
                    value={resumeUrl}
                    onChange={(e) => setResumeUrl(e.target.value)}
                    placeholder="https://drive.google.com/file/d/..."
                    className="w-full px-3.5 py-2 rounded-xl bg-[#141414] border border-[#262626] text-white text-xs focus:border-[#C7FF4A] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono uppercase text-[#A1A1AA] mb-1">
                    Your Pitch to Alumni (Highlight top 2 projects &amp; LeetCode stats) *
                  </label>
                  <textarea
                    rows={4}
                    required
                    value={pitch}
                    onChange={(e) => setPitch(e.target.value)}
                    placeholder="Explain why you are an exceptional fit for this specific team at Atria..."
                    className="w-full px-3.5 py-2 rounded-xl bg-[#141414] border border-[#262626] text-white text-xs focus:border-[#C7FF4A] focus:outline-none leading-relaxed"
                  />
                </div>

                <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#262626] font-mono">
                  <button
                    type="button"
                    onClick={() => setShowRequestModal(false)}
                    className="px-4 py-2 rounded-xl border border-[#262626] text-[#A1A1AA] hover:text-white text-xs"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl bg-[#C7FF4A] text-[#050505] font-bold text-xs hover:bg-[#b5f530] transition-all cursor-pointer"
                  >
                    Submit Referral Request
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