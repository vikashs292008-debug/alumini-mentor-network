import React, { useState, useMemo } from 'react';
import {
  Calendar,
  Clock,
  Users,
  Video,
  CheckCircle2,
  Building2,
} from 'lucide-react';
import { Button } from '../components/common/Button';
import { Badge } from '../components/common/Badge';
import { useAuth } from '../context/AuthContext';
import { demoStore } from '../services/demoStore';

export const EventsPage: React.FC = () => {
  const { user } = useAuth();
  const state = demoStore.getState();
  const [filterCategory, setFilterCategory] = useState<string>('all');

  const categories = ['Panel Discussion', 'Workshop', 'Career Fair', 'Networking', 'Webinar'];

  const eventsWithStatus = useMemo(() => {
    return state.events
      .filter((e) => filterCategory === 'all' || e.category === filterCategory)
      .map((evt) => {
        const isRegistered = state.eventRegistrations.some(
          (r) => r.eventId === evt.id && r.userId === user?.id
        );
        const organizer = state.profiles.find((p) => p.id === evt.organizer_id);
        const isFull = evt.registered_count >= evt.capacity;
        return {
          ...evt,
          isRegistered,
          organizerName: organizer?.full_name || 'Atria Alumni Office',
          isFull,
        };
      });
  }, [state.events, state.eventRegistrations, user?.id, filterCategory, state.profiles]);

  const handleRegister = (eventId: string) => {
    if (!user) {
      alert('Please log in to register for events.');
      return;
    }
    try {
      demoStore.registerEvent(eventId, user.id);
    } catch (err: any) {
      alert(err.message || 'Registration failed.');
    }
  };

  const handleCancelRegistration = (eventId: string) => {
    if (!user) return;
    if (window.confirm('Cancel your RSVP for this event?')) {
      demoStore.cancelEventRegistration(eventId, user.id);
    }
  };

  return (
    <div className="min-h-screen bg-[#050505] text-[#F5F5F5] py-8 overflow-x-hidden selection:bg-[#C7FF4A] selection:text-[#050505]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#141414] border border-[#262626] text-[#C7FF4A] text-xs font-mono mb-2">
            <Calendar className="w-3.5 h-3.5" />
            <span>CAMPUS &amp; VIRTUAL WORKSHOPS</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
            Events &amp; <span className="text-[#C7FF4A]">Industry Summits</span>
          </h1>
          <p className="text-xs sm:text-sm text-[#A1A1AA] mt-1">
            Interactive tech panels, mock interview marathons, system design masterclasses, and Atria career fairs.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setFilterCategory('all')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
              filterCategory === 'all'
                ? 'bg-[#C7FF4A] text-[#050505]'
                : 'bg-[#0C0C0C] border border-[#262626] text-[#A1A1AA] hover:text-white hover:bg-[#141414]'
            }`}
          >
            All Events ({state.events.length})
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setFilterCategory(cat)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                filterCategory === cat
                  ? 'bg-[#C7FF4A] text-[#050505]'
                  : 'bg-[#0C0C0C] border border-[#262626] text-[#A1A1AA] hover:text-white hover:bg-[#141414]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {eventsWithStatus.map((evt) => (
            <div
              key={evt.id}
              className="bg-[#0C0C0C] rounded-2xl border border-[#262626] hover:border-[#C7FF4A]/40 shadow-xl hover-lift p-6 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <Badge variant="default" size="sm">
                    {evt.category}
                  </Badge>
                  <span className="text-[11px] font-mono font-semibold text-[#A1A1AA] flex items-center gap-1">
                    <Users className="w-3.5 h-3.5 text-[#C7FF4A]" />
                    {evt.registered_count} / {evt.capacity}
                  </span>
                </div>

                <h3 className="text-base font-bold text-white mb-2 leading-snug">{evt.title}</h3>
                <p className="text-xs text-[#A1A1AA] leading-relaxed line-clamp-3 mb-4">
                  {evt.description}
                </p>

                <div className="space-y-2 py-3 border-y border-[#1C1C1C] text-xs text-[#D4D4D8] font-mono mb-4">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-[#C7FF4A] shrink-0" />
                    <span>
                      {new Date(evt.starts_at).toLocaleDateString(undefined, {
                        weekday: 'short',
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-[#C7FF4A] shrink-0" />
                    <span>
                      {new Date(evt.starts_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} -{' '}
                      {new Date(evt.ends_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Building2 className="w-4 h-4 text-[#C7FF4A] shrink-0" />
                    <span className="truncate">{evt.location}</span>
                  </div>
                </div>

                <p className="text-[11px] text-[#71717A] mb-4">
                  Organized by: <span className="font-semibold text-white">{evt.organizerName}</span>
                </p>
              </div>

              <div className="pt-2">
                {evt.isRegistered ? (
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-400 bg-emerald-500/10 px-2.5 py-1.5 rounded-xl border border-emerald-500/30">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Registered</span>
                    </div>
                    {evt.meeting_url && (
                      <a href={evt.meeting_url} target="_blank" rel="noreferrer">
                        <Button size="sm" variant="secondary" leftIcon={<Video className="w-3.5 h-3.5" />}>
                          Join Link
                        </Button>
                      </a>
                    )}
                    <Button
                      size="sm"
                      variant="danger"
                      className="text-xs"
                      onClick={() => handleCancelRegistration(evt.id)}
                    >
                      Cancel
                    </Button>
                  </div>
                ) : (
                  <Button
                    size="sm"
                    variant={evt.isFull ? 'outline' : 'primary'}
                    disabled={evt.isFull}
                    className="w-full text-xs"
                    onClick={() => handleRegister(evt.id)}
                  >
                    {evt.isFull ? 'Event Full (Waitlist)' : 'Register Free Spot'}
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
