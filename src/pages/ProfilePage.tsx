import React, { useState } from 'react';
import {
  User,
  CheckCircle2,
  Save,
} from 'lucide-react';
import { LinkedInIcon, GitHubIcon } from '../components/common/Icons';
import { Button } from '../components/common/Button';
import { Badge } from '../components/common/Badge';
import { useAuth } from '../context/AuthContext';

export const ProfilePage: React.FC = () => {
  const { profile, mentorProfile, role, updateProfile, updateMentorProfile } = useAuth();

  const [fullName, setFullName] = useState(profile?.full_name || '');
  const [headline, setHeadline] = useState(profile?.headline || '');
  const [bio, setBio] = useState(profile?.bio || '');
  const [location, setLocation] = useState(profile?.location || '');
  const [department, setDepartment] = useState(profile?.department || '');
  const [gradYear, setGradYear] = useState(profile?.graduation_year || 2026);
  const [linkedin, setLinkedin] = useState(profile?.linkedin_url || '');
  const [github, setGithub] = useState(profile?.github_url || '');
  const [isSaving, setIsSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);

  const [company, setCompany] = useState(mentorProfile?.current_company || '');
  const [designation, setDesignation] = useState(mentorProfile?.designation || '');
  const [industry, setIndustry] = useState(mentorProfile?.industry || '');
  const [skills, setSkills] = useState(mentorProfile?.skills.join(', ') || '');

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setSavedSuccess(false);

    await updateProfile({
      full_name: fullName,
      headline,
      bio,
      location,
      department,
      graduation_year: Number(gradYear),
      linkedin_url: linkedin,
      github_url: github,
      profile_completion: 90,
    });

    if (role === 'mentor') {
      await updateMentorProfile({
        current_company: company,
        designation,
        industry,
        skills: skills.split(',').map((s) => s.trim()).filter(Boolean),
      });
    }

    setIsSaving(false);
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  return (
    <div className="min-h-screen bg-[#050505] text-[#F5F5F5] py-8 overflow-x-hidden selection:bg-[#C7FF4A] selection:text-[#050505]">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#141414] border border-[#262626] text-[#C7FF4A] text-xs font-mono mb-2">
            <User className="w-3.5 h-3.5" />
            <span>PROFILE MANAGEMENT</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-white">Edit Your Public Profile</h1>
          <p className="text-xs text-[#A1A1AA] mt-0.5">
            Keep your academic background, professional experience, and links updated.
          </p>
        </div>

        {savedSuccess && (
          <div className="p-3.5 bg-[#C7FF4A]/10 text-[#C7FF4A] border border-[#C7FF4A]/30 rounded-xl text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" />
            <span>Profile changes saved successfully!</span>
          </div>
        )}

        <form onSubmit={handleSave} className="bg-[#0C0C0C] rounded-2xl border border-[#262626] p-6 sm:p-8 shadow-xl space-y-6">
          <div className="flex items-center gap-4 pb-6 border-b border-[#1C1C1C]">
            <img
              src={
                profile?.avatar_path ||
                'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150'
              }
              alt="Avatar"
              className="w-16 h-16 rounded-2xl object-cover border-2 border-[#C7FF4A]/50 shadow-md"
            />
            <div>
              <h3 className="font-bold text-white text-base">{fullName}</h3>
              <p className="text-xs font-mono text-[#A1A1AA]">{profile?.email}</p>
              <div className="mt-1.5">
                <Badge variant="default" size="sm">
                  {role.toUpperCase()}
                </Badge>
              </div>
            </div>
          </div>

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

          <div>
            <label className="block text-xs font-mono text-[#A1A1AA] mb-1">PROFESSIONAL HEADLINE *</label>
            <input
              type="text"
              required
              value={headline}
              onChange={(e) => setHeadline(e.target.value)}
              placeholder="e.g. Staff Engineer @ Google | Cloud & Distributed Systems"
              className="w-full px-3.5 py-2 text-sm bg-[#141414] border border-[#262626] rounded-xl focus:outline-none focus:border-[#C7FF4A] text-white placeholder-[#71717A]"
            />
          </div>

          <div>
            <label className="block text-xs font-mono text-[#A1A1AA] mb-1">BIOGRAPHY / ABOUT ME</label>
            <textarea
              rows={4}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Tell peers or mentors about your journey, interests, and projects..."
              className="w-full px-3.5 py-2 text-sm bg-[#141414] border border-[#262626] rounded-xl focus:outline-none focus:border-[#C7FF4A] text-white placeholder-[#71717A]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-[#1C1C1C]">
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
                value={gradYear}
                onChange={(e) => setGradYear(Number(e.target.value))}
                className="w-full px-3.5 py-2 text-sm bg-[#141414] border border-[#262626] rounded-xl focus:outline-none focus:border-[#C7FF4A] text-white"
              />
            </div>
          </div>

          {role === 'mentor' && (
            <div className="space-y-4 pt-4 border-t border-[#1C1C1C]">
              <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-[#C7FF4A]">
                Alumni Mentor Credentials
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

              <div>
                <label className="block text-xs font-mono text-[#A1A1AA] mb-1">SKILLS (COMMA SEPARATED)</label>
                <input
                  type="text"
                  value={skills}
                  onChange={(e) => setSkills(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-[#141414] border border-[#262626] rounded-xl focus:outline-none focus:border-[#C7FF4A] text-white"
                />
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-[#1C1C1C]">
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
          </div>

          <div className="pt-4 border-t border-[#1C1C1C] flex items-center justify-end">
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
