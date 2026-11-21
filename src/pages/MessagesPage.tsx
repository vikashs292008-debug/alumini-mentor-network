import React, { useState, useMemo, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  MessageSquare,
  Send,
  CheckCheck,
  Mic,
  Square,
  Code2,
  Play,
  Pause,
  Video,
  Copy,
  Check,
  Sparkles,
  Volume2,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { demoStore } from '../services/demoStore';

export const MessagesPage: React.FC = () => {
  const { user } = useAuth();
  const state = demoStore.getState();

  const [activeConvId, setActiveConvId] = useState<string | null>(null);
  const [inputText, setInputText] = useState('');
  const [isOtherTyping, setIsOtherTyping] = useState(false);
  const [isRecordingVoice, setIsRecordingVoice] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [showCodeComposer, setShowCodeComposer] = useState(false);
  const [codeSnippet, setCodeSnippet] = useState('');
  const [playingVoiceId, setPlayingVoiceId] = useState<string | null>(null);
  const [copiedMsgId, setCopiedMsgId] = useState<string | null>(null);
  const [, forceUpdate] = useState(0);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Recording timer
  useEffect(() => {
    if (!isRecordingVoice) {
      setRecordingSeconds(0);
      return;
    }
    const interval = setInterval(() => {
      setRecordingSeconds((s) => s + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [isRecordingVoice]);

  // Conversations where user is either student or mentor
  const myConversations = useMemo(() => {
    return state.conversations
      .filter((c) => c.student_id === user?.id || c.mentor_id === user?.id)
      .map((c) => {
        const otherUserId = c.student_id === user?.id ? c.mentor_id : c.student_id;
        const otherUser = state.profiles.find((p) => p.id === otherUserId);
        const req = state.requests.find((r) => r.id === c.mentorship_request_id);
        const lastMsg = state.messages
          .filter((m) => m.conversation_id === c.id)
          .slice(-1)[0];

        return {
          ...c,
          otherUser,
          topic: req?.topic || 'Mentorship Chat',
          lastMsgText: lastMsg?.body || 'No messages yet.',
          lastMsgTime: lastMsg?.created_at || c.created_at,
        };
      });
  }, [state.conversations, state.messages, state.requests, state.profiles, user?.id]);

  useEffect(() => {
    if (!activeConvId && myConversations.length > 0) {
      setActiveConvId(myConversations[0].id);
    }
  }, [myConversations, activeConvId]);

  const activeConversation = myConversations.find((c) => c.id === activeConvId);
  const activeMessages = useMemo(() => {
    if (!activeConvId) return [];
    return state.messages.filter((m) => m.conversation_id === activeConvId);
  }, [state.messages, activeConvId, forceUpdate]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeMessages.length, isOtherTyping]);

  const triggerSimulatedTypingReply = (convId: string, otherUserId?: string) => {
    if (!otherUserId) return;
    setIsOtherTyping(true);
    setTimeout(() => {
      setIsOtherTyping(false);
      demoStore.sendMessage(
        convId,
        otherUserId,
        'Got it! Let us review that together in our next 1:1 architecture room session.'
      );
      forceUpdate((n) => n + 1);
    }, 1800);
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeConvId || !user || !inputText.trim()) return;

    demoStore.sendMessage(activeConvId, user.id, inputText.trim());
    setInputText('');
    forceUpdate((n) => n + 1);
    triggerSimulatedTypingReply(activeConvId, activeConversation?.otherUser?.id);
  };

  const handleSendVoiceNote = () => {
    if (!activeConvId || !user) return;
    const duration = Math.max(2, recordingSeconds);
    setIsRecordingVoice(false);
    demoStore.sendMessage(activeConvId, user.id, `[VOICE_NOTE:${duration}s] Audio mentorship update (${duration}s)`);
    forceUpdate((n) => n + 1);
  };

  const handleSendCodeCard = () => {
    if (!activeConvId || !user || !codeSnippet.trim()) return;
    demoStore.sendMessage(activeConvId, user.id, `\`\`\`ts\n${codeSnippet.trim()}\n\`\`\``);
    setCodeSnippet('');
    setShowCodeComposer(false);
    forceUpdate((n) => n + 1);
  };

  const handleCopyCode = (id: string, text: string) => {
    const clean = text.replace(/^```[\w]*\n?/, '').replace(/\n?```$/, '');
    navigator.clipboard.writeText(clean);
    setCopiedMsgId(id);
    setTimeout(() => setCopiedMsgId(null), 1800);
  };

  const renderMessageContent = (msgId: string, body: string, isMe: boolean) => {
    // Voice note card
    if (body.startsWith('[VOICE_NOTE:')) {
      const match = body.match(/\[VOICE_NOTE:(\d+s)\]/);
      const dur = match ? match[1] : '4s';
      const isPlaying = playingVoiceId === msgId;
      return (
        <div className="flex items-center gap-3 min-w-[200px]">
          <button
            type="button"
            onClick={() => {
              if (isPlaying) {
                setPlayingVoiceId(null);
              } else {
                setPlayingVoiceId(msgId);
                setTimeout(() => setPlayingVoiceId(null), 3000);
              }
            }}
            className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
              isMe ? 'bg-[#050505] text-[#C7FF4A]' : 'bg-[#C7FF4A] text-[#050505]'
            }`}
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 ml-0.5" />}
          </button>
          <div className="flex-1">
            <div className="flex items-center gap-0.5 h-4">
              {[40, 70, 50, 90, 60, 85, 45, 75, 55, 80, 35, 65].map((h, i) => (
                <div
                  key={i}
                  className={`w-1 rounded-full transition-all ${
                    isPlaying ? 'animate-pulse' : ''
                  } ${isMe ? 'bg-[#050505]/70' : 'bg-[#C7FF4A]/70'}`}
                  style={{ height: `${h}%` }}
                />
              ))}
            </div>
            <div className={`text-[10px] font-mono mt-0.5 flex items-center gap-1 ${isMe ? 'text-[#050505]/80' : 'text-[#A1A1AA]'}`}>
              <Volume2 className="w-3 h-3" />
              <span>Voice Note • {dur}</span>
            </div>
          </div>
        </div>
      );
    }

    // Code snippet card
    if (body.startsWith('```') && body.endsWith('```')) {
      const clean = body.replace(/^```[\w]*\n?/, '').replace(/\n?```$/, '');
      return (
        <div className="rounded-xl bg-[#050505] border border-[#262626] overflow-hidden my-1 max-w-full">
          <div className="flex items-center justify-between px-3 py-1.5 bg-[#141414] border-b border-[#262626] text-[10px] font-mono text-[#A1A1AA]">
            <span className="flex items-center gap-1 text-[#C7FF4A]">
              <Code2 className="w-3 h-3" />
              <span>CODE SNIPPET</span>
            </span>
            <button
              type="button"
              onClick={() => handleCopyCode(msgId, body)}
              className="hover:text-white flex items-center gap-1"
            >
              {copiedMsgId === msgId ? <Check className="w-3 h-3 text-[#C7FF4A]" /> : <Copy className="w-3 h-3" />}
              <span>{copiedMsgId === msgId ? 'Copied' : 'Copy'}</span>
            </button>
          </div>
          <pre className="p-3 text-[11px] font-mono text-[#F5F5F5] overflow-x-auto whitespace-pre-wrap break-words">
            {clean}
          </pre>
        </div>
      );
    }

    return <p className="whitespace-pre-wrap break-words [word-break:break-word]">{body}</p>;
  };

  return (
    <div className="min-h-screen bg-[#050505] text-[#F5F5F5] py-6 overflow-x-hidden selection:bg-[#C7FF4A] selection:text-[#050505]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-[#0C0C0C] rounded-2xl border border-[#262626] shadow-2xl overflow-hidden flex flex-col md:flex-row h-[min(78vh,740px)] min-h-[500px]">
          {/* Left Column: Conversation List */}
          <div className="w-full md:w-80 border-b md:border-b-0 md:border-r border-[#262626] flex flex-col bg-[#0C0C0C] max-h-56 md:max-h-none shrink-0">
            <div className="p-4 border-b border-[#262626] bg-[#141414]/60">
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-[#C7FF4A]" />
                <span>Mentorship Messages</span>
              </h2>
              <p className="text-[11px] text-[#A1A1AA] font-mono mt-0.5">
                Real-time E2E Alumni Threads
              </p>
            </div>

            <div className="flex-1 overflow-y-auto divide-y divide-[#1C1C1C]">
              {myConversations.length === 0 ? (
                <div className="p-6 text-center text-xs text-[#71717A]">
                  No active conversations yet. Conversations automatically open when a mentorship request is accepted.
                </div>
              ) : (
                myConversations.map((c) => {
                  const isActive = c.id === activeConvId;
                  return (
                    <div
                      key={c.id}
                      onClick={() => setActiveConvId(c.id)}
                      className={`p-3.5 flex items-start gap-3 cursor-pointer transition-colors ${
                        isActive
                          ? 'bg-[#141414] border-l-4 border-[#C7FF4A]'
                          : 'hover:bg-[#141414]/50'
                      }`}
                    >
                      <div className="relative shrink-0">
                        <img
                          src={
                            c.otherUser?.avatar_path ||
                            'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150'
                          }
                          alt={c.otherUser?.full_name}
                          className="w-10 h-10 rounded-full object-cover border border-[#262626]"
                        />
                        <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 border-2 border-[#0C0C0C]" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <h4 className="text-xs font-bold text-white truncate">
                            {c.otherUser?.full_name}
                          </h4>
                          <span className="text-[10px] text-[#71717A] font-mono shrink-0">
                            {new Date(c.lastMsgTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                        <p className="text-[11px] text-[#C7FF4A] font-mono truncate mt-0.5">
                          {c.topic}
                        </p>
                        <p className="text-[11px] text-[#A1A1AA] truncate mt-0.5">
                          {c.lastMsgText}
                        </p>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Right Column: Chat History & Input */}
          <div className="flex-1 flex flex-col bg-[#050505] min-w-0 min-h-0">
            {activeConversation ? (
              <>
                {/* Chat Header */}
                <div className="p-4 border-b border-[#262626] flex flex-wrap items-center justify-between gap-3 bg-[#0C0C0C]">
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={
                        activeConversation.otherUser?.avatar_path ||
                        'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150'
                      }
                      alt={activeConversation.otherUser?.full_name}
                      className="w-10 h-10 rounded-full object-cover border border-[#262626] shrink-0"
                    />
                    <div className="min-w-0">
                      <h3 className="text-sm font-bold text-white truncate">
                        {activeConversation.otherUser?.full_name}
                      </h3>
                      <p className="text-[11px] text-[#A1A1AA] truncate">
                        {isOtherTyping ? (
                          <span className="text-[#C7FF4A] font-mono animate-pulse">
                            {activeConversation.otherUser?.full_name?.split(' ')[0]} is typing...
                          </span>
                        ) : (
                          activeConversation.otherUser?.headline || activeConversation.topic
                        )}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <Link
                      to="/consultation-room"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#141414] hover:bg-[#1C1C1C] border border-[#262626] hover:border-[#C7FF4A]/40 text-xs font-semibold text-[#C7FF4A] transition-all"
                    >
                      <Video className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">1:1 Video Room</span>
                    </Link>
                    <span className="px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-[10px] font-mono font-bold">
                      ACTIVE
                    </span>
                  </div>
                </div>

                {/* Messages Body */}
                <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-[#050505]">
                  {activeMessages.map((msg) => {
                    const isMe = msg.sender_id === user?.id;

                    return (
                      <div
                        key={msg.id}
                        className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
                      >
                        <div
                          className={`max-w-[85%] sm:max-w-[75%] p-3 rounded-2xl text-xs leading-relaxed ${
                            isMe
                              ? 'bg-[#C7FF4A] text-[#050505] font-medium rounded-br-xs'
                              : 'bg-[#141414] border border-[#262626] text-[#F5F5F5] rounded-bl-xs'
                          }`}
                        >
                          {renderMessageContent(msg.id, msg.body, isMe)}
                        </div>
                        <div className="flex items-center gap-1 text-[10px] text-[#71717A] font-mono mt-1 px-1">
                          <span>
                            {new Date(msg.created_at).toLocaleTimeString([], {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </span>
                          {isMe && <CheckCheck className="w-3 h-3 text-[#C7FF4A]" />}
                        </div>
                      </div>
                    );
                  })}

                  {isOtherTyping && (
                    <div className="flex items-start">
                      <div className="px-4 py-2.5 rounded-2xl bg-[#141414] border border-[#262626] text-xs text-[#A1A1AA] flex items-center gap-2">
                        <div className="flex gap-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#C7FF4A] animate-bounce" />
                          <span className="w-1.5 h-1.5 rounded-full bg-[#C7FF4A] animate-bounce [animation-delay:0.15s]" />
                          <span className="w-1.5 h-1.5 rounded-full bg-[#C7FF4A] animate-bounce [animation-delay:0.3s]" />
                        </div>
                        <span className="text-[11px] font-mono">
                          {activeConversation.otherUser?.full_name?.split(' ')[0]} is typing...
                        </span>
                      </div>
                    </div>
                  )}
                  <div ref={messagesEndRef} />
                </div>

                {/* Code Snippet Drawer */}
                {showCodeComposer && (
                  <div className="p-3 border-t border-[#262626] bg-[#0C0C0C] space-y-2">
                    <div className="flex items-center justify-between text-xs font-mono text-[#C7FF4A]">
                      <span>Attach Formatted Code Snippet</span>
                      <button
                        type="button"
                        onClick={() => setShowCodeComposer(false)}
                        className="text-[#71717A] hover:text-white"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <textarea
                      rows={3}
                      value={codeSnippet}
                      onChange={(e) => setCodeSnippet(e.target.value)}
                      placeholder="Paste code or SQL query to share with your mentor..."
                      className="w-full p-2.5 rounded-xl bg-[#141414] border border-[#262626] text-xs font-mono text-[#F5F5F5] focus:outline-none focus:border-[#C7FF4A] resize-none"
                    />
                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={handleSendCodeCard}
                        disabled={!codeSnippet.trim()}
                        className="px-3.5 py-1.5 rounded-lg bg-[#C7FF4A] text-black font-bold text-xs disabled:opacity-40"
                      >
                        Send Code Card
                      </button>
                    </div>
                  </div>
                )}

                {/* Message Input Box */}
                <form
                  onSubmit={handleSendMessage}
                  className="p-3 border-t border-[#262626] flex items-center gap-2 bg-[#0C0C0C]"
                >
                  <button
                    type="button"
                    onClick={() => setShowCodeComposer(!showCodeComposer)}
                    className={`p-2.5 rounded-xl border transition-colors shrink-0 ${
                      showCodeComposer
                        ? 'bg-[#C7FF4A] text-black border-[#C7FF4A]'
                        : 'bg-[#141414] border-[#262626] text-[#A1A1AA] hover:text-white'
                    }`}
                    title="Attach Code Snippet"
                  >
                    <Code2 className="w-4 h-4" />
                  </button>

                  {isRecordingVoice ? (
                    <div className="flex-1 flex items-center justify-between px-4 py-2 bg-red-500/10 border border-red-500/30 rounded-full text-xs text-red-400 font-mono">
                      <span className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-red-500 animate-ping" />
                        Recording voice note... {recordingSeconds}s
                      </span>
                      <button
                        type="button"
                        onClick={handleSendVoiceNote}
                        className="px-3 py-1 rounded-full bg-[#C7FF4A] text-black font-bold text-[11px] flex items-center gap-1"
                      >
                        <Square className="w-3 h-3 fill-current" />
                        Send Audio
                      </button>
                    </div>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => setIsRecordingVoice(true)}
                        className="p-2.5 rounded-xl bg-[#141414] border border-[#262626] text-[#A1A1AA] hover:text-[#C7FF4A] transition-colors shrink-0"
                        title="Record Voice Note"
                      >
                        <Mic className="w-4 h-4" />
                      </button>

                      <input
                        type="text"
                        value={inputText}
                        onChange={(e) => setInputText(e.target.value)}
                        placeholder="Type message, share code, or send a voice note..."
                        className="flex-1 min-w-0 px-4 py-2.5 text-xs bg-[#141414] border border-[#262626] rounded-full focus:outline-none focus:border-[#C7FF4A] text-white placeholder-[#71717A]"
                      />
                      <button
                        type="submit"
                        disabled={!inputText.trim()}
                        className="p-2.5 bg-[#C7FF4A] text-black rounded-full hover:bg-[#b5f530] disabled:opacity-40 transition-colors shrink-0"
                      >
                        <Send className="w-4 h-4" />
                      </button>
                    </>
                  )}
                </form>
              </>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-[#71717A] text-xs">
                <MessageSquare className="w-12 h-12 text-[#262626] mb-2" />
                <span>Select a conversation to start messaging.</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
