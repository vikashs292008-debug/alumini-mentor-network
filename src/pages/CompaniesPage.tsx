import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  MapPin,
  Search,
  ChevronRight,
} from 'lucide-react';
import { demoStore } from '../services/demoStore';
import { Badge } from '../components/common/Badge';

export const CompaniesPage: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedIndustry, setSelectedIndustry] = useState('all');

  const companies = demoStore.getCompanies();

  const filteredCompanies = companies.filter((c) => {
    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase();
      if (!c.name.toLowerCase().includes(q) && !c.description.toLowerCase().includes(q)) {
        return false;
      }
    }
    if (selectedIndustry !== 'all' && !c.industry.toLowerCase().includes(selectedIndustry.toLowerCase())) {
      return false;
    }
    return true;
  });

  return (
    <div className="min-h-screen bg-[#050505] text-[#F5F5F5] py-8 overflow-x-hidden selection:bg-[#C7FF4A] selection:text-[#050505]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <Badge variant="default" size="md">
            Global Atria Footprint
          </Badge>
          <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
            Top Companies Employing <span className="text-[#C7FF4A]">Atria Alumni</span>
          </h1>
          <p className="text-sm text-[#A1A1AA]">
            Explore where Atria Institute of Technology graduates work across FAANG, AI research labs, and high-growth tech companies worldwide.
          </p>
        </div>

        <div className="bg-[#0C0C0C] p-4 rounded-2xl border border-[#262626] shadow-xl flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 absolute left-3.5 top-3 text-[#71717A]" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search companies (e.g. Google, Microsoft)..."
              className="w-full pl-10 pr-4 py-2 text-xs bg-[#141414] border border-[#262626] rounded-xl text-white placeholder-[#71717A] focus:outline-none focus:border-[#C7FF4A]"
            />
          </div>

          <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto">
            {['all', 'cloud', 'intelligence', 'fintech', 'networking'].map((ind) => (
              <button
                key={ind}
                type="button"
                onClick={() => setSelectedIndustry(ind)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold shrink-0 transition-colors capitalize cursor-pointer ${
                  selectedIndustry === ind
                    ? 'bg-[#C7FF4A] text-[#050505]'
                    : 'bg-[#141414] border border-[#262626] text-[#A1A1AA] hover:text-white'
                }`}
              >
                {ind === 'all' ? 'All Industries' : ind}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCompanies.map((comp) => (
            <div
              key={comp.id}
              className="bg-[#0C0C0C] rounded-2xl border border-[#262626] hover:border-[#C7FF4A]/40 p-6 shadow-xl transition-all flex flex-col justify-between hover-lift"
            >
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="w-14 h-14 rounded-2xl bg-[#141414] border border-[#262626] flex items-center justify-center p-2.5">
                    <img src={comp.logo} alt={comp.name} className="w-8 h-8 object-contain" />
                  </div>

                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-mono font-bold bg-[#C7FF4A]/10 text-[#C7FF4A] border border-[#C7FF4A]/30">
                    <Users className="w-3.5 h-3.5" />
                    <span>{comp.alumni_count} Alumni</span>
                  </span>
                </div>

                <div>
                  <h3 className="text-lg font-bold text-white">{comp.name}</h3>
                  <p className="text-xs font-mono text-[#C7FF4A]">{comp.industry}</p>
                  <p className="text-xs text-[#A1A1AA] flex items-center gap-1 mt-1">
                    <MapPin className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{comp.headquarters}</span>
                  </p>
                </div>

                <p className="text-xs text-[#A1A1AA] line-clamp-3 leading-relaxed">
                  {comp.description}
                </p>

                {comp.key_alumni && comp.key_alumni.length > 0 && (
                  <div className="pt-3 border-t border-[#1C1C1C] space-y-2">
                    <p className="text-[11px] font-mono font-bold text-[#71717A] uppercase tracking-wider">
                      Featured Alumni Leaders
                    </p>
                    <div className="flex items-center gap-3 flex-wrap">
                      {comp.key_alumni.map((alum) => (
                        <div key={alum.name} className="flex items-center gap-2">
                          <img
                            src={alum.avatar}
                            alt={alum.name}
                            className="w-7 h-7 rounded-full object-cover border border-[#262626]"
                          />
                          <div className="text-left">
                            <p className="text-xs font-bold text-white leading-tight">{alum.name}</p>
                            <p className="text-[10px] font-mono text-[#71717A]">Class of '{alum.batch}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="mt-6 pt-4 border-t border-[#1C1C1C] flex items-center justify-between">
                <Link
                  to="/jobs"
                  className="text-xs font-bold text-[#C7FF4A] hover:underline flex items-center gap-1"
                >
                  <span>View {comp.open_roles_count} Open Roles</span>
                  <ChevronRight className="w-4 h-4" />
                </Link>

                <Link
                  to="/referrals"
                  className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-[#141414] border border-[#262626] hover:border-[#C7FF4A]/40 text-white hover:text-[#C7FF4A] transition-colors"
                >
                  Request Referral
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
