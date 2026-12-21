import fs from 'fs';
import path from 'path';
import { isConsoleAllowed } from '../../../lib/console/store';
import { MEDIA_DIR } from '../../../lib/console/content-store';

const TYPES = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
};

export default function handler(req, res) {
  if (!isConsoleAllowed(req)) {
    return res.status(404).json({ ok: false, message: 'Not found' });
  }
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ ok: false, message: 'Method not allowed' });
  }
  const raw = Array.isArray(req.query.file) ? req.query.file[0] : req.query.file;
  const file = String(raw || '');
  if (!/^[a-zA-Z0-9_-]+\.(jpg|jpeg|png|webp)$/i.test(file)) {
    return res.status(400).json({ ok: false, message: 'Invalid media file name' });
  }
  const filePath = path.join(MEDIA_DIR, path.basename(file));
  if (!filePath.startsWith(MEDIA_DIR) || !fs.existsSync(filePath)) {
    return res.status(404).json({ ok: false, message: 'Media not found' });
  }
  const ext = path.extname(file).toLowerCase();
  const data = fs.readFileSync(filePath);
  res.setHeader('Content-Type', TYPES[ext] || 'application/octet-stream');
  res.setHeader('Cache-Control', 'no-store, max-age=0');
  res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  return res.status(200).send(data);
}
