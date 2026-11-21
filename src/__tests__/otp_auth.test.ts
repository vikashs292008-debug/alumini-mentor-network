import { describe, it, expect, beforeEach } from 'vitest';
import { demoStore } from '../services/demoStore';
import { generateSecureOtp, hashPassword } from '../utils/security';

describe('Real OTP Authentication & Clean Slate Subsystem', () => {
  beforeEach(() => {
    demoStore.resetToCleanSlate();
  });

  it('initializes with clean slate (0 fake profiles)', () => {
    expect(demoStore.isCleanSlate()).toBe(true);
    expect(demoStore.getState().profiles.length).toBe(0);
    expect(demoStore.getState().credentials.length).toBe(0);
  });

  it('generates secure 6-digit cryptographic OTPs', () => {
    const code = generateSecureOtp();
    expect(code).toHaveLength(6);
    expect(/^\d{6}$/.test(code)).toBe(true);
  });

  it('registers a new user and issues a verification OTP', async () => {
    const res = await demoStore.registerUserWithOtp({
      fullName: 'Vikash Sharma',
      email: 'vikash.sharma@atria.edu',
      password: 'MySecurePassword2026!',
      role: 'student',
      department: 'Computer Science & Engineering',
      graduationYear: 2026,
    });

    expect(res.success).toBe(true);
    expect(res.otp).toBeDefined();
    expect(res.otp).toHaveLength(6);

    // Profile created
    const profile = demoStore.getProfile(res.userId!);
    expect(profile).toBeDefined();
    expect(profile?.full_name).toBe('Vikash Sharma');

    // Email not verified yet
    const authRes = await demoStore.authenticate('vikash.sharma@atria.edu', 'MySecurePassword2026!');
    expect(authRes.requiresOtp).toBe(true);
  });

  it('successfully verifies OTP and activates account', async () => {
    const reg = await demoStore.registerUserWithOtp({
      fullName: 'Aarav Kumar',
      email: 'aarav.kumar@atria.edu',
      password: 'Password123!',
      role: 'student',
      department: 'Data Science & Artificial Intelligence',
      graduationYear: 2026,
    });

    // Incorrect OTP fails
    const badVerify = demoStore.verifyUserOtp('aarav.kumar@atria.edu', '000000');
    expect(badVerify.success).toBe(false);

    // Correct OTP succeeds
    const goodVerify = demoStore.verifyUserOtp('aarav.kumar@atria.edu', reg.otp!);
    expect(goodVerify.success).toBe(true);

    // Now authentication succeeds
    const auth = await demoStore.authenticate('aarav.kumar@atria.edu', 'Password123!');
    expect(auth.success).toBe(true);
    expect(auth.user?.full_name).toBe('Aarav Kumar');
  });

  it('allows administrator to provision users directly with active status', async () => {
    const res = await demoStore.provisionUserByAdmin({
      fullName: 'Dr. Evelyn Vance',
      email: 'evelyn.vance@atria.edu',
      password: 'AdminPassword123!',
      role: 'admin',
      department: 'Administration',
      graduationYear: 2005,
    });

    expect(res.success).toBe(true);
    const auth = await demoStore.authenticate('evelyn.vance@atria.edu', 'AdminPassword123!');
    expect(auth.success).toBe(true);
    expect(auth.user?.role).toBe('admin');
  });

  it('resets password with OTP code successfully', async () => {
    await demoStore.provisionUserByAdmin({
      fullName: 'Rohan Gupta',
      email: 'rohan.gupta@atria.edu',
      password: 'OldPassword123!',
      role: 'student',
      department: 'Information Systems',
      graduationYear: 2025,
    });

    const resetReq = demoStore.requestPasswordResetOtp('rohan.gupta@atria.edu');
    expect(resetReq.success).toBe(true);
    expect(resetReq.otp).toBeDefined();

    const resetRes = await demoStore.resetPasswordWithOtp(
      'rohan.gupta@atria.edu',
      resetReq.otp!,
      'NewSecurePassword999!'
    );
    expect(resetRes.success).toBe(true);

    // Old password fails
    const oldAuth = await demoStore.authenticate('rohan.gupta@atria.edu', 'OldPassword123!');
    expect(oldAuth.success).toBe(false);

    // New password succeeds
    const newAuth = await demoStore.authenticate('rohan.gupta@atria.edu', 'NewSecurePassword999!');
    expect(newAuth.success).toBe(true);
  });

  it('enforces 6-digit login OTP challenge even after email verification', async () => {
    const reg = await demoStore.registerUserWithOtp({
      fullName: 'Meera Nair',
      email: 'meera.nair@atria.edu',
      password: 'StrongPassword1!',
      role: 'mentor',
      department: 'Computer Science & Engineering',
      graduationYear: 2020,
      company: 'Google',
      designation: 'Senior SWE',
    });

    expect(demoStore.verifyUserOtp('meera.nair@atria.edu', reg.otp!).success).toBe(true);

    // Interactive UI login requests OTP again
    const loginChallenge = await demoStore.authenticate('meera.nair@atria.edu', 'StrongPassword1!', {
      requireLoginOtp: true,
    });
    expect(loginChallenge.requiresOtp).toBe(true);
    expect(loginChallenge.otp).toHaveLength(6);

    // Wrong OTP must fail even though emailVerified is already true
    expect(demoStore.verifyUserOtp('meera.nair@atria.edu', '000000').success).toBe(false);

    // Correct login OTP succeeds and clears consumed OTP
    const verified = demoStore.verifyUserOtp('meera.nair@atria.edu', loginChallenge.otp!);
    expect(verified.success).toBe(true);
    expect(verified.user?.role).toBe('mentor');
  });
});
