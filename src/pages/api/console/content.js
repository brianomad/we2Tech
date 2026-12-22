import { isConsoleAllowed } from '../../../lib/console/store';
import {
  composeDraftImage,
  createDraft,
  deleteDraft,
  fetchSourcesIntoStore,
  getContentState,
  publishDraft,
  rewriteDraft,
  swapDraftImage,
  updateDraft,
  verifyPublishedDrafts,
} from '../../../lib/console/content';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store, max-age=0');
  if (!isConsoleAllowed(req)) {
    return res.status(404).json({ ok: false, message: 'Not found' });
  }

  if (req.method === 'GET') {
    return res.status(200).json({ ok: true, state: getContentState() });
  }

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'GET, POST');
    return res.status(405).json({ ok: false, message: 'Method not allowed' });
  }

  const body = req.body || {};
  const action = String(body.action || '').trim();
  try {
    let result;
    if (action === 'fetch-sources') {
      result = await fetchSourcesIntoStore({ sourceIds: body.sourceIds });
    } else if (action === 'create-draft') {
      result = await createDraft({ itemId: body.itemId, manual: body.manual, theme: body.theme });
    } else if (action === 'update-draft') {
      result = updateDraft(body.id, body.patch || {});
    } else if (action === 'delete-draft') {
      result = deleteDraft(body.id);
    } else if (action === 'rewrite') {
      result = await rewriteDraft(body.id);
    } else if (action === 'compose-image') {
      result = await composeDraftImage(body.id, {
        upload: false,
        platforms: body.platforms,
      });
    } else if (action === 'swap-image') {
      result = await swapDraftImage(body.id, {
        platform: body.platform,
        imageUrl: body.imageUrl,
      });
    } else if (action === 'publish') {
      result = await publishDraft(body.id, {
        platforms: body.platforms,
        force: Boolean(body.force),
        triggeredBy: 'manual',
      });
    } else if (action === 'verify-published') {
      result = await verifyPublishedDrafts({ draftId: body.id });
    } else {
      return res.status(400).json({ ok: false, message: 'Unknown content action' });
    }
    return res.status(200).json({ ok: true, ...result });
  } catch (err) {
    return res.status(400).json({
      ok: false,
      message: (err && err.message) || 'Content action failed',
    });
  }
}
