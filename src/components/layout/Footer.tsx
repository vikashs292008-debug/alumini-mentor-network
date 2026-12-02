import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { GraduationCap, ShieldCheck, Heart } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const Footer: React.FC = () => {
  const location = useLocation();
  const { role } = useAuth();
  if (['/', '/login', '/signup', '/forgot-password'].includes(location.pathname)) {
    return null;
  }
  return (
    <footer className="bg-[#050505] text-[#A1A1AA] text-xs border-t border-[#262626] mt-auto font-mono">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          {/* Brand & Mission */}
          <div className="space-y-3 md:col-span-1">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-[#141414] border border-[#262626] flex items-center justify-center text-[#C7FF4A]">
                <GraduationCap className="w-4 h-4 text-[#C7FF4A]" />
              </div>
              <span className="text-white font-bold text-base tracking-tight font-sans">AlumniConnect</span>
            </div>
            <p className="text-[#A1A1AA] text-xs leading-relaxed font-sans">
              Empowering college students through high-impact alumni mentorship, tier-1 placement opportunities, and lifelong professional connections.
            </p>
            <p className="text-[#71717A] text-[11px]">
              Atria Institute of Technology • Team TECH VORTEX
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-white font-bold mb-3 text-xs tracking-wider uppercase">Platform</h4>
            <ul className="space-y-2">
              <li><Link to="/features" className="hover:text-white transition-colors text-[#C7FF4A] font-medium">✨ Features Directory</Link></li>
              <li><Link to="/mentors" className="hover:text-white transition-colors">Find a Mentor</Link></li>
              <li><Link to="/opportunities" className="hover:text-white transition-colors">Career Opportunities</Link></li>
              <li><Link to="/events" className="hover:text-white transition-colors">Campus Events</Link></li>
              <li><Link to="/feed" className="hover:text-white transition-colors">Community Feed</Link></li>
            </ul>
          </div>

          {/* Role-Specific Tools Column */}
          <div>
            {role === 'admin' ? (
              <>
                <h4 className="text-white font-bold mb-3 text-xs tracking-wider uppercase">Governance</h4>
                <ul className="space-y-2">
                  <li><Link to="/admin/dashboard" className="hover:text-white transition-colors">Admin Control Center</Link></li>
                  <li><Link to="/analytics" className="hover:text-white transition-colors">College Analytics</Link></li>
                  <li><Link to="/drives" className="hover:text-white transition-colors">Placement Drives</Link></li>
                  <li><Link to="/events" className="hover:text-white transition-colors">Campus Events</Link></li>
                  <li><Link to="/opportunities" className="hover:text-white transition-colors">Job Moderation</Link></li>
                </ul>
              </>
            ) : role === 'mentor' ? (
              <>
                <h4 className="text-white font-bold mb-3 text-xs tracking-wider uppercase">Mentorship Tools</h4>
                <ul className="space-y-2">
                  <li><Link to="/mentor/dashboard" className="hover:text-white transition-colors">Mentor Hub</Link></li>
                  <li><Link to="/consultation-room" className="hover:text-white transition-colors">1:1 Video Room</Link></li>
                  <li><Link to="/referrals" className="hover:text-white transition-colors">Referrals Desk</Link></li>
                  <li><Link to="/rooms" className="hover:text-white transition-colors">Discussion Rooms</Link></li>
                  <li><Link to="/doubts" className="hover:text-white transition-colors">Student Doubt Box</Link></li>
                </ul>
              </>
            ) : (
              <>
                <h4 className="text-white font-bold mb-3 text-xs tracking-wider uppercase">Productivity 2.0</h4>
                <ul className="space-y-2">
                  <li><Link to="/tasks" className="hover:text-white transition-colors">Task Kanban Board</Link></li>
                  <li><Link to="/focus" className="hover:text-white transition-colors">Focus Mode &amp; Pomodoro</Link></li>
                  <li><Link to="/goals" className="hover:text-white transition-colors">Career Goal Milestones</Link></li>
                  <li><Link to="/habits" className="hover:text-white transition-colors">16-Week Activity Heatmap</Link></li>
                  <li><Link to="/roadmap" className="hover:text-white transition-colors">AI Curriculum Roadmaps</Link></li>
                </ul>
              </>
            )}
          </div>

          {/* Safety & Compliance */}
          <div>
            <h4 className="text-white font-bold mb-3 text-xs tracking-wider uppercase">Integrity &amp; Security</h4>
            <p className="text-[#A1A1AA] mb-2 leading-relaxed font-sans">
              All alumni mentor accounts are verified by the Atria University Administration prior to directory listing.
            </p>
            <div className="flex items-center gap-1.5 text-[#22C55E] text-xs">
              <ShieldCheck className="w-4 h-4 text-[#22C55E]" />
              <span>Row Level Security (RLS) Active</span>
            </div>
          </div>
        </div>

        <div className="pt-6 border-t border-[#262626] flex flex-col sm:flex-row items-center justify-between gap-4 text-[#71717A]">
          <p>© {new Date().getFullYear()} AlumniConnect • Atria Institute of Technology. All rights reserved.</p>
          <p className="flex items-center gap-1 text-[#A1A1AA]">
            Built with <Heart className="w-3.5 h-3.5 text-[#C7FF4A] fill-[#C7FF4A]" /> by Team TECH VORTEX
          </p>
        </div>
      </div>
    </footer>
  );
};
