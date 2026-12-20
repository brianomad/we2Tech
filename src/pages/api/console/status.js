import { isConsoleAllowed, getConsoleStatus } from '../../../lib/console/store';

export default function handler(req, res) {
  if (!isConsoleAllowed(req)) {
    return res.status(404).json({ ok: false, message: 'Not found' });
  }
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ ok: false, message: 'Method not allowed' });
  }
  return res.status(200).json({ ok: true, ...getConsoleStatus() });
}
