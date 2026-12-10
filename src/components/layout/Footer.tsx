import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { GraduationCap, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const Footer: React.FC = () => {
  const location = useLocation();
  const { role } = useAuth();
  if (['/', '/landing', '/login', '/signup', '/forgot-password'].includes(location.pathname)) {
    return null;
  }

  return (
    <footer className="surface-panel border-x-0 border-b-0 text-xs mt-auto pb-20 lg:pb-0">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-6">
          <div className="space-y-2.5 md:col-span-1">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-[#C7FF4A] flex items-center justify-center text-[#09090B]">
                <GraduationCap className="w-4 h-4" />
              </div>
              <span className="font-bold text-sm tracking-tight font-display">Atria Community 2.0</span>
            </div>
            <p className="text-[11px] font-mono uppercase tracking-wider text-zinc-400">
              Connect. Learn. Grow. Achieve.
            </p>
            <p className="text-zinc-400 text-xs leading-relaxed">
              Verified alumni mentorship, career growth intelligence, and meaningful collaboration for Atria Institute of Technology.
            </p>
          </div>

          <div>
            <h4 className="font-semibold mb-2.5 text-xs tracking-wider uppercase font-mono">Core Modules</h4>
            <ul className="space-y-1.5 text-zinc-400">
              <li><Link to="/mentorship" className="hover:text-white transition-colors">Mentorship Hub</Link></li>
              <li><Link to="/career" className="hover:text-white transition-colors">Career Growth Hub</Link></li>
              <li><Link to="/community" className="hover:text-white transition-colors">Professional Community</Link></li>
              <li><Link to="/collaboration" className="hover:text-white transition-colors">Collaboration &amp; Events</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold mb-2.5 text-xs tracking-wider uppercase font-mono">
              {role === 'admin' ? 'Governance' : role === 'mentor' ? 'Mentor Workspace' : 'Growth Intelligence'}
            </h4>
            <ul className="space-y-1.5 text-zinc-400">
              <li>
                <Link
                  to={role === 'admin' ? '/admin/dashboard' : role === 'mentor' ? '/mentor/dashboard' : '/student/dashboard'}
                  className="hover:text-white transition-colors"
                >
                  Personalized Overview
                </Link>
              </li>
              <li><Link to="/career?tab=intelligence" className="hover:text-white transition-colors">Atria Growth Intelligence</Link></li>
              <li><Link to="/messages" className="hover:text-white transition-colors">Communication Center</Link></li>
              <li><Link to="/settings" className="hover:text-white transition-colors">Preferences &amp; Privacy</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold mb-2.5 text-xs tracking-wider uppercase font-mono">Security &amp; Trust</h4>
            <p className="text-zinc-400 mb-2 leading-relaxed">
              All alumni mentor accounts undergo institutional verification prior to appearing in recommendations.
            </p>
            <div className="flex items-center gap-1.5 text-emerald-400 text-xs font-mono">
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span>Supabase Auth &amp; RLS Architecture</span>
            </div>
          </div>
        </div>

        <div className="pt-5 border-t border-white/[0.08] flex flex-col sm:flex-row items-center justify-between gap-3 text-zinc-400 text-[11px] font-mono">
          <p>© {new Date().getFullYear()} Atria Community 2.0 • Atria Institute of Technology.</p>
          <p>Connect. Learn. Grow. Achieve.</p>
        </div>
      </div>
    </footer>
  );
};
