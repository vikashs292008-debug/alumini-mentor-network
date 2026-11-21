import React, { useState, useEffect } from 'react';
import {
  ShieldQuestion,
  ThumbsUp,
  MessageSquarePlus,
  Lock,
  CheckCircle2,
  Send,
} from 'lucide-react';
import { AuroraBackground, Tilt3DCard, MagneticButton } from '../components/ui/MotionPrimitives';
import { demoStore } from '../services/demoStore';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { CareerDoubt } from '../types/database';
import { Badge } from '../components/common/Badge';

const CATEGORIES: CareerDoubt['category'][] = [
  'Placements',
  'CGPA & Backlogs',
  'Internships',
  'Startup vs MNC',
  'Higher Studies',
  'Mental Health',
];

export const AnonymousDoubtsPage: React.FC = () => {
  const { user, profile, role } = useAuth();
  const toast = useToast();
  const [, setTick] = useState(0);

  useEffect(() => demoStore.subscribe(() => setTick((t) => t + 1)), []);

  const [selectedCat, setSelectedCat] = useState<string>('All');
  const [questionText, setQuestionText] = useState('');
  const [submitCategory, setSubmitCategory] = useState<CareerDoubt['category']>('Placements');
  const [answerDrafts, setAnswerDrafts] = useState<Record<string, string>>({});

  const doubts = demoStore
    .getDoubts()
    .filter((d) => selectedCat === 'All' || d.category === selectedCat);

  const handleSubmitDoubt = (e: React.FormEvent) => {
    e.preventDefault();
    if (questionText.trim().length < 10) {
      toast.error('Please write at least a brief question (10+ characters).');
      return;
    }
    demoStore.addDoubt(submitCategory, questionText.trim());
    setQuestionText('');
    toast.celebrate('Submitted anonymously! Your identity is completely hidden.');
  };

  const handleAnswer = (doubtId: string) => {
    const body = (answerDrafts[doubtId] || '').trim();
    if (!body) return;
    const mentorName = profile?.full_name || 'Verified Atria Alumni';
    const mentorRole = role === 'mentor' ? 'Verified Alumni Mentor' : 'Senior Atria Peer';
    demoStore.answerDoubt(doubtId, user?.id || '10000000-0000-0000-0000-000000000001', mentorName, mentorRole, body);
    setAnswerDrafts((prev) => ({ ...prev, [doubtId]: '' }));
    toast.success('Guidance published! +40 XP awarded.');
  };

  return (
    <AuroraBackground className="min-h-screen text-[#F5F5F5] pb-24 overflow-x-hidden">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-500/15 border border-violet-500/30 text-xs font-mono text-cyan-300 mb-3">
            <Lock className="w-3.5 h-3.5" />
            <span>ZERO-IDENTITY ANONYMOUS CAREER DOUBT BOX</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-white">
            Ask Anything <span className="bg-gradient-to-r from-violet-400 to-cyan-400 bg-clip-text text-transparent">Anonymously</span>
          </h1>
          <p className="text-sm text-[#A1A1AA] mt-1">
            Stressed about CGPA cutoffs, backlogs, salary negotiations, or startup vs MNC offers? Ask safely with zero name stored on the question.
          </p>
        </div>

        {/* Submit Anonymous Doubt Box */}
        <Tilt3DCard glowColor="cyan" className="p-6 space-y-4">
          <form onSubmit={handleSubmitDoubt} className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <span className="text-xs font-mono text-cyan-300 flex items-center gap-1.5">
                <ShieldQuestion className="w-4 h-4" />
                <span>YOUR IDENTITY IS STRIPPED BEFORE SUBMISSION</span>
              </span>
              <select
                value={submitCategory}
                onChange={(e) => setSubmitCategory(e.target.value as any)}
                className="px-3 py-1.5 rounded-xl bg-[#141414] border border-[#262626] text-xs text-white"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <textarea
              rows={3}
              value={questionText}
              onChange={(e) => setQuestionText(e.target.value)}
              placeholder="Ask your honest question here... Verified Atria alumni mentors will respond openly."
              className="w-full p-3.5 rounded-xl bg-[#141414] border border-[#262626] text-xs sm:text-sm text-white placeholder-[#71717A] focus:outline-none focus:border-cyan-400"
            />

            <div className="flex justify-end">
              <MagneticButton type="submit">
                <Send className="w-3.5 h-3.5" />
                <span>Submit Anonymously</span>
              </MagneticButton>
            </div>
          </form>
        </Tilt3DCard>

        {/* Filter Pills */}
        <div className="flex flex-wrap gap-2">
          {['All', ...CATEGORIES].map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCat(cat)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold cursor-pointer transition-all ${
                selectedCat === cat
                  ? 'bg-gradient-to-r from-violet-600 to-cyan-500 text-white'
                  : 'bg-[#141414] border border-[#262626] text-[#A1A1AA] hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Doubts Stream */}
        <div className="space-y-4">
          {doubts.map((d) => (
            <div key={d.id} className="glass-panel rounded-2xl p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Badge variant="info" size="sm">{d.category}</Badge>
                  {d.is_resolved && <Badge variant="success" size="sm">Mentor Answered</Badge>}
                </div>
                <button
                  onClick={() => demoStore.upvoteDoubt(d.id)}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-[#141414] border border-[#262626] hover:border-cyan-400 text-xs font-mono text-cyan-300 cursor-pointer"
                >
                  <ThumbsUp className="w-3.5 h-3.5" />
                  <span>Me Too ({d.upvotes})</span>
                </button>
              </div>

              <p className="text-sm sm:text-base font-semibold text-white leading-relaxed">
                "{d.question}"
              </p>

              {d.answers.length > 0 && (
                <div className="space-y-2.5 pt-2 border-t border-[#262626]">
                  {d.answers.map((ans) => (
                    <div key={ans.id} className="p-4 rounded-xl bg-[#141414] border border-cyan-500/20 space-y-1.5">
                      <div className="flex items-center gap-2 text-xs">
                        <CheckCircle2 className="w-4 h-4 text-[#C7FF4A]" />
                        <span className="font-bold text-white">{ans.mentor_name}</span>
                        <span className="text-[11px] font-mono text-cyan-300">{ans.mentor_role}</span>
                      </div>
                      <p className="text-xs text-[#D4D4D8] leading-relaxed">{ans.body}</p>
                    </div>
                  ))}
                </div>
              )}

              {/* Mentor/Alumni Answer Box */}
              <div className="flex items-center gap-2 pt-2">
                <input
                  type="text"
                  value={answerDrafts[d.id] || ''}
                  onChange={(e) => setAnswerDrafts((prev) => ({ ...prev, [d.id]: e.target.value }))}
                  placeholder="Share verified advice or answer this doubt..."
                  className="flex-1 px-3.5 py-2 rounded-xl bg-[#141414] border border-[#262626] text-xs text-white placeholder-[#71717A] focus:outline-none focus:border-cyan-400"
                />
                <button
                  onClick={() => handleAnswer(d.id)}
                  className="px-4 py-2 rounded-xl bg-[#C7FF4A] text-[#050505] font-bold text-xs hover:bg-[#b8f53a] flex items-center gap-1 cursor-pointer"
                >
                  <MessageSquarePlus className="w-3.5 h-3.5" />
                  <span>Reply</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </AuroraBackground>
  );
};
