import React from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Code,
  Calendar,
  Building2,
  Users,
  Rocket,
  Sparkles,
} from 'lucide-react';
import { ProjectsShowcasePage } from '../ProjectsShowcasePage';
import { EventsPage } from '../EventsPage';
import { PlacementDrivesPage } from '../PlacementDrivesPage';
import { CampusSquadsPage } from '../CampusSquadsPage';
import { StartupsPage } from '../StartupsPage';

export type CollaborationTab = 'projects' | 'events' | 'drives' | 'squads' | 'startups';

export const CollaborationHubPage: React.FC<{ initialTab?: CollaborationTab }> = ({
  initialTab = 'projects',
}) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = (searchParams.get('tab') as CollaborationTab) || initialTab;

  const setTab = (tab: CollaborationTab) => setSearchParams({ tab });

  const tabs: { id: CollaborationTab; label: string; icon: React.ElementType }[] = [
    { id: 'projects', label: 'Project Showcase & Teams', icon: Code },
    { id: 'events', label: 'Workshops & Alumni Events', icon: Calendar },
    { id: 'drives', label: 'Placement Drives', icon: Building2 },
    { id: 'squads', label: 'Study & Hackathon Squads', icon: Users },
    { id: 'startups', label: 'Startup Pitches', icon: Rocket },
  ];

  return (
    <div className="min-h-screen app-canvas pb-20">
      <div className="border-b border-white/[0.08] surface-panel border-x-0 border-t-0">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-4 space-y-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-wider text-[#C7FF4A] font-semibold">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Module 5 • Collaboration &amp; Events</span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight font-display">
              Capstones, Team Formation, Hackathons &amp; Workshops
            </h1>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1" role="tablist" aria-label="Collaboration sections">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  role="tab"
                  aria-selected={active}
                  onClick={() => setTab(tab.id)}
                  className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                    active ? 'bg-[#C7FF4A] text-[#09090B]' : 'surface-inset text-zinc-400 hover:text-white'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {activeTab === 'projects' && <ProjectsShowcasePage />}
      {activeTab === 'events' && <EventsPage />}
      {activeTab === 'drives' && <PlacementDrivesPage />}
      {activeTab === 'squads' && <CampusSquadsPage />}
      {activeTab === 'startups' && <StartupsPage />}
    </div>
  );
};
