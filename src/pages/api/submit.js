import nodemailer from 'nodemailer';
import { google } from 'googleapis';

const EMAIL_TO = process.env.EMAIL_TO || 'enquiry@we2tech.pro';
const SMTP_HOST = process.env.SMTP_HOST || (process.env.SMTP_USER ? 'smtp.gmail.com' : '');
const SMTP_PORT = process.env.SMTP_PORT || '465';
const EMAIL_FROM = process.env.EMAIL_FROM || process.env.SMTP_USER || EMAIL_TO;

const MAX_BODY_BYTES = 32 * 1024;
const RATE_WINDOW_MS = 60 * 1000;
const RATE_MAX = 5;

const LIMITS = {
  name: 120,
  email: 254,
  phone: 40,
  company: 160,
  projectType: 120,
  message: 5000,
};

// Best-effort in-memory limiter. Serverless instances do not share memory, so
// this is a speed bump for casual abuse, not a durable quota.
const rateBuckets = new Map();

function clientIp(req) {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded) {
    return forwarded.split(',')[0].trim();
  }
  return (req.socket && req.socket.remoteAddress) || 'unknown';
}

function isRateLimited(ip) {
  const now = Date.now();
  const bucket = rateBuckets.get(ip);
  if (!bucket || now - bucket.start > RATE_WINDOW_MS) {
    rateBuckets.set(ip, { start: now, count: 1 });
    if (rateBuckets.size > 5000) {
      for (const [key, value] of rateBuckets) {
        if (now - value.start > RATE_WINDOW_MS) rateBuckets.delete(key);
      }
    }
    return false;
  }
  bucket.count += 1;
  return bucket.count > RATE_MAX;
}

// Header-safe text: strip CR/LF and control characters, collapse whitespace.
function clean(value, max) {
  return String(value == null ? '' : value)
    .replace(/[\r\n]+/g, ' ')
    .replace(/[\u0000-\u001f\u007f]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max);
}

function cleanMultiline(value, max) {
  return String(value == null ? '' : value)
    .replace(/\r\n/g, '\n')
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, '')
    .trim()
    .slice(0, max);
}

// Google Sheets evaluates cells that start with these characters, even with
// RAW input in some clients. Prefix a quote so a message can never become a
// formula (=IMPORTXML(...) and friends).
function neutralizeFormula(value) {
  const text = String(value == null ? '' : value);
  return /^[=+\-@\t]/.test(text) ? `'${text}` : text;
}

function isValidEmail(value) {
  return /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]{2,}$/.test(value);
}

function validate(payload) {
  const fields = {};
  if (!payload.name) fields.name = 'required';
  if (!payload.email) fields.email = 'required';
  else if (!isValidEmail(payload.email)) fields.email = 'invalid';
  if (!payload.message) fields.message = 'required';
  return fields;
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ ok: false, message: 'Method not allowed' });
  }

  // Reject oversized payloads before touching them.
  const declared = Number(req.headers['content-length'] || 0);
  if (declared > MAX_BODY_BYTES) {
    return res.status(413).json({ ok: false, message: 'Request too large' });
  }

  const ip = clientIp(req);
  if (isRateLimited(ip)) {
    return res.status(429).json({
      ok: false,
      message: 'Too many attempts. Please try again in a minute.',
    });
  }

  const body = req.body || {};

  // Honeypot: real users never fill this hidden field. Pretend success.
  if (body.website) {
    return res.json({ ok: true });
  }

  const payload = {
    name: clean(body.name, LIMITS.name),
    email: clean(body.email, LIMITS.email),
    phone: clean(body.phone, LIMITS.phone),
    company: clean(body.company, LIMITS.company),
    projectType: clean(body.projectType, LIMITS.projectType),
    message: cleanMultiline(body.message, LIMITS.message),
  };

  const fields = validate(payload);
  if (Object.keys(fields).length) {
    return res.status(400).json({
      ok: false,
      message: 'Please check the form and try again.',
      fields,
    });
  }

  if (!process.env.SMTP_USER || !process.env.SMTP_PASS || !SMTP_HOST) {
    console.error('Contact form: SMTP is not configured');
    return res.status(500).json({ ok: false, message: 'Email service unavailable' });
  }

  try {
    const port = Number(SMTP_PORT) || 465;
    const transporter = nodemailer.createTransport({
      host: SMTP_HOST,
      port,
      secure: port === 465,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
      connectionTimeout: 10000,
      greetingTimeout: 10000,
      socketTimeout: 20000,
    });

    await transporter.sendMail({
      // EMAIL_FROM is our own verified sender; the visitor's name only labels it.
      from: `"${payload.name.replace(/["<>]/g, '') || 'Website Enquiry'}" <${EMAIL_FROM}>`,
      to: EMAIL_TO,
      replyTo: payload.email,
      subject: `Website enquiry from ${payload.name || 'visitor'}`,
      text: [
        `Name: ${payload.name || '-'}`,
        `Company: ${payload.company || '-'}`,
        `Email: ${payload.email || '-'}`,
        `Phone / WhatsApp: ${payload.phone || '-'}`,
        `Project type: ${payload.projectType || '-'}`,
        '',
        'Message:',
        payload.message || '-',
      ].join('\n'),
    });
  } catch (err) {
    // Log details server-side only; never leak SMTP internals to the client.
    console.error('Contact form: email send failed', err);
    const code = err.code || '';
    let reason = 'unknown';
    if (code === 'EAUTH' || err.responseCode === 535) reason = 'auth';
    else if (
      ['ETIMEDOUT', 'ECONNECTION', 'ESOCKET', 'ENOTFOUND', 'EHOSTUNREACH', 'ECONNREFUSED'].includes(
        code
      )
    ) {
      reason = 'connection';
    } else if (code === 'EENVELOPE') reason = 'sender';
    return res
      .status(500)
      .json({ ok: false, message: 'Could not send your message', reason });
  }

  // Sheets failure must not fail the request: the enquiry email already went out.
  try {
    const auth = new google.auth.GoogleAuth({
      credentials: {
        client_email: process.env.GOOGLE_CLIENT_EMAIL,
        private_key: process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
      },
      scopes: ['https://www.googleapis.com/auth/spreadsheets'],
    });

    const sheets = google.sheets({ auth, version: 'v4' });

    await sheets.spreadsheets.values.append({
      spreadsheetId: process.env.GOOGLE_SHEET_ID,
      range: 'A1:F1',
      valueInputOption: 'RAW',
      resource: {
        values: [
          [
            neutralizeFormula(payload.name),
            neutralizeFormula(payload.email),
            neutralizeFormula(payload.phone),
            neutralizeFormula(payload.company),
            neutralizeFormula(payload.projectType),
            neutralizeFormula(payload.message),
          ],
        ],
      },
    });
  } catch (sheetErr) {
    console.error('Contact form: sheets append failed', sheetErr);
  }

  return res.json({ ok: true });
}
