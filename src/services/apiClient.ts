// ============================================================================
// ATRIA COMMUNITY 2.0 — Backend Serverless API Client
// Server-side proxied calls — no sensitive API keys in client bundle.
// Automatically attaches Supabase JWT Bearer token when authenticated.
// ============================================================================

import { supabase, isSupabaseConfigured } from '../lib/supabase';

export interface BackendStatus {
  status: string;
  uptimeSeconds: number;
  version: string;
  environment: string;
  services: {
    supabaseDb: string;
    emailDispatcher?: string;
    openaiEngine?: string;
    geminiEngine?: string;
    atsResumeAnalyzer: string;
    interviewEvaluator: string;
    portalPasskeys?: {
      mentorConfigured: boolean;
      adminConfigured: boolean;
    };
  };
  timestamp: string;
}

export interface MatchScoreResult {
  score: number;
  matchingSkills: string[];
  missingSkills: string[];
  recommendationLevel: string;
  source?: string;
  generatedAt: string;
}

export interface ResumeAtsResult {
  overallAts: number;
  foundKeywords: string[];
  missingKeywords: string[];
  rubric: {
    impactMetrics: number;
    formattingClarity: number;
    technicalDepth: number;
    roleRelevance: number;
  };
  actionItems: string[];
  source?: string;
  evaluatedAt: string;
}

export interface BulletRewriteResult {
  rewritten: string;
  tip: string;
  source?: string;
}

export interface InterviewFeedbackResult {
  questionTitle: string;
  wordCount: number;
  overallScore?: number;
  rating: number;
  communicationScore: string;
  technicalDepthScore?: number;
  problemSolvingScore?: number;
  strengths: string[];
  areasForImprovement: string[];
  summaryFeedback?: string;
  source?: string;
  analyzedAt: string;
}

export interface GeneratedRoadmapResult {
  estimatedDurationMonths: number;
  source?: string;
  milestones: {
    id: string;
    title: string;
    description: string;
    duration_weeks: number;
    required_skills: string[];
    practical_projects: string[];
    recommended_resources: string[];
    status: 'in_progress' | 'locked' | 'completed';
  }[];
}

export interface MeetingSummaryResult {
  summaryMarkdown: string;
  actionItems: string[];
  source?: string;
  generatedAt: string;
}

async function getAuthHeaders(): Promise<Record<string, string>> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (isSupabaseConfigured) {
    try {
      const { data } = await supabase.auth.getSession();
      const token = data?.session?.access_token;
      if (token) headers['Authorization'] = `Bearer ${token}`;
    } catch {
      // no active auth token
    }
  }
  return headers;
}

class BackendApiClient {
  async getStatus(): Promise<BackendStatus> {
    try {
      const res = await fetch('/api/backend-status', { signal: AbortSignal.timeout(5000) });
      if (res.ok) return await res.json();
    } catch {
      // Backend unreachable (e.g. unit test / offline mode)
    }
    return {
      status: 'offline',
      uptimeSeconds: 0,
      version: '2.0.0-atria',
      environment: 'offline',
      services: {
        supabaseDb: isSupabaseConfigured ? 'configured-unverified' : 'unconfigured',
        emailDispatcher: 'unreachable',
        openaiEngine: 'unreachable',
        geminiEngine: 'unreachable',
        atsResumeAnalyzer: 'local-fallback',
        interviewEvaluator: 'local-fallback',
      },
      timestamp: new Date().toISOString(),
    };
  }

  async calculateMatchScore(candidateSkills: string[], targetSkills: string[]): Promise<MatchScoreResult> {
    try {
      const headers = await getAuthHeaders();
      const res = await fetch('/api/ai-match', {
        method: 'POST',
        headers,
        body: JSON.stringify({ candidateSkills, targetSkills }),
        signal: AbortSignal.timeout(8000),
      });
      if (res.ok) return await res.json();
    } catch {
      // Deterministic client calculation
    }

    const candLower = candidateSkills.map((s) => s.toLowerCase());
    const overlap = targetSkills.filter((ts) =>
      candLower.some((cs) => ts.toLowerCase().includes(cs) || cs.includes(ts.toLowerCase()))
    );
    const ratio = overlap.length / Math.max(1, targetSkills.length);
    const score = Math.min(98, Math.max(20, Math.round(ratio * 75 + 20)));

    return {
      score,
      matchingSkills: overlap,
      missingSkills: targetSkills.filter((ts) => !overlap.includes(ts)),
      recommendationLevel: score >= 80 ? 'Strong Match' : score >= 55 ? 'Moderate Match' : 'Upskill Recommended',
      source: 'deterministic-client-fallback',
      generatedAt: new Date().toISOString(),
    };
  }

  async evaluateResumeAts(targetRole: string, resumeText: string): Promise<ResumeAtsResult> {
    const headers = await getAuthHeaders();
    const res = await fetch('/api/ai-resume-score', {
      method: 'POST',
      headers,
      body: JSON.stringify({ targetRole, resumeText }),
      signal: AbortSignal.timeout(18_000),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || 'Resume analysis failed');
    }
    return await res.json();
  }

  async rewriteResumeBullet(bullet: string, targetRole: string): Promise<BulletRewriteResult> {
    const headers = await getAuthHeaders();
    const res = await fetch('/api/ai-rewrite-bullet', {
      method: 'POST',
      headers,
      body: JSON.stringify({ bullet, targetRole }),
      signal: AbortSignal.timeout(15_000),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || 'Could not rewrite bullet point');
    }
    return await res.json();
  }

  async evaluateInterviewAttempt(
    questionTitle: string,
    solutionNotes: string,
    interviewType: 'technical' | 'hr' = 'technical'
  ): Promise<InterviewFeedbackResult> {
    const headers = await getAuthHeaders();
    const res = await fetch('/api/ai-interview-feedback', {
      method: 'POST',
      headers,
      body: JSON.stringify({ questionTitle, solutionNotes, interviewType }),
      signal: AbortSignal.timeout(18_000),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || 'Interview evaluation failed');
    }
    return await res.json();
  }

  async generateCareerRoadmap(
    targetCareer: string,
    currentSkills: string[],
    dreamCompanies: string[] = []
  ): Promise<GeneratedRoadmapResult> {
    const headers = await getAuthHeaders();
    const res = await fetch('/api/ai-roadmap', {
      method: 'POST',
      headers,
      body: JSON.stringify({ targetCareer, currentSkills, dreamCompanies }),
      signal: AbortSignal.timeout(18_000),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || 'Roadmap generation failed');
    }
    return await res.json();
  }

  async generateMeetingSummary(params: {
    notes: string;
    mentorConsent: boolean;
    studentConsent: boolean;
  }): Promise<MeetingSummaryResult> {
    const headers = await getAuthHeaders();
    const res = await fetch('/api/ai-meeting-summary', {
      method: 'POST',
      headers,
      body: JSON.stringify(params),
      signal: AbortSignal.timeout(18_000),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || 'Could not generate consented meeting summary');
    }
    return await res.json();
  }

  async sendEmail(params: {
    to: string;
    subject: string;
    html: string;
  }): Promise<{ sent: boolean; provider?: string; error?: string }> {
    try {
      const headers = await getAuthHeaders();
      const res = await fetch('/api/send-email', {
        method: 'POST',
        headers,
        body: JSON.stringify(params),
        signal: AbortSignal.timeout(20_000),
      });
      const data = await res.json().catch(() => ({}));
      return { sent: res.ok, provider: data.provider, error: data.error };
    } catch {
      return { sent: false, error: 'Email service unreachable.' };
    }
  }

  async send2faOtp(
    email: string,
    purpose: 'signup' | 'login' = 'login',
    accessToken?: string
  ): Promise<{ sent: boolean; challengeToken?: string; expiresAt?: number; provider?: string; error?: string }> {
    try {
      const headers = await getAuthHeaders();
      if (accessToken) headers['Authorization'] = `Bearer ${accessToken}`;
      const res = await fetch('/api/auth-portal?action=send-otp', {
        method: 'POST',
        headers,
        body: JSON.stringify({ action: 'send-otp', email, purpose }),
        signal: AbortSignal.timeout(25_000),
      });
      const data = await res.json().catch(() => ({}));
      return {
        sent: res.ok && Boolean(data.sent),
        challengeToken: data.challengeToken,
        expiresAt: data.expiresAt,
        provider: data.provider,
        error: data.error || (!res.ok ? `OTP dispatch failed (HTTP ${res.status}).` : undefined),
      };
    } catch {
      return { sent: false, error: '2FA email service unreachable or timed out.' };
    }
  }

  async verify2faOtp(
    email: string,
    otp: string,
    challengeToken: string,
    purpose: 'signup' | 'login' = 'login'
  ): Promise<{ verified: boolean; error?: string }> {
    try {
      const headers = await getAuthHeaders();
      const res = await fetch('/api/auth-portal?action=verify-otp', {
        method: 'POST',
        headers,
        body: JSON.stringify({ action: 'verify-otp', email, otp, challengeToken, purpose }),
        signal: AbortSignal.timeout(15_000),
      });
      const data = await res.json().catch(() => ({}));
      return { verified: res.ok && Boolean(data.verified), error: data.error };
    } catch {
      return { verified: false, error: 'Unable to reach 2FA verification service.' };
    }
  }

  async verifyPortalPasskey(
    role: 'mentor' | 'admin',
    passkey: string
  ): Promise<{ verified: boolean; error?: string }> {
    try {
      const headers = await getAuthHeaders();
      const res = await fetch('/api/verify-portal-passkey', {
        method: 'POST',
        headers,
        body: JSON.stringify({ role, passkey }),
        signal: AbortSignal.timeout(8000),
      });
      const data = await res.json().catch(() => ({}));
      return { verified: res.ok && Boolean(data.verified), error: data.error };
    } catch {
      return { verified: false, error: 'Unable to reach passkey verification service.' };
    }
  }

  async updatePortalPasskeys(params: {
    currentAdminPasskey: string;
    newMentorPasskey?: string;
    newAdminPasskey?: string;
  }): Promise<{ success: boolean; error?: string; message?: string }> {
    try {
      const headers = await getAuthHeaders();
      const res = await fetch('/api/update-portal-credentials', {
        method: 'POST',
        headers,
        body: JSON.stringify(params),
        signal: AbortSignal.timeout(8000),
      });
      const data = await res.json().catch(() => ({}));
      return { success: res.ok && Boolean(data.success), error: data.error, message: data.message };
    } catch {
      return { success: false, error: 'Could not update passkeys.' };
    }
  }
}

export const backendApi = new BackendApiClient();
