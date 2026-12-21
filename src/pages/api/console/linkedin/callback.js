import {
  isConsoleAllowed,
  saveConnection,
} from '../../../../lib/console/store';

function parseCookies(header) {
  const out = {};
  String(header || '')
    .split(';')
    .forEach((part) => {
      const index = part.indexOf('=');
      if (index === -1) return;
      const key = part.slice(0, index).trim();
      const value = part.slice(index + 1).trim();
      if (key) out[key] = decodeURIComponent(value);
    });
  return out;
}

function redirectConsole(res, params) {
  const base = (process.env.CONSOLE_BASE_URL || 'http://localhost:3000').replace(/\/$/, '');
  const query = new URLSearchParams(params).toString();
  res.writeHead(302, {
    Location: `${base}/console${query ? `?${query}` : ''}`,
    'Set-Cookie': 'console_oauth_state=; Path=/api/console; HttpOnly; SameSite=Lax; Max-Age=0',
  });
  res.end();
}

export default async function handler(req, res) {
  if (!isConsoleAllowed(req)) {
    return res.status(404).json({ ok: false, message: 'Not found' });
  }
  const { code, state, error, error_description: errorDescription } = req.query || {};
  if (error) {
    return redirectConsole(res, {
      linkedin: 'error',
      message: String(errorDescription || error),
    });
  }
  if (!code || !state) {
    return redirectConsole(res, {
      linkedin: 'error',
      message: 'Missing LinkedIn authorization code',
    });
  }
  const cookies = parseCookies(req.headers.cookie);
  if (!cookies.console_oauth_state || cookies.console_oauth_state !== state) {
    return redirectConsole(res, {
      linkedin: 'error',
      message: 'OAuth state mismatch — please try connecting again',
    });
  }

  try {
    const clientId = process.env.LINKEDIN_CLIENT_ID;
    const clientSecret = process.env.LINKEDIN_CLIENT_SECRET;
    if (!clientId || !clientSecret) {
      throw new Error('LINKEDIN_CLIENT_ID / LINKEDIN_CLIENT_SECRET missing in .env.local');
    }
    const base = (process.env.CONSOLE_BASE_URL || 'http://localhost:3000').replace(/\/$/, '');
    const redirectUri =
      process.env.LINKEDIN_REDIRECT_URI || `${base}/api/console/linkedin/callback`;

    const tokenRes = await fetch('https://www.linkedin.com/oauth/v2/accessToken', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        grant_type: 'authorization_code',
        code: String(code),
        redirect_uri: redirectUri,
        client_id: clientId,
        client_secret: clientSecret,
      }),
    });
    const tokenData = await tokenRes.json().catch(() => ({}));
    if (!tokenRes.ok || !tokenData.access_token) {
      throw new Error(
        tokenData.error_description || tokenData.error || `LinkedIn token exchange failed (${tokenRes.status})`
      );
    }

    let authorUrn = '';
    let label = '';
    try {
      const infoRes = await fetch('https://api.linkedin.com/v2/userinfo', {
        headers: { Authorization: `Bearer ${tokenData.access_token}` },
      });
      const info = await infoRes.json().catch(() => ({}));
      if (infoRes.ok && info.sub) {
        authorUrn = `urn:li:person:${info.sub}`;
        label = info.name || info.email || authorUrn;
      }
    } catch (err) {
      // fall back below
    }
    if (!authorUrn) {
      const meRes = await fetch('https://api.linkedin.com/v2/me', {
        headers: { Authorization: `Bearer ${tokenData.access_token}` },
      });
      const me = await meRes.json().catch(() => ({}));
      if (meRes.ok && me.id) {
        authorUrn = `urn:li:person:${me.id}`;
        label = [me.localizedFirstName, me.localizedLastName].filter(Boolean).join(' ') || authorUrn;
      }
    }
    if (!authorUrn) {
      throw new Error(
        'Could not read LinkedIn profile. Add the "Sign In with LinkedIn using OpenID Connect" product and scope openid profile email.'
      );
    }

    const expiresIn = Number(tokenData.expires_in) || 60 * 86400;
    saveConnection('linkedin', {
      accountId: authorUrn,
      accessToken: tokenData.access_token,
      refreshToken: tokenData.refresh_token || undefined,
      expiresAt: new Date(Date.now() + expiresIn * 1000).toISOString(),
    });
    return redirectConsole(res, {
      linkedin: 'connected',
      account: label || authorUrn,
    });
  } catch (err) {
    return redirectConsole(res, {
      linkedin: 'error',
      message: err.message || 'LinkedIn connection failed',
    });
  }
}
