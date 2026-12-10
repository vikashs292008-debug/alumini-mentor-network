import React from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Newspaper,
  ShieldQuestion,
  MessagesSquare,
  Award,
  Users,
  Sparkles,
} from 'lucide-react';
import { FeedPage } from '../FeedPage';
import { AnonymousDoubtsPage } from '../AnonymousDoubtsPage';
import { DiscussionRoomsPage } from '../DiscussionRoomsPage';
import { AlumniStoriesPage } from '../AlumniStoriesPage';
import { MyNetworkPage } from '../MyNetworkPage';

export type CommunityTab = 'discussions' | 'qa' | 'rooms' | 'stories' | 'network';

export const CommunityHubPage: React.FC<{ initialTab?: CommunityTab }> = ({
  initialTab = 'discussions',
}) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = (searchParams.get('tab') as CommunityTab) || initialTab;

  const setTab = (tab: CommunityTab) => setSearchParams({ tab });

  const tabs: { id: CommunityTab; label: string; icon: React.ElementType }[] = [
    { id: 'discussions', label: 'Professional Feed & Bookmarks', icon: Newspaper },
    { id: 'qa', label: 'Technical & Career Q&A', icon: ShieldQuestion },
    { id: 'rooms', label: 'Topic Discussion Rooms', icon: MessagesSquare },
    { id: 'stories', label: 'Alumni Stories', icon: Award },
    { id: 'network', label: 'Campus Directory', icon: Users },
  ];

  return (
    <div className="min-h-screen app-canvas pb-20">
      <div className="border-b border-white/[0.08] surface-panel border-x-0 border-t-0">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-4 space-y-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-wider text-[#C7FF4A] font-semibold">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Module 4 • Professional Community</span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight font-display">
              Atria Knowledge Sharing, Q&amp;A &amp; Alumni Insights
            </h1>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1" role="tablist" aria-label="Community sections">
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

      {activeTab === 'discussions' && <FeedPage />}
      {activeTab === 'qa' && <AnonymousDoubtsPage />}
      {activeTab === 'rooms' && <DiscussionRoomsPage />}
      {activeTab === 'stories' && <AlumniStoriesPage />}
      {activeTab === 'network' && <MyNetworkPage />}
    </div>
  );
};
