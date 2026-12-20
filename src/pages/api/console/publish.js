import {
  isConsoleAllowed,
  getConnection,
  getHistory,
  addHistory,
  PLATFORMS,
} from '../../../lib/console/store';
import {
  publishInstagram,
  publishThreads,
  publishLinkedIn,
} from '../../../lib/console/social';

const PLATFORM_LABELS = {
  instagram: 'Instagram',
  threads: 'Threads',
  linkedin: 'LinkedIn',
};

export default async function handler(req, res) {
  if (!isConsoleAllowed(req)) {
    return res.status(404).json({ ok: false, message: 'Not found' });
  }
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ ok: false, message: 'Method not allowed' });
  }

  const body = req.body || {};
  const requested = Array.isArray(body.platforms) ? body.platforms : [];
  const platforms = requested
    .map((value) => String(value).toLowerCase())
    .filter((value) => PLATFORMS.includes(value));

  if (!platforms.length) {
    return res.status(400).json({ ok: false, message: 'Select at least one platform' });
  }

  const caption = String(body.caption || '').trim();
  const shortText = String(body.shortText || '').trim() || caption;
  const imageUrl = String(body.imageUrl || '').trim();
  if (!caption && !shortText) {
    return res.status(400).json({ ok: false, message: 'Caption or text is required' });
  }

  const results = [];
  for (const platform of platforms) {
    const label = PLATFORM_LABELS[platform];
    const conn = getConnection(platform);
    if (!conn || !conn.accountId || !conn.accessToken) {
      results.push({ platform, label, ok: false, error: `${label} is not connected` });
      continue;
    }
    try {
      let result;
      if (platform === 'instagram') {
        if (!imageUrl) throw new Error('Instagram requires a public image URL');
        result = await publishInstagram({
          accountId: conn.accountId,
          token: conn.accessToken,
          imageUrl,
          caption,
        });
      } else if (platform === 'threads') {
        result = await publishThreads({
          accountId: conn.accountId,
          token: conn.accessToken,
          imageUrl,
          text: shortText,
        });
      } else if (platform === 'linkedin') {
        result = await publishLinkedIn({
          accountId: conn.accountId,
          token: conn.accessToken,
          imageUrl,
          text: shortText,
        });
      }
      results.push({ platform, label, ok: true, ...result });
    } catch (err) {
      results.push({
        platform,
        label,
        ok: false,
        error: (err && err.message) || 'Publish failed',
      });
    }
  }

  const entry = addHistory({
    caption: shortText || caption,
    imageUrl,
    platforms,
    results,
  });

  return res.status(200).json({
    ok: results.every((item) => item.ok),
    results,
    entry,
    history: getHistory(),
  });
}
