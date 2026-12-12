import {
  checkRateLimit,
  getClientIp,
  handleSend2faOtp,
  handleUpdatePortalCredentials,
  handleVerify2faOtp,
  handleVerifyPortalPasskey,
} from '../server/atriaBackend.mjs';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const ip = getClientIp(req);
  if (!checkRateLimit(ip, 'auth-portal', 20, 60_000)) {
    return res.status(429).json({ error: 'Too many portal verification attempts. Try again in 1 minute.' });
  }

  const action = String(req.query?.action || req.body?.action || 'verify').toLowerCase();
  const result =
    action === 'update' || action === 'update-credentials'
      ? await handleUpdatePortalCredentials(req, req.body || {}, process.env)
      : action === 'send-otp'
      ? await handleSend2faOtp(req, req.body || {}, process.env)
      : action === 'verify-otp'
      ? await handleVerify2faOtp(req, req.body || {}, process.env)
      : await handleVerifyPortalPasskey(req, req.body || {}, process.env);

  return res.status(result.status).json(result.data);
}
