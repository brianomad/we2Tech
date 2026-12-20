import {
  isConsoleAllowed,
  getConnection,
  getConsoleStatus,
  saveConnection,
  clearConnection,
  publicConnection,
} from '../../../lib/console/store';
import { testConnection } from '../../../lib/console/social';

export default async function handler(req, res) {
  if (!isConsoleAllowed(req)) {
    return res.status(404).json({ ok: false, message: 'Not found' });
  }
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ ok: false, message: 'Method not allowed' });
  }
  const body = req.body || {};
  const platform = String(body.platform || '').toLowerCase();
  const action = String(body.action || 'save').toLowerCase();

  try {
    if (!['instagram', 'threads', 'linkedin'].includes(platform)) {
      return res.status(400).json({ ok: false, message: 'Unsupported platform' });
    }
    if (action === 'clear') {
      clearConnection(platform);
      return res.status(200).json({ ok: true, status: getConsoleStatus() });
    }
    if (action === 'test') {
      const result = await testConnection(platform, getConnection(platform));
      return res.status(200).json({ ok: true, test: result, status: getConsoleStatus() });
    }
    if (action === 'save') {
      if (body.expiresAt && Number.isNaN(Date.parse(body.expiresAt))) {
        return res.status(400).json({ ok: false, message: 'Invalid expiry date' });
      }
      saveConnection(platform, {
        accountId: body.accountId,
        accessToken: body.accessToken,
        refreshToken: body.refreshToken,
        expiresAt: body.expiresAt || null,
      });
      return res.status(200).json({
        ok: true,
        connection: publicConnection(platform),
        status: getConsoleStatus(),
      });
    }
    return res.status(400).json({ ok: false, message: 'Unknown action' });
  } catch (err) {
    return res.status(400).json({ ok: false, message: err.message || 'Request failed' });
  }
}
