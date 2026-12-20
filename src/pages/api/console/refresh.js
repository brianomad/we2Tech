import {
  isConsoleAllowed,
  getConnection,
  getConsoleStatus,
  updateConnection,
} from '../../../lib/console/store';
import { refreshToken } from '../../../lib/console/social';

export default async function handler(req, res) {
  if (!isConsoleAllowed(req)) {
    return res.status(404).json({ ok: false, message: 'Not found' });
  }
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ ok: false, message: 'Method not allowed' });
  }
  const platform = String((req.body && req.body.platform) || '').toLowerCase();
  if (!['instagram', 'threads', 'linkedin'].includes(platform)) {
    return res.status(400).json({ ok: false, message: 'Unsupported platform' });
  }
  try {
    const conn = getConnection(platform);
    if (!conn || !conn.accessToken) {
      return res.status(400).json({ ok: false, message: `${platform} is not connected` });
    }
    const refreshed = await refreshToken(platform, conn);
    updateConnection(platform, refreshed);
    return res.status(200).json({ ok: true, status: getConsoleStatus() });
  } catch (err) {
    return res.status(400).json({ ok: false, message: err.message || 'Refresh failed' });
  }
}
