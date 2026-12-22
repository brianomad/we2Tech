import { isConsoleAllowed } from '../../../lib/console/store';
import { runAutoPipeline } from '../../../lib/console/auto';

export default async function handler(req, res) {
  if (!isConsoleAllowed(req)) {
    return res.status(404).json({ ok: false, message: 'Not found' });
  }
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ ok: false, message: 'Method not allowed' });
  }
  const body = req.body || {};
  try {
    const result = await runAutoPipeline({
      dryRun: Boolean(body.dryRun),
      force: Boolean(body.force),
      now: body.now || undefined,
      theme: body.theme || undefined,
    });
    return res.status(200).json(result);
  } catch (err) {
    return res.status(500).json({
      ok: false,
      message: (err && err.message) || 'Auto pipeline failed',
    });
  }
}
