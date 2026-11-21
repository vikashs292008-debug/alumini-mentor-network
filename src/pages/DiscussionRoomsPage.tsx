import React, { useState, useEffect } from 'react';
import {
  MessagesSquare,
  Send,
  Users,
  Hash,
  Sparkles,
} from 'lucide-react';
import { AuroraBackground } from '../components/ui/MotionPrimitives';
import { demoStore } from '../services/demoStore';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export const DiscussionRoomsPage: React.FC = () => {
  const { user, profile, role } = useAuth();
  const toast = useToast();
  const [, setTick] = useState(0);

  useEffect(() => demoStore.subscribe(() => setTick((t) => t + 1)), []);

  const rooms = demoStore.getDiscussionRooms();
  const [activeRoomId, setActiveRoomId] = useState<string>(rooms[0]?.id || 'room-sysdesign');
  const [messageInput, setMessageInput] = useState('');

  const activeRoom = rooms.find((r) => r.id === activeRoomId) || rooms[0];
  const messages = demoStore.getRoomMessages(activeRoomId);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageInput.trim()) return;
    demoStore.postRoomMessage(
      activeRoomId,
      user?.id || '20000000-0000-0000-0000-000000000001',
      profile?.full_name || 'Atria Member',
      role === 'mentor' ? 'Alumni Mentor' : 'Atria Student',
      messageInput.trim()
    );
    setMessageInput('');
    toast.success('Posted to discussion room! +10 XP');
  };

  return (
    <AuroraBackground className="min-h-screen text-[#F5F5F5] pb-16 overflow-x-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-500/15 border border-violet-500/30 text-xs font-mono text-cyan-300 mb-2">
            <MessagesSquare className="w-3.5 h-3.5" />
            <span>COMMUNITY DISCUSSION ROOMS</span>
          </div>
          <h1 className="text-3xl font-black text-white">
            Topic Channels &amp; <span className="bg-gradient-to-r from-violet-400 to-cyan-400 bg-clip-text text-transparent">Live Rooms</span>
          </h1>
        </div>

        <div className="glass-panel rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 min-h-[540px]">
          {/* Room Sidebar */}
          <div className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-[#262626] p-4 space-y-2 bg-[#0C0C0C]/80">
            <p className="text-[10px] font-mono uppercase text-[#71717A] px-2 pb-1">
              Active Atria Channels
            </p>
            {rooms.map((rm) => {
              const active = rm.id === activeRoomId;
              return (
                <button
                  key={rm.id}
                  onClick={() => setActiveRoomId(rm.id)}
                  className={`w-full p-3.5 rounded-xl text-left transition-all cursor-pointer border ${
                    active
                      ? 'bg-gradient-to-r from-violet-600/20 to-cyan-500/15 border-cyan-400/50 text-white'
                      : 'bg-[#141414]/60 border-transparent hover:border-[#262626] text-[#A1A1AA] hover:text-white'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-bold flex items-center gap-1.5">
                      <Hash className="w-3.5 h-3.5 text-cyan-400" />
                      {rm.title}
                    </span>
                    <span className="text-[10px] font-mono text-[#71717A] flex items-center gap-1">
                      <Users className="w-3 h-3" /> {rm.member_count}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#71717A] line-clamp-2">{rm.description}</p>
                </button>
              );
            })}
          </div>

          {/* Room Feed & Composer */}
          <div className="lg:col-span-8 flex flex-col bg-[#050505]/70">
            {activeRoom && (
              <>
                <div className="p-4 border-b border-[#262626] flex items-center justify-between bg-[#0C0C0C]/60">
                  <div>
                    <h2 className="text-base font-bold text-white flex items-center gap-1.5">
                      <Hash className="w-4 h-4 text-cyan-400" />
                      {activeRoom.title}
                    </h2>
                    <p className="text-xs text-[#A1A1AA]">{activeRoom.description}</p>
                  </div>
                  <span className="text-[10px] font-mono px-2.5 py-1 rounded-full bg-cyan-500/10 border border-cyan-400/30 text-cyan-300 shrink-0">
                    {activeRoom.topic}
                  </span>
                </div>

                <div className="flex-1 p-5 space-y-3 overflow-y-auto max-h-[400px]">
                  {messages.length === 0 ? (
                    <div className="text-center py-12 text-xs text-[#71717A]">
                      <Sparkles className="w-6 h-6 mx-auto mb-2 text-violet-400" />
                      Start the conversation in #{activeRoom.slug}!
                    </div>
                  ) : (
                    messages.map((m) => (
                      <div key={m.id} className="p-3.5 rounded-xl bg-[#141414] border border-[#262626] space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-white">{m.sender_name}</span>
                            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-violet-500/15 text-violet-300">
                              {m.sender_role}
                            </span>
                          </div>
                          <span className="text-[10px] font-mono text-[#71717A]">
                            {new Date(m.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                        <p className="text-xs text-[#E4E4E7] leading-relaxed">{m.body}</p>
                      </div>
                    ))
                  )}
                </div>

                <form onSubmit={handleSend} className="p-4 border-t border-[#262626] flex items-center gap-2 bg-[#0C0C0C]/80">
                  <input
                    type="text"
                    value={messageInput}
                    onChange={(e) => setMessageInput(e.target.value)}
                    placeholder={`Message #${activeRoom.slug}...`}
                    className="flex-1 px-4 py-2.5 rounded-xl bg-[#141414] border border-[#262626] text-xs text-white placeholder-[#71717A] focus:outline-none focus:border-cyan-400"
                  />
                  <button
                    type="submit"
                    disabled={!messageInput.trim()}
                    className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 text-white text-xs font-bold flex items-center gap-1.5 disabled:opacity-40 cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Send</span>
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      </div>
    </AuroraBackground>
  );
};
