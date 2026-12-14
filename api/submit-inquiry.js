/**
 * Rehoboth Careers Global — Multi-Channel Inquiry Handler
 * Supports forwarding inquiries to:
 *  1. Google Sheets (via Google Apps Script Web App URL in GOOGLE_SHEETS_WEBHOOK_URL)
 *  2. Google Forms (via GOOGLE_FORM_ACTION_URL + GOOGLE_FORM_ENTRIES JSON)
 *  3. Email (via RESEND_API_KEY + CONTACT_TO_EMAIL, or FORMSPREE_ENDPOINT)
 */

function parseBody(req) {
  if (!req.body) return {};
  if (typeof req.body === 'string') {
    try {
      return JSON.parse(req.body);
    } catch {
      return {};
    }
  }
  return req.body;
}

function sanitizeText(value, maxLen = 300) {
  return String(value || '')
    .trim()
    .replace(/\s+/g, ' ')
    .slice(0, maxLen);
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  }

  const body = parseBody(req);
  const fullName = sanitizeText(body.fullName, 120);
  const email = sanitizeText(body.email, 160);
  const whatsapp = sanitizeText(body.whatsapp, 40);
  const track = sanitizeText(body.track, 120);
  const targetCompanies = sanitizeText(body.targetCompanies, 200);
  const submittedAt = new Date().toISOString();

  if (!fullName || !email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({
      ok: false,
      error: 'Please provide your full name and a valid email address.'
    });
  }

  const payload = {
    fullName,
    email,
    whatsapp: whatsapp || 'Not provided',
    track: track || 'General Inquiry',
    targetCompanies: targetCompanies || 'Not specified',
    submittedAt,
    source: 'Rehoboth Careers Global Landing Page'
  };

  const channels = {
    googleSheets: 'not_configured',
    googleForm: 'not_configured',
    email: 'not_configured'
  };

  // 1. Forward to Google Sheets Apps Script Webhook (if configured)
  const sheetsWebhook = process.env.GOOGLE_SHEETS_WEBHOOK_URL;
  if (sheetsWebhook) {
    try {
      const sheetRes = await fetch(sheetsWebhook, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      channels.googleSheets = sheetRes.ok ? 'sent' : 'failed';
    } catch {
      channels.googleSheets = 'failed';
    }
  }

  // 2. Forward to Google Form directly (if configured)
  const formActionUrl = process.env.GOOGLE_FORM_ACTION_URL;
  const formEntriesRaw = process.env.GOOGLE_FORM_ENTRIES;
  if (formActionUrl && formEntriesRaw) {
    try {
      const entryMap = JSON.parse(formEntriesRaw);
      const params = new URLSearchParams();
      if (entryMap.fullName) params.append(entryMap.fullName, payload.fullName);
      if (entryMap.email) params.append(entryMap.email, payload.email);
      if (entryMap.whatsapp) params.append(entryMap.whatsapp, payload.whatsapp);
      if (entryMap.track) params.append(entryMap.track, payload.track);
      if (entryMap.targetCompanies) params.append(entryMap.targetCompanies, payload.targetCompanies);

      const formRes = await fetch(formActionUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: params.toString()
      });
      channels.googleForm = formRes.ok || formRes.status === 200 ? 'sent' : 'failed';
    } catch {
      channels.googleForm = 'failed';
    }
  }

  // 3. Send Email via Resend or Formspree (if configured)
  const resendKey = process.env.RESEND_API_KEY;
  const contactEmail = process.env.CONTACT_TO_EMAIL;
  const formspreeEndpoint = process.env.FORMSPREE_ENDPOINT;

  if (resendKey && contactEmail) {
    try {
      const emailRes = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          from: process.env.RESEND_FROM_EMAIL || 'Rehoboth Careers Global <onboarding@resend.dev>',
          to: [contactEmail],
          reply_to: email,
          subject: `New Career Inquiry: ${fullName} (${payload.track})`,
          text: [
            'New Career Guidance Request — Rehoboth Careers Global',
            '----------------------------------------------------',
            `Name: ${payload.fullName}`,
            `Email: ${payload.email}`,
            `WhatsApp / Phone: ${payload.whatsapp}`,
            `Track: ${payload.track}`,
            `Target Companies / Role: ${payload.targetCompanies}`,
            `Submitted: ${payload.submittedAt}`
          ].join('\n')
        })
      });
      channels.email = emailRes.ok ? 'sent' : 'failed';
    } catch {
      channels.email = 'failed';
    }
  } else if (formspreeEndpoint) {
    try {
      const fsRes = await fetch(formspreeEndpoint, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      });
      channels.email = fsRes.ok ? 'sent' : 'failed';
    } catch {
      channels.email = 'failed';
    }
  }

  return res.status(200).json({
    ok: true,
    channels,
    received: payload
  });
}
