import { checkRateLimit, getClientIp, handleSendEmail } from '../server/atriaBackend.mjs';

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
  if (!checkRateLimit(ip, 'send-email', 20, 60_000)) {
    return res.status(429).json({ error: 'Email rate limit exceeded. Wait 1 minute before retrying.' });
  }

  const result = await handleSendEmail(req, parseBody(req), process.env);
  return res.status(result.status).json(result.data);
}
