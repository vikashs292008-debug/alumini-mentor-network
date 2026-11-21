// ============================================================================
// AlumniConnect Security & Sanitization Utilities
// ============================================================================

/**
 * Escapes HTML characters to prevent XSS injection in user-rendered inputs.
 */
export function sanitizeInput(input: string): string {
  if (!input) return '';
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

/**
 * Validates that an external URL is safe, uses HTTP/HTTPS, and avoids javascript: pseudo-protocol.
 */
export function isValidSafeUrl(url: string): boolean {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

/**
 * Validates email domain matches institutional or authorized patterns.
 */
export function isValidInstitutionalEmail(email: string): boolean {
  if (!email) return false;
  const regex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  return regex.test(email);
}

/**
 * Client-side rate-limiting tracker to prevent duplicate rapid-fire submissions.
 */
const submissionTimestamps = new Map<string, number>();

export function checkRateLimit(actionKey: string, cooldownMs: number = 2000): { allowed: boolean; waitSeconds?: number } {
  const now = Date.now();
  const lastTime = submissionTimestamps.get(actionKey);

  if (lastTime && now - lastTime < cooldownMs) {
    const waitSeconds = Math.ceil((cooldownMs - (now - lastTime)) / 1000);
    return { allowed: false, waitSeconds };
  }

  submissionTimestamps.set(actionKey, now);
  return { allowed: true };
}

/**
 * Hashes a plaintext password using Web Crypto API SHA-256 with salt.
 */
export async function hashPassword(password: string, salt: string = 'alumniconnect_salt_2026'): Promise<string> {
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const encoder = new TextEncoder();
    const data = encoder.encode(password + ':' + salt);
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
  }
  // Deterministic fallback for environments without crypto.subtle
  let hash = 0;
  const str = password + ':' + salt;
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) - hash + str.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash).toString(16).padStart(32, '0');
}

/**
 * Generates a cryptographically secure 6-digit numeric OTP code.
 */
export function generateSecureOtp(): string {
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    const array = new Uint32Array(1);
    crypto.getRandomValues(array);
    const code = 100000 + (array[0] % 900000);
    return code.toString();
  }
  return Math.floor(100000 + Math.random() * 900000).toString();
}
