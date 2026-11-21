import React, { useState, useEffect } from 'react';
import {
  Mail,
  Inbox,
  ShieldCheck,
  Sparkles,
  Copy,
  Check,
  X,
  Minimize2,
  Maximize2,
  Trash2,
  RefreshCw,
  ExternalLink,
  ChevronRight,
} from 'lucide-react';
import { mailDispatcher, DispatchedEmail } from '../../services/mailDispatcher';
import { useToast } from '../../context/ToastContext';

export const CollegeMailboxDrawer: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [emails, setEmails] = useState<DispatchedEmail[]>([]);
  const [selectedEmail, setSelectedEmail] = useState<DispatchedEmail | null>(null);
  const [hasNewAlert, setHasNewAlert] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const toast = useToast();

  useEffect(() => {
    setEmails(mailDispatcher.getHistory());

    const unsubscribe = mailDispatcher.subscribe((newEmail) => {
      setEmails([...mailDispatcher.getHistory()]);
      setSelectedEmail(newEmail);
      setHasNewAlert(true);
      // Gentle notification
      toast.info(`New email from Atria Security: ${newEmail.subject.slice(0, 45)}...`, 'Atria Webmail');
    });

    return unsubscribe;
  }, []);

  const handleOpenDrawer = () => {
    setIsOpen(true);
    setHasNewAlert(false);
    if (!selectedEmail && emails.length > 0) {
      setSelectedEmail(emails[0]);
    }
  };

  const handleCopyCode = (code: string, id: string) => {
    navigator.clipboard.writeText(code);
    setCopiedId(id);
    toast.success(`OTP ${code} copied to clipboard!`, 'Code Copied');
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleAutoFill = (code: string) => {
    window.dispatchEvent(new CustomEvent('alumniconnect:autofill-otp', { detail: code }));
    navigator.clipboard.writeText(code);
    toast.celebrate(`Code ${code} auto-filled into active input!`);
  };

  return (
    <>
      {/* Floating Bottom-Right Dock Pill */}
      <div className="fixed bottom-5 right-5 z-40">
        <button
          onClick={handleOpenDrawer}
          className={`flex items-center gap-2.5 px-4 py-2.5 rounded-full shadow-2xl text-xs font-bold transition-all duration-300 border ${
            hasNewAlert
              ? 'bg-gradient-to-r from-indigo-900 to-indigo-800 text-white border-amber-400 ring-4 ring-indigo-500/30 animate-bounce'
              : 'bg-white hover:bg-slate-50 text-slate-800 border-slate-300 hover:border-indigo-400'
          }`}
          title="Open Atria Institutional Webmail & OTP Dispatcher"
        >
          <div className="relative">
            <Mail className={`w-4 h-4 ${hasNewAlert ? 'text-amber-300' : 'text-indigo-600'}`} />
            {emails.length > 0 && (
              <span className="absolute -top-1.5 -right-2 px-1 min-w-[16px] h-4 bg-rose-600 text-white text-[9px] font-black rounded-full flex items-center justify-center">
                {emails.length}
              </span>
            )}
          </div>
          <span className="font-sans">Atria Webmail</span>
          {hasNewAlert && <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping"></span>}
        </button>
      </div>

      {/* Slide-over Webmail Client Panel */}
      {isOpen && (
        <div className="fixed inset-0 z-50 overflow-hidden bg-slate-900/40 backdrop-blur-xs flex justify-end">
          <div className="w-full max-w-xl bg-white h-full shadow-2xl flex flex-col border-l border-slate-200 animate-slide-drawer">
            {/* College Webmail Window Header */}
            <div className="bg-indigo-950 text-white px-5 py-3.5 flex items-center justify-between border-b border-indigo-900">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-indigo-800 flex items-center justify-center text-amber-300">
                  <Inbox className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-xs font-black tracking-wider uppercase font-serif flex items-center gap-1.5">
                    <span>Atria Institute Webmail Client</span>
                    <span className="px-1.5 py-0.2 bg-indigo-800 text-teal-300 rounded text-[9px] font-mono lowercase">
                      @atria.edu
                    </span>
                  </h3>
                  <p className="text-[11px] text-indigo-300">Simulated Campus Mail &amp; OTP Security Dispatcher</p>
                </div>
              </div>

              <div className="flex items-center gap-1">
                <button
                  onClick={() => setIsOpen(false)}
                  className="p-1.5 text-indigo-300 hover:text-white rounded-lg hover:bg-indigo-900 transition-colors"
                  title="Close webmail"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Split View: Left List (or tabs) / Right Message Reader */}
            <div className="flex-1 flex flex-col overflow-hidden">
              {/* Inbox Summary Bar */}
              <div className="bg-slate-50 px-4 py-2 border-b border-slate-200 flex items-center justify-between text-xs text-slate-600">
                <span className="font-semibold flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                  <span>Inbox ({emails.length} Messages)</span>
                </span>
                <span className="text-[11px] text-slate-400 font-mono">Server: mail.atria.edu (Active)</span>
              </div>

              {emails.length === 0 ? (
                <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-slate-400 space-y-2">
                  <Mail className="w-12 h-12 text-slate-200" />
                  <h4 className="text-sm font-bold text-slate-700">Webmail Inbox Empty</h4>
                  <p className="text-xs max-w-xs text-slate-500">
                    When you sign up, request a password reset, or log in with 2FA, your institutional security emails will arrive here instantly.
                  </p>
                </div>
              ) : (
                <div className="flex-1 flex flex-col divide-y divide-slate-100 overflow-hidden">
                  {/* Email Items Scroller */}
                  <div className="max-h-52 overflow-y-auto divide-y divide-slate-100 bg-slate-50/50">
                    {emails.map((msg) => {
                      const isSelected = selectedEmail?.id === msg.id;
                      return (
                        <div
                          key={msg.id}
                          onClick={() => setSelectedEmail(msg)}
                          className={`p-3 cursor-pointer text-xs transition-colors flex items-center justify-between gap-3 ${
                            isSelected
                              ? 'bg-indigo-50 border-l-4 border-indigo-900'
                              : 'hover:bg-slate-100 border-l-4 border-transparent'
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-slate-900 truncate">
                                Atria Security Operations
                              </span>
                              <span className="text-[10px] text-slate-400 shrink-0 font-mono">
                                {msg.sentAt}
                              </span>
                            </div>
                            <p className="text-[11px] text-slate-600 truncate mt-0.5">{msg.subject}</p>
                          </div>
                          <span className="font-mono font-bold text-indigo-700 text-xs shrink-0 bg-white px-2 py-0.5 rounded border border-slate-200">
                            {msg.code}
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  {/* Selected Email Detailed Letterhead */}
                  {selectedEmail && (
                    <div className="flex-1 overflow-y-auto p-5 space-y-4 bg-white">
                      <div className="border-b border-slate-100 pb-3 space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] uppercase font-bold text-indigo-900 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-100">
                            Official Institutional Security Notice
                          </span>
                          <span className="text-xs text-slate-400 font-mono">{selectedEmail.sentAt}</span>
                        </div>
                        <h4 className="text-base font-bold text-slate-900">{selectedEmail.subject}</h4>
                        <div className="text-xs text-slate-500 flex flex-wrap gap-x-4">
                          <span>
                            From: <strong className="text-slate-800">no-reply@atria.edu</strong>
                          </span>
                          <span>
                            To: <strong className="text-slate-800">{selectedEmail.to}</strong>
                          </span>
                        </div>
                      </div>

                      {/* Letterhead Body */}
                      <div className="bg-gradient-to-br from-indigo-50/40 via-white to-slate-50 border border-slate-200 rounded-xl p-6 text-center space-y-4 shadow-xs">
                        <div className="w-12 h-12 rounded-full bg-indigo-950 text-amber-400 mx-auto flex items-center justify-center font-serif font-black text-lg">
                          A
                        </div>
                        <div>
                          <h5 className="font-bold text-slate-900 text-sm">One-Time Security Verification</h5>
                          <p className="text-xs text-slate-600 mt-1 max-w-sm mx-auto">
                            Use the 6-digit cryptographic security code below to complete your action on the AlumniConnect platform.
                          </p>
                        </div>

                        {/* 6-Digit Highlight Code Box */}
                        <div className="p-4 bg-white rounded-xl border-2 border-dashed border-indigo-300 max-w-xs mx-auto space-y-2">
                          <span className="text-[10px] text-slate-400 uppercase font-semibold">Your Security Code</span>
                          <p className="text-3xl font-black font-mono tracking-widest text-indigo-950">
                            {selectedEmail.code.slice(0, 3)} {selectedEmail.code.slice(3)}
                          </p>
                          <p className="text-[10px] text-slate-500">Expires at {selectedEmail.expiresAt}</p>
                        </div>

                        {/* Direct Action Buttons */}
                        <div className="flex items-center justify-center gap-2 pt-2">
                          <button
                            onClick={() => handleAutoFill(selectedEmail.code)}
                            className="py-2 px-4 rounded-xl bg-indigo-900 hover:bg-indigo-800 text-white text-xs font-bold transition-all shadow-xs flex items-center gap-1.5"
                          >
                            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                            <span>Auto-Fill Code</span>
                          </button>

                          <button
                            onClick={() => handleCopyCode(selectedEmail.code, selectedEmail.id)}
                            className="py-2 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold transition-colors flex items-center gap-1.5 border border-slate-200"
                          >
                            {copiedId === selectedEmail.id ? (
                              <Check className="w-3.5 h-3.5 text-emerald-600" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                            <span>{copiedId === selectedEmail.id ? 'Copied!' : 'Copy Code'}</span>
                          </button>
                        </div>
                      </div>

                      <div className="text-[11px] text-slate-400 space-y-1 pt-2">
                        {selectedEmail.realEmailSent ? (
                          <div className="bg-emerald-50 px-3 py-2 rounded-lg border border-emerald-200 text-emerald-800 space-y-0.5">
                            <p className="font-semibold flex items-center gap-1">
                              ✅ Real email dispatched via Resend API
                            </p>
                            <p className="text-[10px] text-emerald-600">
                              {selectedEmail.forwardedTo
                                ? `Delivered to verified inbox: ${selectedEmail.forwardedTo} (for ${selectedEmail.to})`
                                : `Delivered to: ${selectedEmail.to}`}
                            </p>
                          </div>
                        ) : (
                          <p>
                            • In-app simulation mode (Resend proxy offline or not configured). The code above is valid.
                          </p>
                        )}
                        <p>
                          • If you did not request this security code, you can safely ignore this automated message.
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Bottom Footer Info */}
            <div className="bg-slate-50 p-3 border-t border-slate-200 text-center text-[11px] text-slate-500">
              Atria Institute of Technology • Division of Information Technology &amp; ASIP
            </div>
          </div>
        </div>
      )}
    </>
  );
};
