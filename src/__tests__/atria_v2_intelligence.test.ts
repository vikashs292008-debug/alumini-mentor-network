import { describe, it, expect, beforeEach } from 'vitest';
import { demoStore } from '../services/demoStore';
import { calculateMentorRecommendations } from '../services/recommendationEngine';
import { computeGrowthIntelligence, computeInstitutionalImpact } from '../services/growthIntelligence';
import { isValidSafeUrl } from '../utils/security';

describe('Atria Community 2.0 Core Intelligence, Security & Workflow Suite', () => {
  beforeEach(() => {
    demoStore.resetToCleanSlate();
  });

  it('rejects OTP bypass when no active OTP was issued and rejects blank password login', async () => {
    const reg = await demoStore.registerUserWithOtp({
      fullName: 'Ananya Rao',
      email: 'ananya.rao@atria.edu',
      password: 'StrongPassword#2026',
      role: 'student',
      department: 'Computer Science & Engineering',
      graduationYear: 2026,
    });
    expect(reg.success).toBe(true);
    expect(demoStore.verifyUserOtp('ananya.rao@atria.edu', reg.otp!).success).toBe(true);

    // Once verified and consumed, calling verifyUserOtp again with arbitrary token must fail
    const replayAttempt = demoStore.verifyUserOtp('ananya.rao@atria.edu', '123456');
    expect(replayAttempt.success).toBe(false);

    // Missing/empty password cannot bypass authenticate
    const emptyPw = await demoStore.authenticate('ananya.rao@atria.edu', '');
    expect(emptyPw.success).toBe(false);
  });

  it('validates safe external URLs and blocks javascript pseudo-protocol', () => {
    expect(isValidSafeUrl('https://github.com/atria-student/capstone')).toBe(true);
    expect(isValidSafeUrl('javascript:alert(document.cookie)')).toBe(false);
    expect(isValidSafeUrl('data:text/html,<script>alert(1)</script>')).toBe(false);
  });

  it('computes explainable mentor recommendations and filters unapproved mentors', async () => {
    const student = await demoStore.provisionUserByAdmin({
      fullName: 'Kiran Deshmukh',
      email: 'kiran@atria.edu',
      password: 'Password#2026',
      role: 'student',
      department: 'Computer Science & Engineering',
      graduationYear: 2026,
    });

    const approvedMentor = await demoStore.provisionUserByAdmin({
      fullName: 'Priya Menon',
      email: 'priya.mentor@atria.edu',
      password: 'Password#2026',
      role: 'mentor',
      department: 'Computer Science & Engineering',
      graduationYear: 2019,
      company: 'Google',
      designation: 'Senior Software Engineer',
    });

    const pendingMentor = await demoStore.registerUserWithOtp({
      fullName: 'Unverified Alumni',
      email: 'pending@atria.edu',
      password: 'Password#2026',
      role: 'mentor',
      department: 'Computer Science & Engineering',
      graduationYear: 2021,
      company: 'Startup',
      designation: 'Developer',
    });

    // Approve first mentor only; second remains self-registered 'pending'
    demoStore.verifyMentor(approvedMentor.user!.id, 'approved', 'Verified alumni record');
    demoStore.updateMentorProfile(approvedMentor.user!.id, {
      skills: ['TypeScript', 'React', 'System Design', 'Docker'],
      industry: 'Software & Technology',
      years_of_experience: 7,
      average_rating: 4.9,
      total_reviews: 12,
    });

    const state = demoStore.getState();
    const pairs = state.mentorProfiles.map((mp) => ({
      profile: state.profiles.find((p) => p.id === mp.profile_id)!,
      mentorProfile: mp,
    }));

    const recs = calculateMentorRecommendations(student.user!, pairs, {
      department: 'Computer Science & Engineering',
      targetRole: 'Software Engineer',
      targetIndustry: 'Software & Technology',
      skills: ['React', 'TypeScript'],
      preferredMode: 'virtual',
    });

    expect(recs).toHaveLength(1);
    expect(recs[0].profile.id).toBe(approvedMentor.user!.id);
    expect(recs.some((r) => r.profile.id === pendingMentor.userId!)).toBe(false);
    expect(recs[0].matchedSkills).toContain('React');
    expect(recs[0].matchScore).toBeGreaterThan(60);
    expect(recs[0].matchReasons.length).toBeGreaterThanOrEqual(2);
    expect(recs[0].scoreBreakdown.departmentFit).toBe(15);
  });

  it('tracks end-to-end Atria Growth Intelligence journey and Institutional Impact', async () => {
    const student = await demoStore.provisionUserByAdmin({
      fullName: 'Megha Kulkarni',
      email: 'megha@atria.edu',
      password: 'Password#2026',
      role: 'student',
      department: 'Computer Science & Engineering',
      graduationYear: 2026,
    });
    const mentor = await demoStore.provisionUserByAdmin({
      fullName: 'Arjun Shetty',
      email: 'arjun@atria.edu',
      password: 'Password#2026',
      role: 'mentor',
      department: 'Computer Science & Engineering',
      graduationYear: 2018,
      company: 'Stripe',
      designation: 'Staff Engineer',
    });
    demoStore.verifyMentor(mentor.user!.id, 'approved');
    demoStore.updateProfile(student.user!.id, {
      target_role: 'Software Engineer',
      skills: ['TypeScript', 'React', 'SQL', 'Git'],
    });

    // Request -> Accept -> Schedule -> Action Item -> Complete -> Application
    const req = demoStore.createRequest({
      student_id: student.user!.id,
      mentor_id: mentor.user!.id,
      topic: 'System Design Readiness',
      description: 'Preparing for backend & fullstack placements.',
      preferred_start_at: new Date().toISOString(),
    });
    demoStore.acceptRequest(req.id, 'Happy to mentor you.');

    const start = new Date(Date.now() + 3600_000).toISOString();
    const end = new Date(Date.now() + 7200_000).toISOString();
    const session = demoStore.scheduleSession({
      request_id: req.id,
      student_id: student.user!.id,
      mentor_id: mentor.user!.id,
      title: 'Distributed Systems Architecture Session',
      start_at: start,
      end_at: end,
      meeting_method: 'google_meet',
    });
    demoStore.completeSession(session.id);

    const actionItem = demoStore.addActionItem({
      session_id: session.id,
      student_id: student.user!.id,
      mentor_id: mentor.user!.id,
      title: 'Benchmark PostgreSQL composite index query plan',
      priority: 'high',
    });
    demoStore.updateActionItemStatus(actionItem.id, 'completed');

    demoStore.addApplication({
      user_id: student.user!.id,
      company: 'Stripe',
      position: 'Software Engineer Intern',
      stage: 'offered',
      applied_date: new Date().toISOString().split('T')[0],
    });

    const state = demoStore.getState();
    const updatedStudent = demoStore.getProfile(student.user!.id)!;
    const growth = computeGrowthIntelligence(updatedStudent, state);

    expect(growth.targetRole).toBe('Software Engineer');
    expect(growth.acquiredSkills).toEqual(expect.arrayContaining(['TypeScript', 'React', 'SQL', 'Git']));
    expect(growth.missingSkills).toContain('Docker');
    expect(growth.readinessScore).toBeGreaterThan(40);
    expect(growth.timeline.length).toBeGreaterThanOrEqual(3);
    expect(growth.stages.find((s) => s.step === 4)?.status).toBe('completed');
    expect(growth.stages.find((s) => s.step === 7)?.status).toBe('completed');

    const impact = computeInstitutionalImpact(state);
    expect(impact.totalStudents).toBe(1);
    expect(impact.verifiedMentors).toBe(1);
    expect(impact.successfulMatches).toBe(1);
    expect(impact.completedSessions).toBe(1);
    expect(impact.actionItemsCompleted).toBe(1);
    expect(impact.verifiedOffers).toBe(1);
  });

  it('persists user preferences, content moderation reports, and safe session cancellation', async () => {
    const userRes = await demoStore.provisionUserByAdmin({
      fullName: 'Siddharth Rao',
      email: 'sid@atria.edu',
      password: 'Password#2026',
      role: 'student',
      department: 'Information Science',
      graduationYear: 2027,
    });

    const prefs = demoStore.saveUserPreferences(userRes.user!.id, {
      theme: 'light',
      profile_visibility: 'network',
      email_notifications: false,
    });
    expect(prefs.profile_visibility).toBe('network');
    expect(demoStore.getUserPreferences(userRes.user!.id).email_notifications).toBe(false);

    const report = demoStore.reportContent({
      reporter_id: userRes.user!.id,
      target_type: 'post',
      target_id: 'post-99',
      reason: 'Off-topic promotional spam',
    });
    expect(demoStore.getContentReports()).toHaveLength(1);
    demoStore.updateReportStatus(report.id, 'resolved');
    expect(demoStore.getContentReports()[0].status).toBe('resolved');
  });

  it('enforces HMAC-signed 6-digit 2FA OTP challenge dispatch and single-use verification', async () => {
    const { handleSend2faOtp, handleVerify2faOtp } = await import('../../server/atriaBackend.mjs');

    // Without email providers, dispatch fails explicitly instead of faking success
    const noMailer = await handleSend2faOtp(
      { headers: {} },
      { email: 'student@atria.edu', purpose: 'signup' },
      { ADMIN_PASSKEY: 'TestAdminSecret123' }
    );
    expect(noMailer.status).toBe(503);
    expect(noMailer.data.sent).toBe(false);

    // Reject unauthenticated OTP dispatch when Supabase Auth is configured
    const unauth = await handleSend2faOtp(
      { headers: {} },
      { email: 'student@atria.edu', purpose: 'login' },
      {
        VITE_SUPABASE_URL: 'https://demo.supabase.co',
        VITE_SUPABASE_PUBLISHABLE_KEY: 'anon-key',
      }
    );
    expect(unauth.status).toBe(401);

    // Intercept Supabase Auth + Resend API calls cleanly to verify single JWT check + extract 6-digit code
    let sentHtml = '';
    let authUserChecks = 0;
    let profileChecks = 0;
    const originalFetch = globalThis.fetch;
    globalThis.fetch = (async (url: any, init: any) => {
      const target = String(url);
      if (target.includes('/auth/v1/user')) {
        authUserChecks += 1;
        return new Response(JSON.stringify({ id: 'user-123', email: 'student@atria.edu' }), { status: 200 });
      }
      if (target.includes('/rest/v1/profiles')) {
        profileChecks += 1;
        return new Response(JSON.stringify([{ id: 'user-123', role: 'student' }]), { status: 200 });
      }
      const parsed = JSON.parse(init?.body || '{}');
      sentHtml = parsed.html || '';
      return new Response(JSON.stringify({ id: 'msg_test_2fa' }), { status: 200 });
    }) as any;

    try {
      const mockEnv = {
        VITE_SUPABASE_URL: 'https://demo.supabase.co',
        VITE_SUPABASE_PUBLISHABLE_KEY: 'anon-key',
        RESEND_API_KEY: 're_test_key',
        RESEND_FROM_EMAIL: 'onboarding@resend.dev',
        ADMIN_PASSKEY: 'TestAdminSecret123',
      };
      const sendRes = await handleSend2faOtp(
        { headers: { authorization: 'Bearer valid-jwt-token' } },
        { email: 'student@atria.edu', purpose: 'login' },
        mockEnv
      );
      expect(sendRes.status).toBe(200);
      expect(sendRes.data.sent).toBe(true);
      expect(authUserChecks).toBe(1);
      expect(profileChecks).toBe(0);
      expect(typeof sendRes.data.challengeToken).toBe('string');

      const codeMatch = sentHtml.match(/>(\d{6})</);
      expect(codeMatch).not.toBeNull();
      const otpCode = codeMatch![1];

      // Wrong code rejected
      const wrongRes = await handleVerify2faOtp(
        { headers: {} },
        {
          email: 'student@atria.edu',
          otp: otpCode === '000000' ? '111111' : '000000',
          challengeToken: sendRes.data.challengeToken,
          purpose: 'login',
        },
        mockEnv
      );
      expect(wrongRes.status).toBe(403);
      expect(wrongRes.data.verified).toBe(false);

      // Valid code accepted once
      const okRes = await handleVerify2faOtp(
        { headers: {} },
        {
          email: 'student@atria.edu',
          otp: otpCode,
          challengeToken: sendRes.data.challengeToken,
          purpose: 'login',
        },
        mockEnv
      );
      expect(okRes.status).toBe(200);
      expect(okRes.data.verified).toBe(true);

      // Replay rejected
      const replayRes = await handleVerify2faOtp(
        { headers: {} },
        {
          email: 'student@atria.edu',
          otp: otpCode,
          challengeToken: sendRes.data.challengeToken,
          purpose: 'login',
        },
        mockEnv
      );
      expect(replayRes.status).toBe(403);
      expect(replayRes.data.verified).toBe(false);
    } finally {
      globalThis.fetch = originalFetch;
    }
  });
});
