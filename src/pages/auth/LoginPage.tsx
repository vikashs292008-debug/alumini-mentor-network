import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  GraduationCap,
  Lock,
  Mail,
  ArrowRight,
  ShieldCheck,
  Sparkles,
  Eye,
  EyeOff,
} from 'lucide-react';
import { OtpInput } from '../../components/auth/OtpInput';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { demoStore } from '../../services/demoStore';

export const LoginPage: React.FC = () => {
  const { signIn, verifyOtp, resendOtp, signOut, user, profile, role } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const toast = useToast();
  const storeState = demoStore.getState();
  const liveAlumniCount = storeState.mentorProfiles.filter((m) => m.verification_status === 'approved').length;
  const liveMembersCount = storeState.profiles.length;

  const currentDashboardPath =
    role === 'admin'
      ? '/admin/dashboard'
      : role === 'mentor'
        ? '/mentor/dashboard'
        : '/student/dashboard';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // OTP Challenge state (for unverified email or 2FA)
  const [step, setStep] = useState<'login' | 'otp'>('login');
  const [otpCode, setOtpCode] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const [timer, setTimer] = useState(60);

  useEffect(() => {
    let interval: any;
    if (step === 'otp' && timer > 0) {
      interval = setInterval(() => {
        setTimer((t) => t - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [step, timer]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMsg('');

    const res = await signIn(email, password, true);
    setIsLoading(false);

    if (res.requiresOtp || res.requires2fa) {
      setStep('otp');
      setTimer(60);
      toast.info(
        `A 6-digit verification code has been sent to ${email}. Check your inbox or spam folder.`,
        res.requires2fa ? '2FA Verification Sent' : 'Email Verification Sent'
      );
      return;
    }

    if (res.error) {
      setErrorMsg(res.error);
    } else {
      toast.success('Signed in successfully.', 'Welcome to Atria AlumniConnect');
      const fallbackByRole =
        res.role === 'admin'
          ? '/admin/dashboard'
          : res.role === 'mentor'
            ? '/mentor/dashboard'
            : '/student/dashboard';
      const dest = (location.state as any)?.from?.pathname || fallbackByRole;
      navigate(dest);
    }
  };

  const handleVerifyOtp = async (codeToVerify?: string) => {
    const code = codeToVerify || otpCode;
    if (code.length !== 6) {
      setErrorMsg('Please enter all 6 digits of the code.');
      return;
    }

    setIsVerifying(true);
    setErrorMsg('');

    const res = await verifyOtp(email, code);
    setIsVerifying(false);

    if (res.success) {
      toast.celebrate('Security code verified! Redirecting to workspace...');
      const fallbackByRole =
        res.role === 'admin'
          ? '/admin/dashboard'
          : res.role === 'mentor'
            ? '/mentor/dashboard'
            : '/student/dashboard';
      const dest = (location.state as any)?.from?.pathname || fallbackByRole;
      navigate(dest);
    } else {
      setErrorMsg(res.error || 'Verification code is incorrect.');
    }
  };

  const handleResend = async () => {
    if (timer > 0) return;
    const res = await resendOtp(email);
    if (res.success) {
      setTimer(60);
      toast.info(
        `A fresh 6-digit verification code was sent to ${email}. Check your Gmail/email inbox.`,
        'New Code Sent'
      );
    }
  };

  return (
    <div className="min-h-screen bg-[#050505] text-[#F5F5F5] bg-tech-grid relative flex flex-col justify-between overflow-x-hidden selection:bg-[#C7FF4A] selection:text-[#050505]">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-[1000px] h-[550px] bg-radial-spotlight pointer-events-none overflow-hidden" />

      {/* Top Bar with Institutional Branding */}
      <header className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 py-4 sm:py-5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-[#141414] border border-[#262626] flex items-center justify-center text-[#C7FF4A] shadow-md shrink-0">
            <GraduationCap className="w-5 h-5" />
          </div>
          <div>
            <span className="font-mono text-[10px] sm:text-xs uppercase tracking-widest text-[#A1A1AA] block">
              Atria Institute of Technology
            </span>
            <span className="font-bold text-xs sm:text-sm tracking-tight text-white flex items-center gap-1.5">
              AlumniConnect 2.0 <span className="text-[#C7FF4A]">•</span>{' '}
              <span className="text-xs text-[#A1A1AA]">TECH VORTEX</span>
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3 text-xs">
          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#141414] border border-[#262626] text-[#A1A1AA] font-mono">
            <ShieldCheck className="w-3.5 h-3.5 text-[#C7FF4A]" />
            <span>Verified Campus Portal</span>
          </div>
          <Link
            to="/signup"
            className="px-3.5 py-1.5 rounded-lg border border-[#262626] bg-[#0C0C0C] hover:border-[#C7FF4A]/50 text-white hover:text-[#C7FF4A] transition-all font-medium text-xs"
          >
            Create Account
          </Link>
        </div>
      </header>

      {/* Main Hero & Auth Split Experience */}
      <main className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 py-4 sm:py-6 flex-1 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
        {/* Left Column: Cinematic Editorial Typography */}
        <div className="lg:col-span-7 space-y-5 lg:space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#141414] border border-[#262626] text-[11px] sm:text-xs font-mono text-[#C7FF4A]">
            <Sparkles className="w-3.5 h-3.5 text-[#C7FF4A]" />
            <span>NEXT-GEN CAREER &amp; ALUMNI PLATFORM</span>
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.08] text-[#F5F5F5]">
            YOUR NETWORK.<br />
            YOUR FUTURE.<br />
            <span className="text-[#C7FF4A] underline decoration-[#C7FF4A]/30 decoration-wavy decoration-2">
              REDEFINED.
            </span>
          </h1>

          <p className="text-sm sm:text-base text-[#A1A1AA] max-w-xl leading-relaxed">
            Connect with verified alumni, practice live AI mock interviews, optimize your resume ATS score, request direct company referrals, and accelerate your engineering career at Atria Institute of Technology.
          </p>

          {/* Live Platform Metrics (0 baseline until members register) */}
          <div className="pt-4 grid grid-cols-3 gap-4 sm:gap-6 max-w-lg border-t border-[#262626] font-mono">
            <div>
              <div className="text-xl sm:text-2xl font-bold text-white">{liveAlumniCount}</div>
              <div className="text-[11px] text-[#A1A1AA] uppercase tracking-wider mt-0.5">Verified Mentors</div>
            </div>
            <div>
              <div className="text-xl sm:text-2xl font-bold text-[#C7FF4A]">{liveMembersCount}</div>
              <div className="text-[11px] text-[#A1A1AA] uppercase tracking-wider mt-0.5">Network Members</div>
            </div>
            <div>
              <div className="text-xl sm:text-2xl font-bold text-white">OTP</div>
              <div className="text-[11px] text-[#A1A1AA] uppercase tracking-wider mt-0.5">Email + Passkey</div>
            </div>
          </div>
        </div>

        {/* Right Column: Luxury Tech Login Panel */}
        <div className="lg:col-span-5 w-full">
          <div className="bg-[#0C0C0C] border border-[#262626] rounded-2xl p-6 sm:p-8 shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[#C7FF4A]/40 to-transparent" />

            <div className="mb-6">
              <span className="text-[10px] font-mono uppercase tracking-widest text-[#C7FF4A] block mb-1">
                Member Authentication
              </span>
              <h2 className="text-xl font-bold text-white tracking-tight">
                {step === 'otp' ? 'Two-Factor Verification' : 'Sign in to AlumniConnect'}
              </h2>
              <p className="text-xs text-[#A1A1AA] mt-1">
                {step === 'otp'
                  ? `Enter the 6-digit security code sent to ${email}`
                  : 'Use your institutional email and password to access your workspace.'}
              </p>
            </div>

            {user && step === 'login' && (
              <div className="mb-4 p-3.5 bg-[#141414] border border-[#C7FF4A]/40 rounded-xl space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <span className="text-[10px] font-mono uppercase tracking-wider text-[#C7FF4A] block">
                      Currently Signed In
                    </span>
                    <p className="text-xs font-bold text-white">
                      {profile?.full_name || user.email}{' '}
                      <span className="text-[#A1A1AA] font-mono font-normal">({role})</span>
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => navigate(currentDashboardPath)}
                    className="px-3 py-1.5 rounded-lg bg-[#C7FF4A] text-[#050505] text-xs font-bold cursor-pointer"
                  >
                    Open {role === 'admin' ? 'Admin' : role === 'mentor' ? 'Mentor' : 'Student'} Portal
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      await signOut();
                      toast.info('Signed out. You can now sign in with another account.');
                    }}
                    className="px-3 py-1.5 rounded-lg bg-[#0C0C0C] border border-[#262626] hover:border-rose-500/40 text-xs font-semibold text-rose-300 cursor-pointer"
                  >
                    Sign Out &amp; Switch Account
                  </button>
                </div>
              </div>
            )}

            {errorMsg && (
              <div className="mb-4 p-3 bg-red-950/40 border border-red-800 text-red-300 rounded-xl text-xs flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-red-500 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            {step === 'login' && (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-mono uppercase tracking-wider text-[#A1A1AA] mb-1.5">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 absolute left-3.5 top-3.5 text-[#A1A1AA]" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@atria.edu or gmail.com"
                      className="w-full pl-10 pr-4 py-2.5 text-sm bg-[#141414] border border-[#262626] rounded-xl focus:outline-none focus:border-[#C7FF4A] text-white placeholder-[#52525B] transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block text-xs font-mono uppercase tracking-wider text-[#A1A1AA]">
                      Password
                    </label>
                    <Link
                      to="/forgot-password"
                      className="text-xs text-[#C7FF4A] hover:underline font-mono"
                    >
                      Forgot password?
                    </Link>
                  </div>
                  <div className="relative">
                    <Lock className="w-4 h-4 absolute left-3.5 top-3.5 text-[#A1A1AA]" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••••••"
                      className="w-full pl-10 pr-10 py-2.5 text-sm bg-[#141414] border border-[#262626] rounded-xl focus:outline-none focus:border-[#C7FF4A] text-white placeholder-[#52525B] transition-colors"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3.5 top-3.5 text-[#A1A1AA] hover:text-white"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full mt-2 py-3 px-4 rounded-xl bg-[#C7FF4A] hover:bg-[#b8f53a] active:scale-[0.99] text-[#050505] font-bold text-sm flex items-center justify-center gap-2 transition-all shadow-md cursor-pointer font-mono"
                >
                  {isLoading ? (
                    <span className="flex items-center gap-2">
                      <Sparkles className="w-4 h-4 animate-spin" /> Authenticating...
                    </span>
                  ) : (
                    <>
                      <span>Sign In to Workspace</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>
            )}

            {/* OTP Challenge Screen */}
            {step === 'otp' && (
              <div className="space-y-4 font-mono">
                <div className="p-3 bg-[#141414] border border-[#262626] rounded-xl text-xs text-[#A1A1AA] font-sans">
                  A 6-digit verification code was sent to <strong className="text-white">{email}</strong> via Gmail SMTP. Please check your inbox or spam folder.
                </div>

                <OtpInput
                  value={otpCode}
                  onChange={setOtpCode}
                  onComplete={(code) => handleVerifyOtp(code)}
                  disabled={isVerifying}
                />

                <button
                  type="button"
                  onClick={() => handleVerifyOtp()}
                  disabled={isVerifying}
                  className="w-full py-2.5 rounded-xl bg-[#C7FF4A] hover:bg-[#b8f53a] text-[#050505] font-bold text-xs transition-all cursor-pointer"
                >
                  {isVerifying ? 'Verifying...' : 'Verify & Enter Workspace'}
                </button>

                <div className="flex items-center justify-between text-xs text-[#A1A1AA] pt-2 border-t border-[#262626]">
                  <button
                    type="button"
                    onClick={() => setStep('login')}
                    className="hover:text-white"
                  >
                    ← Back to Sign In
                  </button>
                  <button
                    type="button"
                    disabled={timer > 0}
                    onClick={handleResend}
                    className={timer > 0 ? 'text-[#52525B]' : 'text-[#C7FF4A] hover:underline'}
                  >
                    {timer > 0 ? `Resend in ${timer}s` : 'Resend Code'}
                  </button>
                </div>
              </div>
            )}

            <div className="mt-6 pt-4 border-t border-[#262626] text-center text-xs text-[#A1A1AA] font-mono">
              New to Atria AlumniConnect?{' '}
              <Link to="/signup" className="text-[#C7FF4A] font-bold hover:underline">
                Create an account
              </Link>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 py-4 sm:py-5 border-t border-[#262626] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs font-mono text-[#71717A]">
        <div>© 2026 Atria Institute of Technology • Developed by Team TECH VORTEX</div>
        <div className="text-[#C7FF4A]">AlumniConnect Platform</div>
      </footer>
    </div>
  );
};
