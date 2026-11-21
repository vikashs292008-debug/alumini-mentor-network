import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Award,
  Building2,
  MapPin,
  Sparkles,
  ArrowRight,
  GraduationCap,
} from 'lucide-react';
import { AuroraBackground, TextReveal, Tilt3DCard } from '../components/ui/MotionPrimitives';
import { demoStore } from '../services/demoStore';
import { Badge } from '../components/common/Badge';

export const AlumniStoriesPage: React.FC = () => {
  const stories = demoStore.getAlumniStories();
  const [selectedDept, setSelectedDept] = useState<string>('All');

  const filtered = stories.filter(
    (s) => selectedDept === 'All' || s.department.includes(selectedDept)
  );

  return (
    <AuroraBackground className="min-h-screen text-[#F5F5F5] pb-24 overflow-x-hidden">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-500/15 border border-violet-500/30 text-xs font-mono text-cyan-300 mb-3">
              <Award className="w-3.5 h-3.5" />
              <span>ATRIA ALUMNI JOURNEYS</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-black text-white">
              Success Stories &amp; <span className="bg-gradient-to-r from-violet-400 to-cyan-400 bg-clip-text text-transparent">Career Timelines</span>
            </h1>
            <p className="text-sm text-[#A1A1AA] mt-1">
              Follow step-by-step animated career progressions from Atria classrooms to global engineering leadership.
            </p>
          </div>

          <div className="flex gap-2">
            {['All', 'Computer Science', 'Mechanical'].map((dept) => (
              <button
                key={dept}
                onClick={() => setSelectedDept(dept)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer ${
                  selectedDept === dept
                    ? 'bg-gradient-to-r from-violet-600 to-cyan-500 text-white'
                    : 'bg-[#141414] border border-[#262626] text-[#A1A1AA]'
                }`}
              >
                {dept}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-8">
          {filtered.map((story) => (
            <Tilt3DCard key={story.id} glowColor="violet" className="p-6 sm:p-8 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#262626] pb-5">
                <div className="flex items-center gap-4">
                  <img
                    src={story.avatar_path || 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150'}
                    alt={story.alumni_name}
                    className="w-16 h-16 rounded-2xl object-cover border border-cyan-400/40"
                  />
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-xl font-black text-white">{story.alumni_name}</h2>
                      <Badge variant="info" size="sm">Class of {story.graduation_year}</Badge>
                    </div>
                    <p className="text-xs text-cyan-300 font-semibold mt-0.5">
                      {story.current_role} @ {story.current_company}
                    </p>
                    <p className="text-[11px] font-mono text-[#71717A] flex items-center gap-2 mt-1">
                      <MapPin className="w-3.5 h-3.5" /> {story.city} • <GraduationCap className="w-3.5 h-3.5" /> {story.department}
                    </p>
                  </div>
                </div>

                <Link
                  to="/mentors"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#141414] border border-[#262626] hover:border-cyan-400 text-xs font-bold text-white shrink-0"
                >
                  <span>Connect w/ Mentors</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              <h3 className="text-base font-bold text-[#F5F5F5] flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#C7FF4A]" />
                <span>{story.headline}</span>
              </h3>

              {/* Animated Vertical Career Timeline */}
              <div className="relative pl-6 border-l-2 border-violet-500/40 space-y-5">
                {story.milestones.map((ms, idx) => (
                  <TextReveal key={`${story.id}-${ms.year}`} delay={idx * 0.1}>
                    <div className="relative">
                      <span className="absolute -left-[31px] top-1 w-3.5 h-3.5 rounded-full bg-gradient-to-r from-violet-500 to-cyan-400 ring-4 ring-[#0C0C0C]" />
                      <div className="p-4 rounded-xl bg-[#141414] border border-[#262626]">
                        <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                          <span className="text-xs font-mono font-bold text-cyan-300">{ms.year}</span>
                          <span className="text-xs font-mono text-[#A1A1AA] flex items-center gap-1">
                            <Building2 className="w-3 h-3" /> {ms.company}
                          </span>
                        </div>
                        <p className="text-sm font-bold text-white">{ms.role}</p>
                        <p className="text-xs text-[#A1A1AA] mt-1">{ms.highlight}</p>
                      </div>
                    </div>
                  </TextReveal>
                ))}
              </div>
            </Tilt3DCard>
          ))}
        </div>
      </div>
    </AuroraBackground>
  );
};
