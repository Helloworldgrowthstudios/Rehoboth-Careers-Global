/**
 * Rehoboth Careers Global — SIWES / Internship Registration Handler (Neon Postgres)
 * Saves registration details and uploaded documents (SIWES letter + CV) directly
 * into the Neon Postgres `siwes_registrations` table via DATABASE_URL.
 * Also supports optional Email notifications with attachments via Resend.
 */
import { neon } from '@neondatabase/serverless';

const MAX_DOC_BYTES = 1.6 * 1024 * 1024; // 1.6 MB guard per uploaded document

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

function sanitizeFile(fileObj, allowedExts) {
  if (!fileObj || typeof fileObj !== 'object') return null;
  const rawName = sanitizeText(fileObj.name, 140).replace(/[/\\:*?"<>|]/g, '_');
  const type = sanitizeText(fileObj.type, 100) || 'application/octet-stream';
  const contentBase64 = typeof fileObj.contentBase64 === 'string' ? fileObj.contentBase64.trim() : '';
  const size = Number(fileObj.size || 0);
  if (!rawName || !contentBase64) return null;

  const dotIdx = rawName.lastIndexOf('.');
  const ext = dotIdx >= 0 ? rawName.slice(dotIdx).toLowerCase() : '';
  if (!allowedExts.includes(ext)) return null;
  if (size > MAX_DOC_BYTES || contentBase64.length > Math.ceil(MAX_DOC_BYTES * 1.45)) return null;

  return {
    name: rawName,
    type,
    size: Number.isFinite(size) && size > 0 ? Math.round(size) : null,
    contentBase64
  };
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  }

  const body = parseBody(req);
  const fullName = sanitizeText(body.fullName, 120);
  const matricNumber = sanitizeText(body.matricNumber, 80);
  const department = sanitizeText(body.department, 120);
  const institutionLevel = sanitizeText(body.institutionLevel, 140);
  const email = sanitizeText(body.email, 160);
  const whatsapp = sanitizeText(body.whatsapp, 40);
  const track = sanitizeText(body.track, 120);
  const targetCompanies = sanitizeText(body.targetCompanies, 240);
  const additionalDetails = sanitizeText(body.additionalDetails, 600);
  const feeLabel = sanitizeText(body.feeLabel, 40) || '₦50,000';
  const feeAcknowledged = Boolean(body.feeAcknowledged);
  const submittedAt = new Date().toISOString();

  if (!fullName || !email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({
      ok: false,
      error: 'Please provide your full name and a valid email address.'
    });
  }

  const siwesLetter = sanitizeFile(body.siwesLetter, ['.pdf', '.doc', '.docx', '.jpg', '.jpeg', '.png']);
  const cvFile = sanitizeFile(body.cvFile, ['.pdf', '.doc', '.docx']);

  const payload = {
    fullName,
    matricNumber: matricNumber || 'Not provided',
    department: department || 'Not provided',
    institutionLevel: institutionLevel || 'Not provided',
    email,
    whatsapp: whatsapp || 'Not provided',
    track: track || 'SIWES / Industrial Training (IT)',
    targetCompanies: targetCompanies || 'Not specified',
    additionalDetails: additionalDetails || 'None',
    feeLabel,
    feeAcknowledged,
    siwesLetterName: siwesLetter ? siwesLetter.name : sanitizeText(body.siwesLetterName, 140) || 'Not attached',
    cvFileName: cvFile ? cvFile.name : sanitizeText(body.cvFileName, 140) || 'Not attached',
    submittedAt,
    source: 'Rehoboth Careers Global Registration Form'
  };

  const channels = {
    neon: 'not_configured',
    email: 'not_configured'
  };

  let registrationId = null;

  // 1. Save registration and uploaded documents to Neon Postgres (primary database)
  const databaseUrl = process.env.DATABASE_URL;
  if (databaseUrl) {
    try {
      const sql = neon(databaseUrl);
      const rows = await sql.query(
        `INSERT INTO siwes_registrations (
          full_name,
          matric_number,
          department,
          institution_level,
          email,
          whatsapp,
          track,
          preferred_company,
          additional_details,
          fee_label,
          fee_acknowledged,
          siwes_letter_name,
          siwes_letter_type,
          siwes_letter_size,
          siwes_letter_data,
          cv_file_name,
          cv_file_type,
          cv_file_size,
          cv_file_data,
          source
        ) VALUES (
          $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11,
          $12, $13, $14, CASE WHEN $15::text IS NOT NULL THEN decode($15::text, 'base64') ELSE NULL END,
          $16, $17, $18, CASE WHEN $19::text IS NOT NULL THEN decode($19::text, 'base64') ELSE NULL END,
          $20
        ) RETURNING id`,
        [
          payload.fullName,
          payload.matricNumber,
          payload.department,
          institutionLevel || null,
          payload.email,
          payload.whatsapp,
          payload.track,
          payload.targetCompanies,
          additionalDetails || null,
          payload.feeLabel,
          payload.feeAcknowledged,
          siwesLetter ? siwesLetter.name : null,
          siwesLetter ? siwesLetter.type : null,
          siwesLetter ? siwesLetter.size : null,
          siwesLetter ? siwesLetter.contentBase64 : null,
          cvFile ? cvFile.name : null,
          cvFile ? cvFile.type : null,
          cvFile ? cvFile.size : null,
          cvFile ? cvFile.contentBase64 : null,
          payload.source
        ]
      );
      registrationId = rows && rows[0] ? rows[0].id : null;
      channels.neon = 'sent';
    } catch (err) {
      console.error('Neon insert failed:', err && err.message ? err.message : err);
      channels.neon = 'failed';
    }
  }

  // 2. Optional Email Notification with attached SIWES Letter & CV via Resend
  const resendKey = process.env.RESEND_API_KEY;
  const contactEmail = process.env.CONTACT_TO_EMAIL;

  if (resendKey && contactEmail) {
    try {
      const attachments = [];
      if (siwesLetter) {
        attachments.push({
          filename: `SIWES-Letter-${siwesLetter.name}`,
          content: siwesLetter.contentBase64
        });
      }
      if (cvFile) {
        attachments.push({
          filename: `CV-${cvFile.name}`,
          content: cvFile.contentBase64
        });
      }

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
          subject: `New SIWES Registration: ${fullName} (${payload.matricNumber})`,
          text: [
            'New SIWES / Internship Registration — Rehoboth Careers Global',
            '--------------------------------------------------------------',
            registrationId ? `Reference ID: #${registrationId}` : '',
            `Full Name: ${payload.fullName}`,
            `Matric Number: ${payload.matricNumber}`,
            `Department: ${payload.department}`,
            `School & Level: ${payload.institutionLevel}`,
            `Email: ${payload.email}`,
            `WhatsApp / Phone: ${payload.whatsapp}`,
            `Program / Track: ${payload.track}`,
            `Preferred Company: ${payload.targetCompanies}`,
            `Additional Details: ${payload.additionalDetails}`,
            `Fee Acknowledged (${payload.feeLabel}): ${payload.feeAcknowledged ? 'Yes' : 'No'}`,
            `SIWES Letter: ${payload.siwesLetterName}`,
            `CV File: ${payload.cvFileName}`,
            `Submitted: ${payload.submittedAt}`
          ]
            .filter(Boolean)
            .join('\n'),
          attachments
        })
      });
      channels.email = emailRes.ok ? 'sent' : 'failed';
    } catch {
      channels.email = 'failed';
    }
  }

  return res.status(channels.neon === 'failed' ? 500 : 200).json({
    ok: channels.neon !== 'failed',
    registrationId,
    channels,
    received: payload
  });
}
