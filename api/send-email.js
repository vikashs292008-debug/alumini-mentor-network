export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { to, subject, html } = req.body || {};
  const apiKey = process.env.RESEND_API_KEY || '';
  const defaultFrom = process.env.RESEND_FROM_EMAIL || 'onboarding@resend.dev';
  const verifiedTestRecipient = 'vikashs290707@gmail.com';

  const sendToResend = async (recipient, subjectPrefix = '') => {
    return await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: defaultFrom,
        to: recipient,
        subject: subjectPrefix ? `${subjectPrefix} ${subject}` : subject,
        html,
      }),
    });
  };

  try {
    let resendRes = await sendToResend(to);
    let data = await resendRes.json();

    if (resendRes.status === 403 && data?.message?.includes('own email address')) {
      resendRes = await sendToResend(verifiedTestRecipient, `[For: ${to}]`);
      data = await resendRes.json();
      data.forwardedToTestInbox = verifiedTestRecipient;
    }

    return res.status(resendRes.status).json(data);
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Send failed' });
  }
}
