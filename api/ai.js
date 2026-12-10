import { checkRateLimit, getClientIp, handleAiTask } from '../server/atriaBackend.mjs';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const ip = getClientIp(req);
  if (!checkRateLimit(ip, 'ai-engine', 30, 60_000)) {
    return res.status(429).json({ error: 'AI rate limit exceeded. Wait a moment before retrying.' });
  }

  const task = req.query?.task || req.body?.task || 'copilot';
  const result = await handleAiTask(task, req.body || {}, process.env);
  return res.status(result.status).json(result.data);
}
