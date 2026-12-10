import { checkRateLimit, getClientIp, handleSendEmail } from '../server/atriaBackend.mjs';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const ip = getClientIp(req);
  if (!checkRateLimit(ip, 'send-email', 10, 60_000)) {
    return res.status(429).json({ error: 'Email rate limit exceeded. Wait 1 minute before retrying.' });
  }

  const result = await handleSendEmail(req, req.body || {}, process.env);
  return res.status(result.status).json(result.data);
}
