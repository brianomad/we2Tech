import { isConsoleAllowed } from '../../../lib/console/store';
import { runDueDrafts } from '../../../lib/console/content';

export default async function handler(req, res) {
  if (!isConsoleAllowed(req)) {
    return res.status(404).json({ ok: false, message: 'Not found' });
  }
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ ok: false, message: 'Method not allowed' });
  }
  try {
    const result = await runDueDrafts({});
    return res.status(200).json(result);
  } catch (err) {
    return res.status(500).json({
      ok: false,
      message: (err && err.message) || 'Worker run failed',
    });
  }
}
