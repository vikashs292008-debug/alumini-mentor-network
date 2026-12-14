import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  User,
  CheckCircle2,
  Save,
  Camera,
  Upload,
  Trash2,
  Globe,
  Sparkles,
  Plus,
  X,
  ExternalLink,
  Copy,
  Shield,
  Clock,
  Briefcase,
  Target,
  Link2,
} from 'lucide-react';
import { LinkedInIcon, GitHubIcon } from '../components/common/Icons';
import { Button } from '../components/common/Button';
import { Badge } from '../components/common/Badge';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { backendApi } from '../services/apiClient';
import { compressAvatarImage } from '../utils/imageUpload';
import { ProfileVisibility } from '../types/database';

const SUGGESTED_SKILLS = [
  'TypeScript',
  'React',
  'Node.js',
  'Python',
  'SQL',
  'System Design',
  'Docker',
  'AWS',
  'Machine Learning',
  'Data Structures',
];

const WEEKDAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

export const ProfilePage: React.FC = () => {
  const { user, profile, mentorProfile, role, updateProfile, updateMentorProfile } = useAuth();
  const toast = useToast();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [fullName, setFullName] = useState(profile?.full_name || '');
  const [avatarPath, setAvatarPath] = useState(profile?.avatar_path || '');
  const [showUrlInput, setShowUrlInput] = useState(false);
  const [avatarUrlDraft, setAvatarUrlDraft] = useState(profile?.avatar_path || '');
  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);

  const [headline, setHeadline] = useState(profile?.headline || '');
  const [bio, setBio] = useState(profile?.bio || '');
  const [location, setLocation] = useState(profile?.location || '');
  const [department, setDepartment] = useState(profile?.department || '');
  const [gradYear, setGradYear] = useState(profile?.graduation_year || 2026);
  const [targetRole, setTargetRole] = useState(profile?.target_role || '');
  const [skillsList, setSkillsList] = useState<string[]>(
    profile?.skills?.length ? profile.skills : mentorProfile?.skills || []
  );
  const [skillDraft, setSkillDraft] = useState('');

  const [linkedin, setLinkedin] = useState(profile?.linkedin_url || '');
  const [github, setGithub] = useState(profile?.github_url || '');
  const [portfolio, setPortfolio] = useState(profile?.portfolio_url || '');
  const [visibility, setVisibility] = useState<ProfileVisibility>(profile?.profile_visibility || 'public');

  const [isSaving, setIsSaving] = useState(false);
  const [isPolishingBio, setIsPolishingBio] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Mentor-specific fields
  const [company, setCompany] = useState(mentorProfile?.current_company || '');
  const [designation, setDesignation] = useState(mentorProfile?.designation || '');
  const [industry, setIndustry] = useState(mentorProfile?.industry || '');
  const [yearsExp, setYearsExp] = useState(mentorProfile?.years_of_experience ?? 2);
  const [maxMentees, setMaxMentees] = useState(mentorProfile?.maximum_active_mentees ?? 5);
  const [mentoringTopics, setMentoringTopics] = useState(
    mentorProfile?.mentoring_topics?.join(', ') || 'Resume Review, Mock Interviews, System Design'
  );
  const [availDays, setAvailDays] = useState<string[]>(
    mentorProfile?.availability?.days || ['Monday', 'Wednesday', 'Friday']
  );
  const [availWindow, setAvailWindow] = useState(
    mentorProfile?.availability?.time_window || '18:00 - 20:00 IST'
  );
  const [availMode, setAvailMode] = useState(mentorProfile?.availability?.mode || 'virtual');

  // Re-sync local form state when Supabase profile finishes loading
  useEffect(() => {
    if (!profile) return;
    setFullName(profile.full_name || '');
    setAvatarPath(profile.avatar_path || '');
    setAvatarUrlDraft(profile.avatar_path || '');
    setHeadline(profile.headline || '');
    setBio(profile.bio || '');
    setLocation(profile.location || '');
    setDepartment(profile.department || '');
    setGradYear(profile.graduation_year || 2026);
    setTargetRole(profile.target_role || '');
    setLinkedin(profile.linkedin_url || '');
    setGithub(profile.github_url || '');
    setPortfolio(profile.portfolio_url || '');
    setVisibility(profile.profile_visibility || 'public');
    if (profile.skills?.length) setSkillsList(profile.skills);
  }, [profile]);

  useEffect(() => {
    if (!mentorProfile) return;
    setCompany(mentorProfile.current_company || '');
    setDesignation(mentorProfile.designation || '');
    setIndustry(mentorProfile.industry || '');
    setYearsExp(mentorProfile.years_of_experience ?? 2);
    setMaxMentees(mentorProfile.maximum_active_mentees ?? 5);
    if (mentorProfile.skills?.length) setSkillsList(mentorProfile.skills);
    if (mentorProfile.mentoring_topics?.length) {
      setMentoringTopics(mentorProfile.mentoring_topics.join(', '));
    }
    if (mentorProfile.availability?.days?.length) setAvailDays(mentorProfile.availability.days);
    if (mentorProfile.availability?.time_window) setAvailWindow(mentorProfile.availability.time_window);
    if (mentorProfile.availability?.mode) setAvailMode(mentorProfile.availability.mode);
  }, [mentorProfile]);

  const fallbackAvatar = `https://ui-avatars.com/api/?name=${encodeURIComponent(
    fullName || profile?.full_name || 'Atria Member'
  )}&background=18181c&color=c7ff4a&size=256`;

  const completionPercent = useMemo(() => {
    const checks = [
      Boolean(fullName.trim()),
      Boolean(avatarPath.trim()),
      Boolean(headline.trim()),
      Boolean(bio.trim().length >= 20),
      Boolean(location.trim()),
      Boolean(department.trim()),
      skillsList.length >= 2,
      Boolean(linkedin.trim() || github.trim() || portfolio.trim()),
      Boolean(role === 'mentor' ? company.trim() && designation.trim() : targetRole.trim()),
    ];
    return Math.round((checks.filter(Boolean).length / checks.length) * 100);
  }, [avatarPath, bio, company, department, designation, fullName, github, headline, linkedin, location, portfolio, role, skillsList.length, targetRole]);

  const handlePhotoSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setIsUploadingPhoto(true);
    setErrorMsg('');
    try {
      const compressed = await compressAvatarImage(file, 256);
      setAvatarPath(compressed);
      setAvatarUrlDraft(compressed);
      await updateProfile({ avatar_path: compressed, profile_completion: Math.max(completionPercent, 60) });
      toast.celebrate('Profile photo uploaded and saved!');
    } catch (err: any) {
      const msg = err?.message || 'Could not process the selected image.';
      setErrorMsg(msg);
      toast.error(msg);
    } finally {
      setIsUploadingPhoto(false);
    }
  };

  const handleApplyAvatarUrl = async () => {
    const trimmed = avatarUrlDraft.trim();
    if (!trimmed) return;
    if (!/^https?:\/\//i.test(trimmed) && !trimmed.startsWith('data:image/')) {
      setErrorMsg('Enter a valid image URL starting with https:// or upload a file.');
      return;
    }
    setErrorMsg('');
    setAvatarPath(trimmed);
    setShowUrlInput(false);
    await updateProfile({ avatar_path: trimmed });
    toast.success('Profile photo updated!');
  };

  const handleRemovePhoto = async () => {
    setAvatarPath('');
    setAvatarUrlDraft('');
    await updateProfile({ avatar_path: '' });
    toast.info('Custom profile photo removed.');
  };

  const addSkill = (rawSkill?: string) => {
    const cleaned = (rawSkill ?? skillDraft).trim();
    if (!cleaned) return;
    if (!skillsList.some((s) => s.toLowerCase() === cleaned.toLowerCase())) {
      setSkillsList((prev) => [...prev, cleaned]);
    }
    if (!rawSkill) setSkillDraft('');
  };

  const removeSkill = (skill: string) => {
    setSkillsList((prev) => prev.filter((s) => s !== skill));
  };

  const toggleAvailDay = (day: string) => {
    setAvailDays((prev) => (prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]));
  };

  const handleAiPolishBio = async () => {
    setIsPolishingBio(true);
    setErrorMsg('');
    const sourceText =
      bio.trim() ||
      `${fullName || 'Engineering student'} in ${department || 'Computer Science'} targeting ${
        targetRole || 'Software Engineering'
      } roles with skills in ${skillsList.slice(0, 4).join(', ') || 'full-stack engineering'}.`;

    try {
      const res = await backendApi.rewriteResumeBullet(
        sourceText,
        targetRole || (role === 'mentor' ? `${designation} @ ${company}` : 'Software Engineer')
      );
      if (res?.rewritten) {
        setBio(res.rewritten);
        if (!headline.trim()) {
          setHeadline(
            role === 'mentor' && company && designation
              ? `${designation} @ ${company} | Atria Alumni Mentor`
              : `${targetRole || 'Aspiring Software Engineer'} | ${department || 'Atria Tech'}`
          );
        }
        toast.success('Polished your professional bio using AI!');
      }
    } catch {
      const polished = `${fullName || 'Atria Member'} — ${department || 'Engineering'} (${gradYear}). Focused on ${
        targetRole || (role === 'mentor' ? `${designation || 'Engineering Leadership'} at ${company || 'Tech'}` : 'Software Engineering & System Design')
      } with hands-on experience in ${skillsList.slice(0, 5).join(', ') || 'modern full-stack development'}.`;
      setBio(polished);
      toast.info('Applied structured profile bio enhancement.');
    } finally {
      setIsPolishingBio(false);
    }
  };

  const handleCopyPublicLink = () => {
    if (!user?.id) return;
    const url = `${window.location.origin}/in/${user.id}`;
    void navigator.clipboard?.writeText(url);
    toast.success('Public profile URL copied to clipboard!');
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setSavedSuccess(false);
    setErrorMsg('');

    await updateProfile({
      full_name: fullName.trim(),
      avatar_path: avatarPath.trim() || undefined,
      headline: headline.trim(),
      bio: bio.trim(),
      location: location.trim(),
      department: department.trim(),
      graduation_year: Number(gradYear),
      target_role: targetRole.trim() || undefined,
      skills: skillsList,
      linkedin_url: linkedin.trim(),
      github_url: github.trim(),
      portfolio_url: portfolio.trim(),
      profile_visibility: visibility,
      profile_completion: completionPercent,
    });

    if (role === 'mentor') {
      await updateMentorProfile({
        current_company: company.trim(),
        designation: designation.trim(),
        industry: industry.trim(),
        years_of_experience: Number(yearsExp) || 1,
        maximum_active_mentees: Math.max(1, Number(maxMentees) || 5),
        skills: skillsList,
        mentoring_topics: mentoringTopics
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean),
        availability: {
          days: availDays.length ? availDays : ['Monday', 'Wednesday'],
          time_window: availWindow.trim() || '18:00 - 20:00 IST',
          mode: availMode,
          notice_period_days: mentorProfile?.availability?.notice_period_days ?? 2,
        },
      });
    }

    setIsSaving(false);
    setSavedSuccess(true);
    toast.celebrate('Profile changes saved and synced!');
    setTimeout(() => setSavedSuccess(false), 3500);
  };

  return (
    <div className="min-h-screen bg-[#050505] text-[#F5F5F5] py-8 overflow-x-clip selection:bg-[#C7FF4A] selection:text-[#050505]">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#141414] border border-[#262626] text-[#C7FF4A] text-xs font-mono mb-2">
              <User className="w-3.5 h-3.5" />
              <span>PROFILE STUDIO</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-white">Edit Your Public Profile</h1>
            <p className="text-xs text-[#A1A1AA] mt-0.5">
              Upload your profile photo, showcase your skills, and customize how peers &amp; mentors see you.
            </p>
          </div>

          {user && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCopyPublicLink}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#141414] border border-[#262626] hover:border-[#C7FF4A]/40 text-xs font-mono text-[#D4D4D8] cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5 text-[#C7FF4A]" />
                <span>Copy Link</span>
              </button>
              <Link
                to={`/in/${user.id}`}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#C7FF4A]/15 border border-[#C7FF4A]/35 text-xs font-bold text-[#C7FF4A] hover:bg-[#C7FF4A]/25"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>View Public Profile</span>
              </Link>
            </div>
          )}
        </div>

        {/* Profile Completion Progress Banner */}
        <div className="bg-[#0C0C0C] rounded-2xl border border-[#262626] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-mono">
              <span className="text-[#A1A1AA]">PROFILE STRENGTH</span>
              <span className="text-[#C7FF4A] font-bold">{completionPercent}%</span>
            </div>
            <p className="text-xs text-[#71717A]">
              {completionPercent >= 90
                ? 'All-Star Profile! Mentors & recruiters can discover you easily.'
                : 'Add a profile photo, skills, and social links to reach All-Star visibility.'}
            </p>
          </div>
          <div className="w-full sm:w-56 h-2.5 rounded-full bg-[#141414] border border-[#262626] overflow-hidden">
            <div
              className="h-full bg-[#C7FF4A] transition-all duration-300"
              style={{ width: `${completionPercent}%` }}
            />
          </div>
        </div>

        {errorMsg && (
          <div className="p-3.5 bg-red-950/40 text-red-300 border border-red-800 rounded-xl text-xs">
            {errorMsg}
          </div>
        )}

        {savedSuccess && (
          <div className="p-3.5 bg-[#C7FF4A]/10 text-[#C7FF4A] border border-[#C7FF4A]/30 rounded-xl text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" />
            <span>Profile changes saved and synchronized!</span>
          </div>
        )}

        <form onSubmit={handleSave} className="bg-[#0C0C0C] rounded-2xl border border-[#262626] p-6 sm:p-8 shadow-xl space-y-6">
          {/* Interactive Photo Upload Section */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#1C1C1C]">
            <div className="flex items-center gap-4">
              <div className="relative group shrink-0">
                <img
                  src={avatarPath || fallbackAvatar}
                  alt={fullName || 'Avatar'}
                  className="w-20 h-20 rounded-2xl object-cover border-2 border-[#C7FF4A]/50 shadow-md bg-[#141414]"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isUploadingPhoto}
                  title="Upload profile photo"
                  aria-label="Upload profile photo"
                  className="absolute -bottom-1.5 -right-1.5 w-8 h-8 rounded-xl bg-[#C7FF4A] text-[#050505] flex items-center justify-center shadow-lg hover:bg-[#b8f53a] cursor-pointer"
                >
                  <Camera className="w-4 h-4" />
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/gif"
                  onChange={handlePhotoSelect}
                  className="hidden"
                />
              </div>

              <div>
                <h3 className="font-bold text-white text-base">{fullName || 'Atria Member'}</h3>
                <p className="text-xs font-mono text-[#A1A1AA]">{profile?.email}</p>
                <div className="mt-1.5 flex items-center gap-2">
                  <Badge variant="default" size="sm">
                    {role.toUpperCase()}
                  </Badge>
                  <span className="text-[11px] font-mono text-[#71717A] capitalize">
                    • {visibility} visibility
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={isUploadingPhoto}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#C7FF4A] hover:bg-[#b8f53a] text-[#050505] text-xs font-bold cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>{isUploadingPhoto ? 'Uploading...' : 'Upload Photo'}</span>
              </button>
              <button
                type="button"
                onClick={() => setShowUrlInput((prev) => !prev)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#141414] border border-[#262626] hover:border-[#C7FF4A]/40 text-xs font-medium text-[#D4D4D8] cursor-pointer"
              >
                <Link2 className="w-3.5 h-3.5" />
                <span>Image URL</span>
              </button>
              {avatarPath && (
                <button
                  type="button"
                  onClick={handleRemovePhoto}
                  className="inline-flex items-center gap-1 px-2.5 py-2 rounded-xl bg-[#141414] border border-[#262626] hover:border-rose-500/40 text-xs text-rose-400 cursor-pointer"
                  title="Remove custom photo"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {showUrlInput && (
            <div className="p-3.5 bg-[#141414] border border-[#262626] rounded-xl flex flex-col sm:flex-row gap-2">
              <input
                type="url"
                value={avatarUrlDraft}
                onChange={(e) => setAvatarUrlDraft(e.target.value)}
                placeholder="https://example.com/your-photo.jpg"
                className="flex-1 px-3 py-2 text-xs bg-[#0C0C0C] border border-[#262626] rounded-lg text-white focus:outline-none focus:border-[#C7FF4A]"
              />
              <button
                type="button"
                onClick={handleApplyAvatarUrl}
                className="px-4 py-2 rounded-lg bg-[#C7FF4A] text-[#050505] text-xs font-bold cursor-pointer"
              >
                Apply URL
              </button>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-mono text-[#A1A1AA] mb-1">FULL NAME *</label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full px-3.5 py-2 text-sm bg-[#141414] border border-[#262626] rounded-xl focus:outline-none focus:border-[#C7FF4A] text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-mono text-[#A1A1AA] mb-1">LOCATION</label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g. Bangalore, India"
                className="w-full px-3.5 py-2 text-sm bg-[#141414] border border-[#262626] rounded-xl focus:outline-none focus:border-[#C7FF4A] text-white placeholder-[#71717A]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-mono text-[#A1A1AA] mb-1">PROFESSIONAL HEADLINE *</label>
              <input
                type="text"
                required
                value={headline}
                onChange={(e) => setHeadline(e.target.value)}
                placeholder="e.g. Full-Stack Engineer | AI & Distributed Systems"
                className="w-full px-3.5 py-2 text-sm bg-[#141414] border border-[#262626] rounded-xl focus:outline-none focus:border-[#C7FF4A] text-white placeholder-[#71717A]"
              />
            </div>

            <div>
              <label className="block text-xs font-mono text-[#A1A1AA] mb-1 flex items-center gap-1.5">
                <Target className="w-3.5 h-3.5 text-[#C7FF4A]" /> TARGET CAREER ROLE
              </label>
              <input
                type="text"
                value={targetRole}
                onChange={(e) => setTargetRole(e.target.value)}
                placeholder="e.g. Software Engineer / ML Engineer"
                className="w-full px-3.5 py-2 text-sm bg-[#141414] border border-[#262626] rounded-xl focus:outline-none focus:border-[#C7FF4A] text-white placeholder-[#71717A]"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-xs font-mono text-[#A1A1AA]">BIOGRAPHY / ABOUT ME</label>
              <button
                type="button"
                onClick={handleAiPolishBio}
                disabled={isPolishingBio}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#C7FF4A]/15 hover:bg-[#C7FF4A]/25 border border-[#C7FF4A]/30 text-[11px] font-mono text-[#C7FF4A] cursor-pointer"
              >
                <Sparkles className="w-3 h-3" />
                <span>{isPolishingBio ? 'Polishing...' : 'AI Polish Bio'}</span>
              </button>
            </div>
            <textarea
              rows={4}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Tell peers or mentors about your journey, interests, and projects..."
              className="w-full px-3.5 py-2 text-sm bg-[#141414] border border-[#262626] rounded-xl focus:outline-none focus:border-[#C7FF4A] text-white placeholder-[#71717A]"
            />
          </div>

          {/* Interactive Skills Tag Builder (Available to Students, Mentors & Admins) */}
          <div className="space-y-3 pt-4 border-t border-[#1C1C1C]">
            <label className="block text-xs font-mono text-[#A1A1AA]">SKILLS &amp; TECH STACK</label>
            <div className="flex flex-wrap gap-2">
              {skillsList.map((skill) => (
                <span
                  key={skill}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#C7FF4A]/15 border border-[#C7FF4A]/35 text-xs font-mono text-[#C7FF4A]"
                >
                  <span>{skill}</span>
                  <button
                    type="button"
                    onClick={() => removeSkill(skill)}
                    aria-label={`Remove ${skill}`}
                    className="hover:text-white cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
              {skillsList.length === 0 && (
                <span className="text-xs text-[#71717A]">No skills added yet — add skills below for better mentor matching.</span>
              )}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={skillDraft}
                onChange={(e) => setSkillDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addSkill();
                  }
                }}
                placeholder="Type a skill (e.g. React, PostgreSQL) and press Enter"
                className="flex-1 px-3.5 py-2 text-xs bg-[#141414] border border-[#262626] rounded-xl focus:outline-none focus:border-[#C7FF4A] text-white placeholder-[#71717A]"
              />
              <button
                type="button"
                onClick={() => addSkill()}
                className="px-3.5 py-2 rounded-xl bg-[#141414] border border-[#262626] hover:border-[#C7FF4A]/40 text-xs font-semibold text-white inline-flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5 text-[#C7FF4A]" /> Add
              </button>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[10px] font-mono text-[#71717A]">Quick add:</span>
              {SUGGESTED_SKILLS.filter((s) => !skillsList.includes(s))
                .slice(0, 6)
                .map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => addSkill(s)}
                    className="px-2 py-0.5 rounded-md bg-[#141414] border border-[#262626] hover:border-[#C7FF4A]/40 text-[11px] font-mono text-[#A1A1AA] hover:text-white cursor-pointer"
                  >
                    + {s}
                  </button>
                ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-[#1C1C1C]">
            <div>
              <label className="block text-xs font-mono text-[#A1A1AA] mb-1">DEPARTMENT</label>
              <input
                type="text"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full px-3.5 py-2 text-sm bg-[#141414] border border-[#262626] rounded-xl focus:outline-none focus:border-[#C7FF4A] text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-mono text-[#A1A1AA] mb-1">GRADUATION YEAR</label>
              <input
                type="number"
                min={1970}
                max={2035}
                value={gradYear}
                onChange={(e) => setGradYear(Number(e.target.value))}
                className="w-full px-3.5 py-2 text-sm bg-[#141414] border border-[#262626] rounded-xl focus:outline-none focus:border-[#C7FF4A] text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-mono text-[#A1A1AA] mb-1 flex items-center gap-1">
                <Shield className="w-3.5 h-3.5 text-[#C7FF4A]" /> VISIBILITY
              </label>
              <select
                value={visibility}
                onChange={(e) => setVisibility(e.target.value as ProfileVisibility)}
                className="w-full px-3 py-2 text-sm bg-[#141414] border border-[#262626] rounded-xl focus:outline-none focus:border-[#C7FF4A] text-white"
              >
                <option value="public">Public (Atria Network &amp; Directory)</option>
                <option value="network">Connected Peers &amp; Mentors</option>
                <option value="private">Private (Hidden from Search)</option>
              </select>
            </div>
          </div>

          {role === 'mentor' && (
            <div className="space-y-4 pt-4 border-t border-[#1C1C1C]">
              <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-[#C7FF4A] flex items-center gap-1.5">
                <Briefcase className="w-3.5 h-3.5" /> Alumni Mentor Credentials &amp; Availability
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-mono text-[#A1A1AA] mb-1">COMPANY</label>
                  <input
                    type="text"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-[#141414] border border-[#262626] rounded-xl focus:outline-none focus:border-[#C7FF4A] text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono text-[#A1A1AA] mb-1">DESIGNATION</label>
                  <input
                    type="text"
                    value={designation}
                    onChange={(e) => setDesignation(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-[#141414] border border-[#262626] rounded-xl focus:outline-none focus:border-[#C7FF4A] text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono text-[#A1A1AA] mb-1">INDUSTRY</label>
                  <input
                    type="text"
                    value={industry}
                    onChange={(e) => setIndustry(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-[#141414] border border-[#262626] rounded-xl focus:outline-none focus:border-[#C7FF4A] text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-mono text-[#A1A1AA] mb-1">YEARS EXPERIENCE</label>
                  <input
                    type="number"
                    min={0}
                    max={50}
                    value={yearsExp}
                    onChange={(e) => setYearsExp(Number(e.target.value))}
                    className="w-full px-3 py-2 text-sm bg-[#141414] border border-[#262626] rounded-xl focus:outline-none focus:border-[#C7FF4A] text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono text-[#A1A1AA] mb-1">MAX ACTIVE MENTEES</label>
                  <input
                    type="number"
                    min={1}
                    max={30}
                    value={maxMentees}
                    onChange={(e) => setMaxMentees(Number(e.target.value))}
                    className="w-full px-3 py-2 text-sm bg-[#141414] border border-[#262626] rounded-xl focus:outline-none focus:border-[#C7FF4A] text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono text-[#A1A1AA] mb-1">SESSION MODE</label>
                  <select
                    value={availMode}
                    onChange={(e) => setAvailMode(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-[#141414] border border-[#262626] rounded-xl focus:outline-none focus:border-[#C7FF4A] text-white"
                  >
                    <option value="virtual">Virtual (Google Meet / Zoom)</option>
                    <option value="hybrid">Hybrid (Virtual &amp; On-Campus)</option>
                    <option value="in_person">On-Campus In Person</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-mono text-[#A1A1AA] mb-1">MENTORING TOPICS (COMMA SEPARATED)</label>
                  <input
                    type="text"
                    value={mentoringTopics}
                    onChange={(e) => setMentoringTopics(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-[#141414] border border-[#262626] rounded-xl focus:outline-none focus:border-[#C7FF4A] text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono text-[#A1A1AA] mb-1 flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" /> PREFERRED TIME WINDOW
                  </label>
                  <input
                    type="text"
                    value={availWindow}
                    onChange={(e) => setAvailWindow(e.target.value)}
                    placeholder="e.g. 18:00 - 20:00 IST"
                    className="w-full px-3 py-2 text-sm bg-[#141414] border border-[#262626] rounded-xl focus:outline-none focus:border-[#C7FF4A] text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono text-[#A1A1AA] mb-1.5">AVAILABLE DAYS</label>
                <div className="flex flex-wrap gap-1.5">
                  {WEEKDAYS.map((day) => {
                    const active = availDays.includes(day);
                    return (
                      <button
                        key={day}
                        type="button"
                        onClick={() => toggleAvailDay(day)}
                        className={`px-2.5 py-1 rounded-lg text-xs font-mono border cursor-pointer transition-colors ${
                          active
                            ? 'bg-[#C7FF4A]/20 border-[#C7FF4A] text-[#C7FF4A]'
                            : 'bg-[#141414] border-[#262626] text-[#71717A] hover:text-white'
                        }`}
                      >
                        {day.slice(0, 3)}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-[#1C1C1C]">
            <div>
              <label className="block text-xs font-mono text-[#A1A1AA] mb-1">LINKEDIN URL</label>
              <div className="relative">
                <div className="absolute left-3 top-3 text-[#71717A]">
                  <LinkedInIcon className="w-4 h-4" />
                </div>
                <input
                  type="url"
                  value={linkedin}
                  onChange={(e) => setLinkedin(e.target.value)}
                  placeholder="https://linkedin.com/in/..."
                  className="w-full pl-9 pr-3 py-2 text-sm bg-[#141414] border border-[#262626] rounded-xl focus:outline-none focus:border-[#C7FF4A] text-white placeholder-[#71717A]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-mono text-[#A1A1AA] mb-1">GITHUB URL</label>
              <div className="relative">
                <div className="absolute left-3 top-3 text-[#71717A]">
                  <GitHubIcon className="w-4 h-4" />
                </div>
                <input
                  type="url"
                  value={github}
                  onChange={(e) => setGithub(e.target.value)}
                  placeholder="https://github.com/..."
                  className="w-full pl-9 pr-3 py-2 text-sm bg-[#141414] border border-[#262626] rounded-xl focus:outline-none focus:border-[#C7FF4A] text-white placeholder-[#71717A]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-mono text-[#A1A1AA] mb-1">PORTFOLIO / WEBSITE</label>
              <div className="relative">
                <Globe className="w-4 h-4 absolute left-3 top-3 text-[#71717A]" />
                <input
                  type="url"
                  value={portfolio}
                  onChange={(e) => setPortfolio(e.target.value)}
                  placeholder="https://yourportfolio.dev"
                  className="w-full pl-9 pr-3 py-2 text-sm bg-[#141414] border border-[#262626] rounded-xl focus:outline-none focus:border-[#C7FF4A] text-white placeholder-[#71717A]"
                />
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-[#1C1C1C] flex items-center justify-between gap-3">
            <span className="text-xs font-mono text-[#71717A]">
              Saved changes reflect immediately across Mentorship, Feed, and Public Profile.
            </span>
            <Button
              type="submit"
              variant="primary"
              size="md"
              isLoading={isSaving}
              leftIcon={<Save className="w-4 h-4" />}
            >
              Save Profile Changes
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};
