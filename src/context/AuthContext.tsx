// ============================================================================
// AlumniConnect Authentication Context & Role Provider
// ============================================================================

import React, { createContext, useContext, useState, useEffect } from 'react';
import { Profile, MentorProfile, UserRole } from '../types/database';
import { demoStore } from '../services/demoStore';
import { supabase, isSupabaseConfigured } from '../lib/supabase';

interface AuthContextType {
  user: { id: string; email: string } | null;
  profile: Profile | null;
  mentorProfile: MentorProfile | null;
  role: UserRole;
  isLoading: boolean;
  isCleanSlate: boolean;
  isConfiguredSupabase: boolean;
  signIn: (
    email: string,
    password?: string,
    requireLoginOtp?: boolean
  ) => Promise<{ error?: string; requiresOtp?: boolean; requires2fa?: boolean; role?: UserRole }>;
  signUp: (data: {
    fullName: string;
    email: string;
    password: string;
    department: string;
    graduationYear: number;
    role: 'student' | 'mentor' | 'admin';
    company?: string;
    designation?: string;
    institution?: string;
  }) => Promise<{ error?: string; userId?: string }>;
  verifyOtp: (email: string, otp: string) => Promise<{ success: boolean; error?: string; role?: UserRole }>;
  resendOtp: (email: string) => Promise<{ success: boolean; error?: string; otp?: string }>;
  signOut: () => Promise<void>;
  switchDemoRole: (role: UserRole) => void;
  setDatabaseMode: (mode: 'clean' | 'demo') => void;
  updateProfile: (data: Partial<Profile>) => Promise<void>;
  updateMentorProfile: (data: Partial<MentorProfile>) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [mentorProfile, setMentorProfile] = useState<MentorProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isCleanSlate, setIsCleanSlate] = useState(demoStore.isCleanSlate());

  useEffect(() => {
    const unsubscribe = demoStore.subscribe(() => {
      setIsCleanSlate(demoStore.isCleanSlate());
      // Re-sync current profile if state changed
      const currentId = sessionStorage.getItem('alumniconnect_active_user');
      if (currentId) {
        const p = demoStore.getProfile(currentId);
        if (p) {
          setProfile(p);
          if (p.role === 'mentor') {
            setMentorProfile(demoStore.getMentorProfile(currentId) || null);
          }
        } else {
          setProfile(null);
          setMentorProfile(null);
        }
      } else {
        setProfile(null);
        setMentorProfile(null);
      }
    });

    return unsubscribe;
  }, []);

  // Initialize session
  useEffect(() => {
    const initAuth = async () => {
      if (isSupabaseConfigured) {
        try {
          const { data } = await supabase.auth.getSession();
          if (data?.session?.user) {
            const userId = data.session.user.id;
            const { data: p } = await supabase.from('profiles').select('*').eq('id', userId).single();
            if (p) {
              setProfile(p);
              if (p.role === 'mentor') {
                const { data: mp } = await supabase
                  .from('mentor_profiles')
                  .select('*')
                  .eq('profile_id', userId)
                  .single();
                setMentorProfile(mp);
              }
              setIsLoading(false);
              return;
            }
          }
        } catch {
          // fallback to local demo store below
        }
      }

      // Clear any stale legacy localStorage session so fresh windows always require login + OTP
      localStorage.removeItem('alumniconnect_active_user');
      const savedUserId = sessionStorage.getItem('alumniconnect_active_user');
      if (savedUserId) {
        loadUserFromStore(savedUserId);
      } else {
        setProfile(null);
        setMentorProfile(null);
      }
      setIsLoading(false);
    };

    initAuth();
  }, []);

  const loadUserFromStore = (userId: string) => {
    const p = demoStore.getProfile(userId);
    if (p) {
      setProfile(p);
      sessionStorage.setItem('alumniconnect_active_user', userId);
      if (p.role === 'mentor') {
        const mp = demoStore.getMentorProfile(userId);
        setMentorProfile(mp || null);
      } else {
        setMentorProfile(null);
      }
    } else {
      sessionStorage.removeItem('alumniconnect_active_user');
      setProfile(null);
      setMentorProfile(null);
    }
  };

  const signIn = async (
    email: string,
    password?: string,
    requireLoginOtp = false
  ): Promise<{ error?: string; requiresOtp?: boolean; requires2fa?: boolean; role?: UserRole }> => {
    const res = await demoStore.authenticate(email, password, { requireLoginOtp });
    if (res.error || res.requiresOtp || res.requires2fa) {
      return {
        error: res.error,
        requiresOtp: res.requiresOtp,
        requires2fa: res.requires2fa,
      };
    }
    if (res.user) {
      loadUserFromStore(res.user.id);
      return { role: res.user.role };
    }
    return { error: 'Authentication failed. Please verify your credentials.' };
  };

  const signUp = async (data: {
    fullName: string;
    email: string;
    password: string;
    department: string;
    graduationYear: number;
    role: 'student' | 'mentor' | 'admin';
    company?: string;
    designation?: string;
    institution?: string;
  }): Promise<{ error?: string; userId?: string }> => {
    const res = await demoStore.registerUserWithOtp(data);
    if (!res.success) {
      return { error: res.error };
    }
    return { userId: res.userId };
  };

  const verifyOtp = async (email: string, otp: string): Promise<{ success: boolean; error?: string; role?: UserRole }> => {
    const res = demoStore.verifyUserOtp(email, otp);
    if (res.success && res.user) {
      loadUserFromStore(res.user.id);
      return { success: true, role: res.user.role };
    }
    return { success: false, error: res.error || 'Verification failed.' };
  };

  const resendOtp = async (email: string): Promise<{ success: boolean; error?: string; otp?: string }> => {
    const res = demoStore.resendUserOtp(email);
    return res;
  };

  const signOut = async () => {
    if (isSupabaseConfigured) {
      await supabase.auth.signOut();
    }
    localStorage.removeItem('alumniconnect_active_user');
    sessionStorage.removeItem('alumniconnect_active_user');
    Object.keys(sessionStorage).forEach((k) => {
      if (k.startsWith('alumniconnect_portal_unlocked_')) {
        sessionStorage.removeItem(k);
      }
    });
    setProfile(null);
    setMentorProfile(null);
  };

  const switchDemoRole = (targetRole: UserRole) => {
    if (demoStore.isCleanSlate()) {
      demoStore.loadStarterSeed();
    }
    let targetId = '20000000-0000-0000-0000-000000000001'; // Student (Aarav)
    if (targetRole === 'mentor') {
      targetId = '10000000-0000-0000-0000-000000000001'; // Mentor (Priya Sharma @ Google)
    } else if (targetRole === 'admin') {
      targetId = '00000000-0000-0000-0000-000000000001'; // Admin (Dr. Robert Chen)
    }
    loadUserFromStore(targetId);
  };

  const setDatabaseMode = (mode: 'clean' | 'demo') => {
    if (mode === 'clean') {
      demoStore.resetToCleanSlate();
      signOut();
    } else {
      demoStore.loadStarterSeed();
      switchDemoRole('student');
    }
  };

  const updateProfile = async (data: Partial<Profile>) => {
    if (!profile) return;
    demoStore.updateProfile(profile.id, data);
    setProfile((prev) => (prev ? { ...prev, ...data } : null));
  };

  const updateMentorProfile = async (data: Partial<MentorProfile>) => {
    if (!profile) return;
    demoStore.updateMentorProfile(profile.id, data);
    setMentorProfile((prev) => (prev ? { ...prev, ...data } : null));
  };

  return (
    <AuthContext.Provider
      value={{
        user: profile ? { id: profile.id, email: profile.email || '' } : null,
        profile,
        mentorProfile,
        role: profile?.role || 'student',
        isLoading,
        isCleanSlate,
        isConfiguredSupabase: isSupabaseConfigured,
        signIn,
        signUp,
        verifyOtp,
        resendOtp,
        signOut,
        switchDemoRole,
        setDatabaseMode,
        updateProfile,
        updateMentorProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
