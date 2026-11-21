import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Globe,
  MapPin,
  Building2,
  Users,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  Search,
} from 'lucide-react';
import { GlobalAlumniGlobe3D, DEFAULT_ALUMNI_HUBS, GlobeHub } from '../components/three/GlobalAlumniGlobe3D';
import { AuroraBackground, Tilt3DCard } from '../components/ui/MotionPrimitives';
import { demoStore } from '../services/demoStore';
import { Badge } from '../components/common/Badge';

export const AlumniUniversePage: React.FC = () => {
  const state = demoStore.getState();
  const [selectedHub, setSelectedHub] = useState<GlobeHub>(DEFAULT_ALUMNI_HUBS[0]);
  const [companyFilter, setCompanyFilter] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');

  const allCompanies = useMemo(() => {
    const set = new Set<string>(['All']);
    DEFAULT_ALUMNI_HUBS.forEach((h) => h.companies.forEach((c) => set.add(c)));
    state.mentorProfiles.forEach((m) => set.add(m.current_company));
    return Array.from(set);
  }, [state.mentorProfiles]);

  const filteredHubs = useMemo(() => {
    return DEFAULT_ALUMNI_HUBS.filter((h) => {
      const matchesCompany =
        companyFilter === 'All' ||
        h.companies.some((c) => c.toLowerCase().includes(companyFilter.toLowerCase()));
      const matchesSearch =
        !searchQuery.trim() ||
        h.city.toLowerCase().includes(searchQuery.toLowerCase()) ||
        h.country.toLowerCase().includes(searchQuery.toLowerCase()) ||
        h.companies.some((c) => c.toLowerCase().includes(searchQuery.toLowerCase()));
      return matchesCompany && matchesSearch;
    });
  }, [companyFilter, searchQuery]);

  const matchedAlumni = useMemo(() => {
    return state.mentorProfiles
      .filter((m) => m.verification_status === 'approved')
      .map((mp) => ({
        profile: state.profiles.find((p) => p.id === mp.profile_id)!,
        mentor: mp,
      }))
      .filter(({ profile, mentor }) => {
        if (!profile) return false;
        const matchesCompany =
          companyFilter === 'All' ||
          mentor.current_company.toLowerCase().includes(companyFilter.toLowerCase());
        const matchesSearch =
          !searchQuery.trim() ||
          profile.full_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          (profile.location || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
          mentor.current_company.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesCompany && matchesSearch;
      });
  }, [state.mentorProfiles, state.profiles, companyFilter, searchQuery]);

  return (
    <AuroraBackground className="min-h-screen text-[#F5F5F5] pb-24 overflow-x-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-500/10 border border-violet-500/30 text-xs font-mono text-cyan-300 mb-3">
              <Globe className="w-3.5 h-3.5 text-cyan-400" />
              <span>3D GLOBAL ALUMNI UNIVERSE • ATRIA FOOTPRINT</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-white">
              Global Alumni <span className="bg-gradient-to-r from-violet-400 to-cyan-400 bg-clip-text text-transparent">Globe &amp; Hubs</span>
            </h1>
            <p className="text-sm text-[#A1A1AA] mt-1 max-w-2xl">
              Explore where Atria Institute of Technology alumni lead engineering teams worldwide. Filter by city or company to connect directly.
            </p>
          </div>

          <Link
            to="/galaxy"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 text-white text-xs font-bold shadow-lg hover:opacity-95 transition-opacity shrink-0 self-start md:self-auto"
          >
            <Sparkles className="w-4 h-4" />
            <span>Open Connection Galaxy</span>
          </Link>
        </div>

        {/* Filters */}
        <div className="glass-panel rounded-2xl p-4 flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 absolute left-3.5 top-3 text-[#71717A]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter by city (Bangalore, San Francisco), country, or company..."
              className="w-full pl-10 pr-4 py-2 rounded-xl bg-[#141414] border border-[#262626] text-xs sm:text-sm text-white placeholder-[#71717A] focus:outline-none focus:border-cyan-400"
            />
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
            {allCompanies.slice(0, 8).map((comp) => (
              <button
                key={comp}
                onClick={() => setCompanyFilter(comp)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                  companyFilter === comp
                    ? 'bg-gradient-to-r from-violet-600 to-cyan-500 text-white'
                    : 'bg-[#141414] border border-[#262626] text-[#A1A1AA] hover:text-white'
                }`}
              >
                {comp}
              </button>
            ))}
          </div>
        </div>

        {/* Main 3D Globe + Hub Roster Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* 3D Interactive Globe */}
          <div className="lg:col-span-7 glass-panel rounded-2xl p-4 sm:p-6 glow-border-violet">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2 text-xs font-mono text-cyan-300">
                <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
                <span>LIVE THREE.JS WEBGL NETWORK</span>
              </div>
              <Badge variant="info" size="sm">
                {filteredHubs.length} Global Hubs
              </Badge>
            </div>

            <GlobalAlumniGlobe3D
              hubs={filteredHubs}
              selectedHubId={selectedHub?.id}
              onSelectHub={(hub) => setSelectedHub(hub)}
              heightClass="h-[380px] sm:h-[460px]"
            />

            {/* City Quick Selector */}
            <div className="mt-4 flex flex-wrap gap-2">
              {filteredHubs.map((h) => (
                <button
                  key={h.id}
                  onClick={() => setSelectedHub(h)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-mono transition-all cursor-pointer flex items-center gap-1.5 ${
                    selectedHub?.id === h.id
                      ? 'bg-[#C7FF4A] text-[#050505] font-bold'
                      : 'bg-[#141414] border border-[#262626] text-[#A1A1AA] hover:text-white'
                  }`}
                >
                  <MapPin className="w-3 h-3" />
                  <span>{h.city}</span>
                  <span className="opacity-70">({h.alumniCount})</span>
                </button>
              ))}
            </div>
          </div>

          {/* Right Panel: Selected City Hub & Matched Alumni */}
          <div className="lg:col-span-5 space-y-5">
            {selectedHub && (
              <Tilt3DCard glowColor="cyan" className="p-6 space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="text-[10px] font-mono uppercase tracking-wider text-cyan-400">
                      Selected Chapter Hub
                    </span>
                    <h2 className="text-2xl font-black text-white">
                      {selectedHub.city}, {selectedHub.country}
                    </h2>
                  </div>
                  <div className="px-3 py-1 rounded-xl bg-violet-500/15 border border-violet-500/30 text-violet-300 font-mono text-xs font-bold">
                    {selectedHub.alumniCount} Alumni
                  </div>
                </div>

                <div>
                  <p className="text-[11px] font-mono text-[#71717A] mb-2 uppercase">
                    Top Hiring Companies in {selectedHub.city}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {selectedHub.companies.map((c) => (
                      <span
                        key={c}
                        className="px-3 py-1 rounded-lg bg-[#141414] border border-[#262626] text-xs font-semibold text-white flex items-center gap-1.5"
                      >
                        <Building2 className="w-3.5 h-3.5 text-cyan-400" />
                        {c}
                      </span>
                    ))}
                  </div>
                </div>
              </Tilt3DCard>
            )}

            <div className="glass-panel rounded-2xl p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <Users className="w-4 h-4 text-violet-400" />
                  <span>Verified Mentors Matching Filter ({matchedAlumni.length})</span>
                </h3>
                <Link to="/mentors" className="text-xs font-mono text-cyan-400 hover:underline">
                  All Mentors →
                </Link>
              </div>

              <div className="space-y-3 max-h-[320px] overflow-y-auto pr-1">
                {matchedAlumni.map(({ profile, mentor }) => (
                  <div
                    key={profile.id}
                    className="p-3.5 rounded-xl bg-[#141414] border border-[#262626] hover:border-cyan-400/40 transition-colors flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={profile.avatar_path || 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150'}
                        alt={profile.full_name}
                        className="w-10 h-10 rounded-xl object-cover border border-[#262626] shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-white flex items-center gap-1 truncate">
                          <span>{profile.full_name}</span>
                          <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                        </p>
                        <p className="text-[11px] text-violet-300 truncate">
                          {mentor.designation} @ {mentor.current_company}
                        </p>
                        <p className="text-[10px] font-mono text-[#71717A] truncate">
                          {profile.location || 'Global Remote'}
                        </p>
                      </div>
                    </div>

                    <Link
                      to={`/mentors/${profile.id}`}
                      className="px-3 py-1.5 rounded-lg bg-[#0C0C0C] border border-[#262626] hover:border-cyan-400 text-[11px] font-bold text-white flex items-center gap-1 shrink-0"
                    >
                      <span>View</span>
                      <ArrowRight className="w-3 h-3" />
                    </Link>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </AuroraBackground>
  );
};
