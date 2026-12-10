import React, { useState, useEffect } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { KeyRound, ShieldCheck, Lock, ArrowLeft, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { UserRole } from '../../types/database';
import { backendApi } from '../../services/apiClient';

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: UserRole[];
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children, allowedRoles }) => {
  const { user, role, isLoading, authMode } = useAuth();
  const location = useLocation();

  // Determine whether this route is a restricted Mentor or Admin portal requiring passkey unlock
  // In live Supabase JWT mode with verified institutional role matching the route, role guard already checks DB role.
  const requiredPortal: 'mentor' | 'admin' | null =
    allowedRoles && !allowedRoles.includes('student') && authMode === 'sandbox'
      ? allowedRoles.includes('admin') && !allowedRoles.includes('mentor')
        ? 'admin'
        : role === 'admin'
          ? 'admin'
          : 'mentor'
      : null;

  const storageKey =
    user && requiredPortal ? `alumniconnect_portal_unlocked_${requiredPortal}_${user.id}` : '';

  const [isUnlocked, setIsUnlocked] = useState<boolean>(() => {
    if (!storageKey) return true;
    return sessionStorage.getItem(storageKey) === 'verified';
  });
  const [passkey, setPasskey] = useState('');
  const [showPasskey, setShowPasskey] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!storageKey) {
      setIsUnlocked(true);
    } else {
      setIsUnlocked(sessionStorage.getItem(storageKey) === 'verified');
    }
    setPasskey('');
    setErrorMsg('');
  }, [storageKey, location.pathname]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#050505]">
        <div className="animate-spin rounded-full h-8 w-8 border-2 border-[#262626] border-t-[#C7FF4A]"></div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(role)) {
    return <Navigate to="/403" replace />;
  }

  if (requiredPortal && !isUnlocked) {
    const handleUnlock = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!passkey.trim()) return;
      setVerifying(true);
      setErrorMsg('');
      const res = await backendApi.verifyPortalPasskey(requiredPortal, passkey);
      setVerifying(false);
      if (res.verified) {
        if (storageKey) sessionStorage.setItem(storageKey, 'verified');
        setIsUnlocked(true);
      } else {
        setErrorMsg(res.error || 'Incorrect portal passkey. Access denied.');
      }
    };

    const isAdminPortal = requiredPortal === 'admin';

    return (
      <div className="min-h-screen bg-[#050505] text-[#F5F5F5] flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-[#0C0C0C] border border-[#262626] rounded-2xl p-6 sm:p-8 shadow-2xl space-y-5 relative overflow-hidden">
          <div
            className={`absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent ${
              isAdminPortal ? 'via-[#22D3EE]/70' : 'via-[#8B5CF6]/70'
            } to-transparent`}
          />

          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-[#141414] border border-[#262626] flex items-center justify-center">
              <KeyRound className={`w-5 h-5 ${isAdminPortal ? 'text-[#22D3EE]' : 'text-[#C4B5FD]'}`} />
            </div>
            <div>
              <span className="text-[10px] font-mono uppercase tracking-widest text-[#A1A1AA] block">
                Institutional Role Guard
              </span>
              <h1 className="text-lg font-bold text-white">
                {isAdminPortal ? 'Admin Control Center Passkey' : 'Alumni Mentor Portal Passkey'}
              </h1>
            </div>
          </div>

          <p className="text-xs text-[#A1A1AA] leading-relaxed">
            Enter your confidential institutional passkey to enter the{' '}
            <strong className="text-white">{isAdminPortal ? 'Administrator' : 'Alumni Mentor'}</strong> workspace.
            This prevents unauthorized student access.
          </p>

          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-300 font-medium">
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleUnlock} className="space-y-4">
            <div>
              <label className="block text-[11px] font-mono uppercase tracking-wider text-[#A1A1AA] mb-1.5">
                {isAdminPortal ? 'Admin Passkey' : 'Mentor Passkey'}
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 absolute left-3 top-3 text-[#71717A]" />
                <input
                  type={showPasskey ? 'text' : 'password'}
                  required
                  autoFocus
                  value={passkey}
                  onChange={(e) => setPasskey(e.target.value)}
                  placeholder={`Enter ${isAdminPortal ? 'Admin' : 'Mentor'} passkey`}
                  className="w-full pl-9 pr-10 py-2.5 text-sm rounded-xl bg-[#141414] border border-[#262626] text-white font-mono focus:outline-none focus:border-[#C7FF4A]"
                />
                <button
                  type="button"
                  onClick={() => setShowPasskey((prev) => !prev)}
                  aria-label={showPasskey ? 'Hide passkey' : 'Show passkey'}
                  className="absolute right-3 top-3 text-[#A1A1AA] hover:text-white transition-colors"
                >
                  {showPasskey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={verifying || !passkey.trim()}
              className="w-full py-2.5 rounded-xl bg-[#C7FF4A] hover:bg-[#b8f53a] disabled:opacity-50 text-[#050505] font-bold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>{verifying ? 'Verifying Passkey...' : 'Verify & Enter Portal'}</span>
            </button>
          </form>

          <div className="pt-2 border-t border-[#262626] flex items-center justify-between text-xs">
            <Link to="/feed" className="text-[#A1A1AA] hover:text-white inline-flex items-center gap-1">
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Return to Feed</span>
            </Link>
            {role === 'student' && (
              <Link to="/student/dashboard" className="text-[#C7FF4A] hover:underline font-semibold">
                Student Dashboard →
              </Link>
            )}
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};
