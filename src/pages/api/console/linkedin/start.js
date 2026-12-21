import crypto from 'crypto';
import { isConsoleAllowed } from '../../../../lib/console/store';

export default function handler(req, res) {
  if (!isConsoleAllowed(req)) {
    return res.status(404).json({ ok: false, message: 'Not found' });
  }
  const clientId = process.env.LINKEDIN_CLIENT_ID;
  const clientSecret = process.env.LINKEDIN_CLIENT_SECRET;
  if (!clientId || !clientSecret) {
    return res.status(400).json({
      ok: false,
      message: 'Set LINKEDIN_CLIENT_ID and LINKEDIN_CLIENT_SECRET in .env.local first',
    });
  }
  const base = (process.env.CONSOLE_BASE_URL || 'http://localhost:3000').replace(/\/$/, '');
  const redirectUri =
    process.env.LINKEDIN_REDIRECT_URI || `${base}/api/console/linkedin/callback`;
  const scopes = process.env.LINKEDIN_SCOPES || 'w_member_social openid profile email';
  const state = crypto.randomBytes(18).toString('hex');

  res.setHeader(
    'Set-Cookie',
    `console_oauth_state=${state}; Path=/api/console; HttpOnly; SameSite=Lax; Max-Age=600`
  );
  const authorizeUrl = new URL('https://www.linkedin.com/oauth/v2/authorization');
  authorizeUrl.searchParams.set('response_type', 'code');
  authorizeUrl.searchParams.set('client_id', clientId);
  authorizeUrl.searchParams.set('redirect_uri', redirectUri);
  authorizeUrl.searchParams.set('state', state);
  authorizeUrl.searchParams.set('scope', scopes);
  res.writeHead(302, { Location: authorizeUrl.toString() });
  res.end();
}
