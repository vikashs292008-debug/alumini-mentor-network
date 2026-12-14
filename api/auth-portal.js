import {
  checkRateLimit,
  getClientIp,
  handleSend2faOtp,
  handleUpdatePortalCredentials,
  handleVerify2faOtp,
  handleVerifyPortalPasskey,
} from '../server/atriaBackend.mjs';

function parseBody(req) {
  if (!req?.body) return {};
  if (typeof req.body === 'string') {
    try {
      return JSON.parse(req.body);
    } catch {
      return {};
    }
  }
  return req.body;
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const ip = getClientIp(req);
  if (!checkRateLimit(ip, 'auth-portal', 45, 60_000)) {
    return res.status(429).json({ error: 'Too many portal verification attempts. Try again in 1 minute.' });
  }

  const body = parseBody(req);
  let queryAction = req.query?.action;
  if (!queryAction && req.url) {
    try {
      queryAction = new URL(req.url, 'http://localhost').searchParams.get('action');
    } catch {
      // ignore malformed URL
    }
  }

  const action = String(queryAction || body?.action || 'verify').toLowerCase();
  const result =
    action === 'update' || action === 'update-credentials'
      ? await handleUpdatePortalCredentials(req, body, process.env)
      : action === 'send-otp'
      ? await handleSend2faOtp(req, body, process.env)
      : action === 'verify-otp'
      ? await handleVerify2faOtp(req, body, process.env)
      : await handleVerifyPortalPasskey(req, body, process.env);

  return res.status(result.status).json(result.data);
}
