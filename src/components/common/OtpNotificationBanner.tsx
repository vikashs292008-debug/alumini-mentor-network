import React, { useState, useEffect } from 'react';
import { Mail, Copy, Check, X, ShieldAlert, Sparkles, ExternalLink } from 'lucide-react';
import { mailDispatcher, DispatchedEmail } from '../../services/mailDispatcher';
import { useToast } from '../../context/ToastContext';

export const OtpNotificationBanner: React.FC = () => {
  const [activeEmail, setActiveEmail] = useState<DispatchedEmail | null>(null);
  const [copied, setCopied] = useState(false);
  const toast = useToast();

  useEffect(() => {
    const unsubscribe = mailDispatcher.subscribe((email) => {
      setActiveEmail(email);
      setCopied(false);
    });
    return unsubscribe;
  }, []);

  if (!activeEmail) return null;

  const handleCopyCode = () => {
    navigator.clipboard.writeText(activeEmail.code);
    setCopied(true);
    toast.success(`Code ${activeEmail.code} copied to clipboard!`, 'OTP Copied');
    setTimeout(() => setCopied(false), 2000);
  };

  const handleAutoFill = () => {
    // Dispatch a custom window event that OtpInput or page can listen to
    window.dispatchEvent(new CustomEvent('alumniconnect:autofill-otp', { detail: activeEmail.code }));
    handleCopyCode();
  };

  return (
    <div className="fixed top-20 right-4 z-50 max-w-sm sm:max-w-md w-full bg-slate-900 text-white rounded-2xl shadow-2xl border border-indigo-500/40 p-4 transition-all animate-bounce-once">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-indigo-600/30 border border-indigo-400/50 flex items-center justify-center text-indigo-400 shrink-0">
            <Mail className="w-5 h-5 text-indigo-300" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-bold text-indigo-300 tracking-wide uppercase">
                Atria Security Dispatcher
              </span>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping"></span>
            </div>
            <p className="text-[11px] text-slate-400">To: <span className="text-slate-200 font-mono font-medium">{activeEmail.to}</span></p>
          </div>
        </div>

        <button
          onClick={() => setActiveEmail(null)}
          className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors"
          title="Dismiss notice"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="my-3 p-3 bg-slate-950/80 rounded-xl border border-slate-800 flex items-center justify-between">
        <div>
          <span className="text-[10px] text-slate-500 uppercase font-semibold">Your 6-Digit Verification Code</span>
          <p className="text-2xl font-black font-mono tracking-widest text-emerald-400">
            {activeEmail.code.slice(0, 3)} {activeEmail.code.slice(3)}
          </p>
        </div>
        <span className="text-[10px] text-slate-500 bg-slate-800/80 px-2 py-1 rounded">
          Expires at {activeEmail.expiresAt}
        </span>
      </div>

      <div className="flex items-center gap-2 pt-1">
        <button
          onClick={handleAutoFill}
          className="flex-1 py-1.5 px-3 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition-colors flex items-center justify-center gap-1.5 shadow-xs"
        >
          <Sparkles className="w-3.5 h-3.5 text-amber-300" />
          <span>Auto-Fill Code</span>
        </button>

        <button
          onClick={handleCopyCode}
          className="py-1.5 px-3 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-xs font-semibold transition-colors flex items-center gap-1.5 border border-slate-700"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
          <span>{copied ? 'Copied!' : 'Copy'}</span>
        </button>
      </div>

      <p className="text-[10px] text-slate-400 text-center mt-2.5">
        Simulated College SMTP server active. Zero external mail accounts required.
      </p>
    </div>
  );
};
