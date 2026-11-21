import React, { useState, useEffect } from 'react';
import {
  Mic,
  MicOff,
  Video,
  VideoOff,
  PhoneOff,
  Share2,
  MessageSquare,
  FileText,
  Sparkles,
  Users,
  ShieldCheck,
  Maximize2,
  Send,
  CheckCircle2,
  MonitorUp,
  Volume2,
} from 'lucide-react';
import { Button } from '../common/Button';
import { useToast } from '../../context/ToastContext';

interface VideoCallRoomModalProps {
  isOpen: boolean;
  onClose: () => void;
  sessionTitle: string;
  mentorName: string;
  mentorCompany: string;
  mentorAvatar?: string;
  studentName: string;
  studentAvatar?: string;
  onCompleteSession?: () => void;
}

export const VideoCallRoomModal: React.FC<VideoCallRoomModalProps> = ({
  isOpen,
  onClose,
  sessionTitle,
  mentorName,
  mentorCompany,
  mentorAvatar,
  studentName,
  studentAvatar,
  onCompleteSession,
}) => {
  const toast = useToast();

  const [isMicMuted, setIsMicMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [activeSidePanel, setActiveSidePanel] = useState<'none' | 'notes' | 'chat'>('none');
  const [callDuration, setCallDuration] = useState(0);

  // In-call chat messages
  const [chatMessages, setChatMessages] = useState<
    { sender: string; text: string; time: string; isMe: boolean }[]
  >([
    {
      sender: mentorName,
      text: `Hello ${studentName}! Excited to connect for today's ASIP session on "${sessionTitle}".`,
      time: 'Just now',
      isMe: false,
    },
  ]);
  const [chatInput, setChatInput] = useState('');

  // Shared notes
  const [sharedNotes, setSharedNotes] = useState(
    `# ASIP Mentorship Session Notes\nMentor: ${mentorName} (${mentorCompany})\nStudent: ${studentName}\n\nKey Takeaways:\n- Focus on distributed systems design (CAP theorem, caching layers, write-ahead logs)\n- Refine bullet points in Experience section to quantify metrics\n- Recommended practice problem: LeetCode 146 (LRU Cache in O(1))\n- Connect on LinkedIn for follow-up referral review`
  );

  // Timer
  useEffect(() => {
    let interval: any;
    if (isOpen) {
      interval = setInterval(() => {
        setCallDuration((prev) => prev + 1);
      }, 1000);
    } else {
      setCallDuration(0);
    }
    return () => clearInterval(interval);
  }, [isOpen]);

  if (!isOpen) return null;

  const formatTimer = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleSendChatMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    setChatMessages((prev) => [
      ...prev,
      {
        sender: studentName,
        text: chatInput.trim(),
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        isMe: true,
      },
    ]);
    setChatInput('');
  };

  const handleEndCall = () => {
    if (window.confirm('End this mentorship session?')) {
      onClose();
      toast.celebrate('Mentorship call completed! Please submit session feedback.');
      if (onCompleteSession) onCompleteSession();
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950 flex flex-col text-white overflow-hidden animate-fade-scale">
      {/* Top Video Header */}
      <div className="bg-slate-900/90 border-b border-slate-800 px-6 py-3 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-3 h-3 rounded-full bg-emerald-500 animate-pulse"></div>
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <span>{sessionTitle}</span>
              <span className="text-[10px] bg-indigo-900/80 text-indigo-300 font-mono px-2 py-0.5 rounded border border-indigo-700/50">
                1080p HD ASIP Room
              </span>
            </h3>
            <p className="text-[11px] text-slate-400">
              Mentor: <span className="text-slate-200 font-semibold">{mentorName}</span> ({mentorCompany}) • Student: {studentName}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5 font-mono text-xs bg-slate-800 px-3 py-1 rounded-full border border-slate-700 text-emerald-400">
            <Volume2 className="w-3.5 h-3.5" />
            <span>{formatTimer(callDuration)}</span>
          </div>

          <div className="hidden sm:flex items-center gap-1 text-[11px] text-slate-400">
            <ShieldCheck className="w-3.5 h-3.5 text-indigo-400" />
            <span>E2EE Encrypted</span>
          </div>
        </div>
      </div>

      {/* Main Content Area (Video Grid + Optional Side Panel) */}
      <div className="flex-1 flex overflow-hidden p-4 gap-4">
        {/* Left: Video Streams Grid */}
        <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-4 h-full relative">
          {/* Stream 1: Mentor Video Tile */}
          <div className="relative bg-gradient-to-br from-slate-900 via-indigo-950/40 to-slate-900 rounded-2xl border-2 border-indigo-500/50 overflow-hidden flex flex-col items-center justify-center p-6 shadow-2xl">
            {isScreenSharing ? (
              <div className="w-full h-full bg-slate-950 rounded-xl p-4 font-mono text-xs text-emerald-400 flex flex-col">
                <div className="flex items-center justify-between border-b border-slate-800 pb-2 mb-2 text-slate-400">
                  <span>Priya_Sharma_Screen_Share • Visual Studio Code</span>
                  <span className="text-[10px] bg-slate-800 px-2 py-0.5 rounded">TypeScript 5.5</span>
                </div>
                <pre className="flex-1 text-[11px] leading-relaxed overflow-x-auto text-slate-200">
{`// Systems Design: Distributed Cache with Write-Through
class DistributedCache<T> {
  private memory = new Map<string, T>();
  
  async get(key: string): Promise<T | null> {
    if (this.memory.has(key)) {
      return this.memory.get(key)!; // O(1) Cache hit
    }
    const val = await postgresDb.query(key);
    this.memory.set(key, val);
    return val;
  }
}`}
                </pre>
              </div>
            ) : (
              <div className="text-center space-y-4">
                <div className="relative inline-block">
                  <img
                    src={mentorAvatar || 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=250'}
                    alt={mentorName}
                    className="w-28 h-28 sm:w-36 sm:h-36 rounded-full object-cover border-4 border-indigo-400 shadow-2xl animate-float"
                  />
                  {/* Live Audio Waveform Bouncing Bars */}
                  <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 bg-slate-950/90 px-3 py-1 rounded-full border border-indigo-500/50 flex items-center gap-1">
                    <span className="w-1 bg-emerald-400 rounded-full animate-sound-1"></span>
                    <span className="w-1 bg-emerald-400 rounded-full animate-sound-2"></span>
                    <span className="w-1 bg-emerald-400 rounded-full animate-sound-3"></span>
                    <span className="w-1 bg-emerald-400 rounded-full animate-sound-4"></span>
                    <span className="text-[10px] font-mono text-emerald-400 ml-1">Live Voice</span>
                  </div>
                </div>

                <div>
                  <h4 className="text-base font-bold text-white flex items-center justify-center gap-1.5">
                    <span>{mentorName}</span>
                    <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
                  </h4>
                  <p className="text-xs text-indigo-300">{mentorCompany} • Alumna Mentor</p>
                </div>
              </div>
            )}

            {/* Bottom-left tile badge */}
            <div className="absolute bottom-3 left-3 bg-slate-900/80 backdrop-blur-md px-3 py-1 rounded-lg text-xs font-semibold flex items-center gap-2 border border-slate-700/60">
              <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
              <span>{mentorName} ({mentorCompany})</span>
            </div>
          </div>

          {/* Stream 2: Student Video Tile (Self-View) */}
          <div className="relative bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 rounded-2xl border border-slate-800 overflow-hidden flex flex-col items-center justify-center p-6 shadow-2xl">
            {isVideoOff ? (
              <div className="text-center space-y-3">
                <div className="w-24 h-24 rounded-full bg-slate-800 border-2 border-slate-700 flex items-center justify-center text-slate-400 mx-auto">
                  <VideoOff className="w-8 h-8" />
                </div>
                <p className="text-xs text-slate-400">Your camera is off</p>
              </div>
            ) : (
              <div className="text-center space-y-4">
                <img
                  src={studentAvatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=250'}
                  alt={studentName}
                  className="w-28 h-28 sm:w-36 sm:h-36 rounded-full object-cover border-4 border-slate-600 shadow-2xl"
                />
                <div>
                  <h4 className="text-base font-bold text-white">{studentName} (You)</h4>
                  <p className="text-xs text-slate-400">Atria ASIP Mentee</p>
                </div>
              </div>
            )}

            {/* Bottom-left tile badge */}
            <div className="absolute bottom-3 left-3 bg-slate-900/80 backdrop-blur-md px-3 py-1 rounded-lg text-xs font-semibold flex items-center gap-2 border border-slate-700/60">
              {isMicMuted ? (
                <MicOff className="w-3.5 h-3.5 text-rose-400" />
              ) : (
                <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
              )}
              <span>{studentName} (You)</span>
            </div>
          </div>
        </div>

        {/* Right Side Panel (Shared Notes or Meeting Chat) */}
        {activeSidePanel !== 'none' && (
          <div className="w-80 sm:w-96 bg-slate-900 rounded-2xl border border-slate-800 flex flex-col overflow-hidden animate-slide-drawer">
            {/* Side Panel Header */}
            <div className="p-3.5 border-b border-slate-800 flex items-center justify-between text-xs font-bold text-slate-300">
              <span>{activeSidePanel === 'notes' ? '📝 ASIP Collaborative Notes' : '💬 Meeting Chat'}</span>
              <button
                onClick={() => setActiveSidePanel('none')}
                className="text-slate-400 hover:text-white p-1 rounded"
              >
                ✕
              </button>
            </div>

            {/* Side Panel Body */}
            {activeSidePanel === 'notes' ? (
              <div className="flex-1 p-3 flex flex-col">
                <textarea
                  value={sharedNotes}
                  onChange={(e) => setSharedNotes(e.target.value)}
                  className="flex-1 w-full bg-slate-950 text-slate-200 text-xs font-mono p-3 rounded-xl border border-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-500 leading-relaxed resize-none"
                  placeholder="Type notes collaboratively with your mentor..."
                />
                <p className="text-[10px] text-slate-500 mt-2">
                  Auto-saved to your ASIP Mentorship Record.
                </p>
              </div>
            ) : (
              <div className="flex-1 flex flex-col p-3 overflow-hidden">
                <div className="flex-1 overflow-y-auto space-y-3 mb-3 pr-1">
                  {chatMessages.map((msg, idx) => (
                    <div
                      key={idx}
                      className={`flex flex-col text-xs ${msg.isMe ? 'items-end' : 'items-start'}`}
                    >
                      <span className="text-[10px] text-slate-400 mb-0.5">{msg.sender} • {msg.time}</span>
                      <div
                        className={`p-2.5 rounded-xl max-w-[85%] ${
                          msg.isMe ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-200'
                        }`}
                      >
                        {msg.text}
                      </div>
                    </div>
                  ))}
                </div>

                <form onSubmit={handleSendChatMessage} className="flex gap-2">
                  <input
                    type="text"
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    placeholder="Type in-call message..."
                    className="flex-1 px-3 py-1.5 text-xs bg-slate-950 text-white rounded-lg border border-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                  <button
                    type="submit"
                    className="p-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs"
                  >
                    <Send className="w-3.5 h-3.5" />
                  </button>
                </form>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Floating Bottom Control Bar */}
      <div className="bg-slate-900 border-t border-slate-800 px-6 py-4 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2 text-xs text-slate-400">
          <span>Mentorship Room ID:</span>
          <code className="text-slate-300 font-mono bg-slate-800 px-2 py-0.5 rounded">
            asip-call-{sessionTitle.slice(0, 8).toLowerCase().replace(/\s+/g, '-')}
          </code>
        </div>

        {/* Center AV Buttons */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsMicMuted(!isMicMuted)}
            className={`p-3 rounded-full transition-all duration-200 shadow-md ${
              isMicMuted
                ? 'bg-rose-600 hover:bg-rose-500 text-white ring-4 ring-rose-500/20'
                : 'bg-slate-800 hover:bg-slate-700 text-slate-200'
            }`}
            title={isMicMuted ? 'Unmute Microphone' : 'Mute Microphone'}
          >
            {isMicMuted ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
          </button>

          <button
            onClick={() => setIsVideoOff(!isVideoOff)}
            className={`p-3 rounded-full transition-all duration-200 shadow-md ${
              isVideoOff
                ? 'bg-rose-600 hover:bg-rose-500 text-white ring-4 ring-rose-500/20'
                : 'bg-slate-800 hover:bg-slate-700 text-slate-200'
            }`}
            title={isVideoOff ? 'Turn Camera On' : 'Turn Camera Off'}
          >
            {isVideoOff ? <VideoOff className="w-5 h-5" /> : <Video className="w-5 h-5" />}
          </button>

          <button
            onClick={() => {
              setIsScreenSharing(!isScreenSharing);
              toast.info(isScreenSharing ? 'Screen sharing stopped' : 'Sharing Visual Studio Code stream', 'Screen Share');
            }}
            className={`p-3 rounded-full transition-colors shadow-md ${
              isScreenSharing
                ? 'bg-indigo-600 hover:bg-indigo-500 text-white ring-4 ring-indigo-500/20'
                : 'bg-slate-800 hover:bg-slate-700 text-slate-200'
            }`}
            title="Toggle Screen Share"
          >
            <MonitorUp className="w-5 h-5" />
          </button>

          <button
            onClick={() => setActiveSidePanel(activeSidePanel === 'notes' ? 'none' : 'notes')}
            className={`p-3 rounded-full transition-colors shadow-md ${
              activeSidePanel === 'notes' ? 'bg-indigo-600 text-white' : 'bg-slate-800 hover:bg-slate-700 text-slate-200'
            }`}
            title="Shared Meeting Notes"
          >
            <FileText className="w-5 h-5" />
          </button>

          <button
            onClick={() => setActiveSidePanel(activeSidePanel === 'chat' ? 'none' : 'chat')}
            className={`p-3 rounded-full transition-colors shadow-md ${
              activeSidePanel === 'chat' ? 'bg-indigo-600 text-white' : 'bg-slate-800 hover:bg-slate-700 text-slate-200'
            }`}
            title="In-Call Chat"
          >
            <MessageSquare className="w-5 h-5" />
          </button>

          <button
            onClick={handleEndCall}
            className="px-5 py-3 rounded-full bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs flex items-center gap-2 shadow-lg transition-transform hover:scale-105 ml-2"
          >
            <PhoneOff className="w-4 h-4" />
            <span>End Call</span>
          </button>
        </div>

        <div className="text-right">
          <span className="text-[11px] text-slate-400">Quality: <strong className="text-emerald-400">Excellent (12ms)</strong></span>
        </div>
      </div>
    </div>
  );
};
