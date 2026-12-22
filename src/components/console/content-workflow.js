/** @jsx jsx */
import { useEffect, useRef, useState } from 'react';
import { jsx, Box, Flex, Grid, Heading, Text } from 'theme-ui';
import {
  FaRss,
  FaPlus,
  FaMagic,
  FaClock,
  FaExclamationTriangle,
  FaImage,
  FaNewspaper,
  FaSyncAlt,
  FaCheckCircle,
  FaPaperPlane,
  FaEye,
  FaRegHeart,
  FaRegComment,
  FaRegPaperPlane,
  FaBookmark,
  FaRegThumbsUp,
  FaRetweet,
  FaEllipsisH,
  FaGlobeAmericas,
} from 'react-icons/fa';

const PLATFORM_ORDER = ['instagram', 'threads', 'linkedin'];
const STATUS_META = {
  draft: { label: 'Draft' },
  approved: { label: 'Approved' },
  scheduled: { label: 'Scheduled' },
  published: { label: 'Published' },
  partial: { label: 'Partial' },
  failed: { label: 'Failed' },
};
function formatDateTime(value) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString();
}

function formatShortDate(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString();
}

function draftsMatchFilter(draft, filter) {
  if (filter === 'all') return true;
  if (filter === 'draft') return draft.status === 'draft';
  if (filter === 'scheduled') {
    return draft.status === 'approved' || draft.status === 'scheduled';
  }
  if (filter === 'published') return draft.status === 'published';
  if (filter === 'issues') return draft.status === 'partial' || draft.status === 'failed';
  return true;
}

function mediaPreviewUrl(image) {
  if (!image) return '';
  if (image.file) {
    return `/api/console/media?file=${encodeURIComponent(image.file)}&v=${encodeURIComponent(
      image.composedAt || ''
    )}`;
  }
  return image.url || '';
}

function draftPreviewImageUrl(draft, platform) {
  if (!draft) return '';
  if (platform && draft.platformImages && draft.platformImages[platform]) {
    const image = draft.platformImages[platform];
    const url = mediaPreviewUrl(image);
    if (url) return url;
  }
  if (draft.localImageFile) {
    return `/api/console/media?file=${encodeURIComponent(draft.localImageFile)}&v=${encodeURIComponent(
      draft.composedAt || ''
    )}`;
  }
  return (
    draft.composedImageUrl ||
    draft.articleImageUrl ||
    draft.imageUrl ||
    (draft.source && draft.source.imageUrl) ||
    ''
  );
}

function CaptionText({ text, prefix, sx }) {
  const value = String(text || '').trim();
  if (!value) return <Text sx={sx}>(empty caption)</Text>;
  const renderInline = (chunk) => {
    const parts = chunk.split(/(https?:\/\/[^\s]+|#[\w\u4e00-\u9fff-]+)/g);
    return parts.map((part, index) => {
      if (/^https?:\/\//.test(part)) {
        return (
          <Box as="span" key={index} sx={styles.captionLink}>
            {part}
          </Box>
        );
      }
      if (/^#/.test(part)) {
        return (
          <Box as="span" key={index} sx={styles.captionTag}>
            {part}
          </Box>
        );
      }
      return <span key={index}>{part}</span>;
    });
  };
  const paragraphs = value.split(/\n{2,}/);
  return (
    <Box sx={sx}>
      {paragraphs.map((paragraph, pIndex) => {
        const lines = paragraph.split(/\n/);
        return (
          <Box key={pIndex} sx={{ marginTop: pIndex ? '0.75em' : 0 }}>
            {lines.map((line, lIndex) => (
              <Box as="span" key={lIndex}>
                {lIndex > 0 ? <br /> : null}
                {pIndex === 0 && lIndex === 0 && prefix ? (
                  <Box as="span" sx={styles.captionStrong}>
                    {prefix}{' '}
                  </Box>
                ) : null}
                {renderInline(line)}
              </Box>
            ))}
          </Box>
        );
      })}
    </Box>
  );
}

function DraftPreview({
  draft,
  captions,
  platforms,
  imageUrls,
  label,
  imageControls = false,
  onSwapImage,
  onRegenerateImage,
  onToggleMockup,
  busy = '',
}) {
  const [customImageOpen, setCustomImageOpen] = useState({});
  const [customImageUrls, setCustomImageUrls] = useState({});
  const caps = captions || (draft && draft.captions) || {};
  const plats = platforms || (draft && draft.platforms) || {};
  // Preview every platform that will be posted or already has a caption, even
  // when the platform is toggled off (e.g. LinkedIn while not connected).
  const shown = PLATFORM_ORDER.filter(
    (platform) => plats[platform] !== false || String(caps[platform] || '').trim()
  );
  const imageFor = (platform) => {
    if (imageUrls && imageUrls[platform] !== undefined) return imageUrls[platform];
    return draftPreviewImageUrl(draft, platform);
  };
  const previewBadge =
    label ||
    (draft && draft.status === 'scheduled' && draft.scheduledAt
      ? `Scheduled · ${formatDateTime(draft.scheduledAt)}`
      : 'Post preview');
  const platformNames = { instagram: 'Instagram', threads: 'Threads', linkedin: 'LinkedIn' };
  const candidateUrls = Array.from(
    new Set(
      ((draft && draft.imageCandidates) || [])
        .map((candidate) => (candidate && candidate.url) || (typeof candidate === 'string' ? candidate : ''))
        .filter(Boolean)
    )
  );
  const canEditImages = Boolean(
    imageControls &&
      draft &&
      draft.status !== 'published' &&
      (onSwapImage || onRegenerateImage)
  );
  const canToggleMockup = Boolean(
    imageControls && draft && draft.status !== 'published' && onToggleMockup
  );
  const mockupOn = Boolean(draft && draft.imageCopy && draft.imageCopy.mockup === 'phone');
  const mockupWorking = busy === `image-${draft && draft.id}:mockup`;
  const renderImageControls = (platform) => {
    if (!canEditImages) return null;
    const key = `image-${draft.id}:${platform}`;
    const working = busy === key;
    const currentSource =
      (draft.platformSourceImages && draft.platformSourceImages[platform]) || '';
    const isCustomOpen = Boolean(customImageOpen[platform]);
    const selectValue = isCustomOpen
      ? '__custom__'
      : !currentSource
      ? '__default__'
      : currentSource;
    const showCurrentOption =
      currentSource &&
      !candidateUrls.includes(currentSource) &&
      currentSource !== draft.articleImageUrl;
    return (
      <Box sx={styles.imageControlBox}>
        <Text sx={styles.imageControlLabel}>
          {platformNames[platform]} image — preview check
        </Text>
        <Flex sx={styles.imageControlRow}>
          <Box
            as="select"
            value={selectValue}
            disabled={working}
            onChange={(event) => {
              const value = event.target.value;
              if (value === '__custom__') {
                setCustomImageOpen((prev) => ({ ...prev, [platform]: true }));
                setCustomImageUrls((prev) => ({ ...prev, [platform]: currentSource || '' }));
                return;
              }
              setCustomImageOpen((prev) => ({ ...prev, [platform]: false }));
              if (onSwapImage) {
                onSwapImage(draft, platform, value === '__default__' ? '' : value);
              }
            }}
            sx={styles.imageControlSelect}>
            <option value="__default__">Article image (default)</option>
            {candidateUrls.map((url, index) => (
              <option key={url} value={url}>
                Candidate {index + 1}
                {url === draft.articleImageUrl ? ' · article' : ''}
              </option>
            ))}
            {showCurrentOption ? <option value={currentSource}>Current image URL</option> : null}
            <option value="__custom__">Custom URL…</option>
          </Box>
          {onRegenerateImage ? (
            <button
              type="button"
              sx={styles.ghostSmall}
              disabled={working}
              onClick={() => onRegenerateImage(draft, platform)}>
              <FaSyncAlt /> {working ? 'Working…' : 'Regenerate'}
            </button>
          ) : null}
        </Flex>
        {isCustomOpen ? (
          <Flex sx={styles.imageControlRow}>
            <Box
              as="input"
              value={customImageUrls[platform] || ''}
              disabled={working}
              onChange={(event) =>
                setCustomImageUrls((prev) => ({ ...prev, [platform]: event.target.value }))
              }
              placeholder="https://example.com/image.jpg"
              sx={styles.imageControlInput}
            />
            <button
              type="button"
              sx={styles.ghostSmall}
              disabled={working || !String(customImageUrls[platform] || '').trim()}
              onClick={() => {
                const url = String(customImageUrls[platform] || '').trim();
                if (!url || !onSwapImage) return;
                setCustomImageOpen((prev) => ({ ...prev, [platform]: false }));
                onSwapImage(draft, platform, url);
              }}>
              Apply
            </button>
          </Flex>
        ) : null}
      </Box>
    );
  };
  return (
    <Box sx={styles.socialPreviewWrap}>
      <Flex sx={styles.postPreviewHeader}>
        <Box>
          <Text sx={styles.socialPreviewTitle}>Platform post previews</Text>
          <Text sx={styles.socialPreviewSubtitle}>
            One card per platform, styled like the real Instagram / Threads / LinkedIn post.
          </Text>
        </Box>
        <Text sx={styles.postPreviewBadge}>{previewBadge}</Text>
      </Flex>
      {canToggleMockup ? (
        <Flex sx={styles.mockupBar}>
          <Box as="label" sx={styles.mockupToggle}>
            <Box
              as="input"
              type="checkbox"
              checked={mockupOn}
              disabled={mockupWorking}
              onChange={(event) => onToggleMockup(draft, event.target.checked)}
              sx={styles.mockupCheck}
            />
            <Text as="span" sx={styles.mockupLabel}>
              Phone mockup + 3 badges
            </Text>
          </Box>
          <Text sx={styles.mockupHint}>
            CSS Feed / Events / Offers screens replace the article photo; no text is placed over a
            screenshot or photo.
          </Text>
        </Flex>
      ) : null}
      {!shown.length ? <Text sx={styles.empty}>No platform is enabled yet.</Text> : null}
      <Box sx={styles.socialPreviewGrid}>
      {shown.map((platform) => {
        const image = imageFor(platform);
        const caption = String(caps[platform] || '').trim();
        const charCount = caption.length;
        const platformNote = plats[platform] === false ? ' · platform off' : '';
        if (platform === 'instagram') {
          return (
            <Box key={platform} sx={styles.socialPreviewBlock}>
              <Flex sx={styles.postPreviewPlatformHead}>
                <Flex sx={styles.postPreviewPlatformTitle}>
                  <Text sx={styles.postPreviewPlatformName}>Instagram</Text>
                  <Text sx={styles.postPreviewPlatformSpec}>
                    1080×1350 · feed post layout{platformNote}
                  </Text>
                </Flex>
                <Text sx={styles.postPreviewPlatformCount}>{charCount} chars</Text>
              </Flex>
              <Box sx={styles.igCard}>
                <Flex sx={styles.igHeader}>
                  <Box as="img" src="/favicon.png" alt="we2tech" sx={styles.igAvatar} />
                  <Box sx={{ minWidth: 0 }}>
                    <Text sx={styles.igUsername}>we2tech</Text>
                    <Text sx={styles.igSub}>Hong Kong</Text>
                  </Box>
                  <Box sx={styles.igMore}>
                    <FaEllipsisH />
                  </Box>
                </Flex>
                {image ? (
                  <Box sx={styles.igMedia}>
                    <img src={image} alt="Instagram post image preview" sx={styles.igMediaImg} />
                  </Box>
                ) : (
                  <Flex sx={styles.socialMediaEmpty}>
                    <FaImage />
                  </Flex>
                )}
                <Flex sx={styles.igActions}>
                  <Flex sx={styles.socialActionsLeft}>
                    <FaRegHeart />
                    <FaRegComment />
                    <FaRegPaperPlane />
                  </Flex>
                  <FaBookmark />
                </Flex>
                <Box sx={styles.igCaptionWrap}>
                  <Text sx={styles.igLikes}>Be the first to like this</Text>
                  <CaptionText
                    text={caption}
                    prefix="we2tech"
                    sx={styles.igCaption}
                  />
                  <Text sx={styles.socialTimestamp}>
                    {draft && draft.status === 'scheduled' && draft.scheduledAt
                      ? `Scheduled · ${formatDateTime(draft.scheduledAt)}`
                      : 'we2tech.pro'}
                  </Text>
                </Box>
              </Box>
              {renderImageControls('instagram')}
            </Box>
          );
        }
        if (platform === 'threads') {
          return (
            <Box key={platform} sx={styles.socialPreviewBlock}>
              <Flex sx={styles.postPreviewPlatformHead}>
                <Flex sx={styles.postPreviewPlatformTitle}>
                  <Text sx={styles.postPreviewPlatformName}>Threads</Text>
                  <Text sx={styles.postPreviewPlatformSpec}>
                    1080×1080 · mobile post layout{platformNote}
                  </Text>
                </Flex>
                <Text sx={styles.postPreviewPlatformCount}>{charCount} chars</Text>
              </Flex>
              <Box sx={styles.threadsCard}>
                <Flex sx={styles.threadsRow}>
                  <Box as="img" src="/favicon.png" alt="we2tech" sx={styles.threadsAvatar} />
                  <Box sx={styles.threadsBody}>
                    <Flex sx={styles.threadsMeta}>
                      <Text sx={styles.threadsUsername}>we2tech</Text>
                      <Text sx={styles.threadsTime}>now</Text>
                      <Box sx={styles.socialMore}>
                        <FaEllipsisH />
                      </Box>
                    </Flex>
                    <CaptionText text={caption} sx={styles.threadsCaption} />
                    {image ? (
                      <Box sx={styles.threadsMedia}>
                        <img src={image} alt="Threads post image preview" sx={styles.threadsMediaImg} />
                      </Box>
                    ) : null}
                    <Flex sx={styles.threadsActions}>
                      <FaRegHeart />
                      <FaRegComment />
                      <FaRetweet />
                      <FaRegPaperPlane />
                    </Flex>
                  </Box>
                </Flex>
              </Box>
              {renderImageControls('threads')}
            </Box>
          );
        }
        return (
          <Box key={platform} sx={styles.socialPreviewBlock}>
            <Flex sx={styles.postPreviewPlatformHead}>
              <Flex sx={styles.postPreviewPlatformTitle}>
                <Text sx={styles.postPreviewPlatformName}>LinkedIn</Text>
                <Text sx={styles.postPreviewPlatformSpec}>
                  1200×627 · feed post layout{platformNote}
                </Text>
              </Flex>
              <Text sx={styles.postPreviewPlatformCount}>{charCount} chars</Text>
            </Flex>
            <Box sx={styles.liCard}>
              <Flex sx={styles.liHeader}>
                <Box as="img" src="/favicon.png" alt="we2tech" sx={styles.liAvatar} />
                <Box sx={{ minWidth: 0 }}>
                  <Text sx={styles.liName}>we2Tech</Text>
                  <Text sx={styles.liSub}>Hong Kong · Software development</Text>
                  <Flex sx={styles.liMetaRow}>
                    <Text sx={styles.liSub}>now</Text>
                    <FaGlobeAmericas size={11} />
                  </Flex>
                </Box>
                <Box sx={styles.igMore}>
                  <FaEllipsisH />
                </Box>
              </Flex>
              <Box sx={styles.liBody}>
                <CaptionText text={caption} sx={styles.liCaption} />
              </Box>
              {image ? (
                <Box sx={styles.liMedia}>
                  <img src={image} alt="LinkedIn post image preview" sx={styles.liMediaImg} />
                </Box>
              ) : (
                <Flex sx={styles.socialMediaEmpty}>
                  <FaImage />
                </Flex>
              )}
              <Text sx={styles.liBeFirst}>Be the first to react</Text>
              <Flex sx={styles.liActions}>
                <Flex sx={styles.liAction}>
                  <FaRegThumbsUp /> Like
                </Flex>
                <Flex sx={styles.liAction}>
                  <FaRegComment /> Comment
                </Flex>
                <Flex sx={styles.liAction}>
                  <FaRetweet /> Repost
                </Flex>
              </Flex>
            </Box>
            {renderImageControls('linkedin')}
          </Box>
        );
      })}
      </Box>
      {canEditImages ? (
        <Text sx={styles.imageControlHint}>
          Image changes re-render local previews only — uploads happen at publish time. Image
          swaps keep the current approval/schedule so a prepared post can still publish.
        </Text>
      ) : null}
    </Box>
  );
}

export default function ContentWorkflow({
  activeTab,
  setTab,
  status,
  onStatusRefresh,
  onCounts,
  refreshKey,
}) {
  const [content, setContent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [busy, setBusy] = useState('');
  const [notice, setNotice] = useState(null);
  const [selectedDraftId, setSelectedDraftId] = useState('');
  const [sourceSelection, setSourceSelection] = useState({});
  const [sourceReady, setSourceReady] = useState(false);
  const [fetchResults, setFetchResults] = useState(null);
  const [itemSearch, setItemSearch] = useState('');
  const [itemSourceFilter, setItemSourceFilter] = useState('all');
  const [visibleItems, setVisibleItems] = useState(24);
  const [manualOpen, setManualOpen] = useState(false);
  const [manual, setManual] = useState({
    title: '',
    url: '',
    summary: '',
    publisher: '',
    imageUrl: '',
  });
  const [draftFilter, setDraftFilter] = useState('all');
  const [queueBusy, setQueueBusy] = useState('');
  const [queuePreviewId, setQueuePreviewId] = useState('');
  const onCountsRef = useRef(onCounts);
  onCountsRef.current = onCounts;

  const acceptState = (next) => {
    if (next) setContent(next);
  };

  const loadContent = async (silent) => {
    if (!silent) setLoading(true);
    setLoadError('');
    try {
      const res = await fetch('/api/console/content', { cache: 'no-store' });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.message || 'Could not load content workflow');
      setContent(data.state);
      return data.state;
    } catch (err) {
      setLoadError((err && err.message) || 'Could not load content workflow');
      return null;
    } finally {
      if (!silent) setLoading(false);
    }
  };

  useEffect(() => {
    loadContent(false);
  }, []);

  useEffect(() => {
    if (refreshKey === undefined) return;
    loadContent(true);
  }, [refreshKey]);

  useEffect(() => {
    if (!content || sourceReady) return;
    const next = {};
    (content.sources || []).forEach((source) => {
      next[source.id] = source.enabled !== false;
    });
    setSourceSelection(next);
    setSourceReady(true);
  }, [content, sourceReady]);

  useEffect(() => {
    if (!content || !onCountsRef.current) return;
    const drafts = content.drafts || [];
    onCountsRef.current({
      sources: (content.items || []).length,
      drafts: drafts.length,
      queue: drafts.filter(
        (draft) =>
          draft.status === 'scheduled' ||
          draft.status === 'approved' ||
          draft.status === 'partial' ||
          draft.status === 'failed'
      ).length,
    });
  }, [content]);

  useEffect(() => {
    if (!content) return;
    const drafts = content.drafts || [];
    if (selectedDraftId) {
      const exists = drafts.some((draft) => draft.id === selectedDraftId);
      if (exists) return;
    }
    if (drafts.length) {
      setSelectedDraftId(drafts[0].id);
    } else {
      setSelectedDraftId('');
    }
  }, [content, selectedDraftId]);

  const callContent = async (action, payload, busyKey) => {
    setBusy(busyKey || action);
    setNotice(null);
    try {
      const res = await fetch('/api/console/content', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, ...(payload || {}) }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.message || 'Request failed');
      if (data.state) acceptState(data.state);
      return data;
    } catch (err) {
      setNotice({ type: 'err', text: (err && err.message) || 'Request failed' });
      return null;
    } finally {
      setBusy('');
    }
  };

  if (loading) {
    return (
      <Box sx={styles.card}>
        <Text sx={styles.loading}>Loading content workflow…</Text>
      </Box>
    );
  }

  if (loadError && !content) {
    return (
      <Box sx={styles.card}>
        <Text sx={styles.errorText}>{loadError}</Text>
        <button type="button" sx={styles.ghostBtn} onClick={() => loadContent(false)}>
          <FaSyncAlt /> Retry
        </button>
      </Box>
    );
  }

  if (!content) return null;

  const sources = content.sources || [];
  const items = content.items || [];
  const drafts = content.drafts || [];
  const integrations = content.integrations || {};
  const meta = content.meta || {};
  const selectedDraft = drafts.find((draft) => draft.id === selectedDraftId) || null;

  const selectDraft = (draft) => {
    if (!draft) return;
    setSelectedDraftId(draft.id);
    setNotice(null);
  };

  const toggleSource = (id) => {
    setSourceSelection((current) => ({ ...current, [id]: !current[id] }));
  };

  const selectAllSources = (value) => {
    const next = {};
    sources.forEach((source) => {
      next[source.id] = value;
    });
    setSourceSelection(next);
  };

  const fetchSelected = async () => {
    const ids = sources.filter((source) => sourceSelection[source.id]).map((source) => source.id);
    if (!ids.length) {
      setNotice({ type: 'err', text: 'Select at least one source to fetch.' });
      return;
    }
    setFetchResults(null);
    const data = await callContent('fetch-sources', { sourceIds: ids }, 'fetch-sources');
    if (!data) return;
    const results = data.results || [];
    setFetchResults(results);
    const failed = results.filter((result) => !result.ok);
    const total = results.reduce((sum, result) => sum + (result.count || 0), 0);
    if (failed.length) {
      setNotice({
        type: failed.length === results.length ? 'err' : 'info',
        text: `Fetched ${total} item(s), ${data.added || 0} new. Some sources failed: ${failed
          .map((result) => `${result.name} (${result.error || 'error'})`)
          .join('; ')}`,
      });
    } else {
      setNotice({
        type: 'ok',
        text: `Fetched ${total} item(s) from ${results.length} source(s), ${data.added || 0} new. Sources only add headlines, links and short summaries — nothing is published automatically.`,
      });
    }
    setVisibleItems(24);
  };

  const createDraftFromItem = async (item) => {
    const data = await callContent('create-draft', { itemId: item.id }, `create-${item.id}`);
    if (!data || !data.draft) return;
    setSelectedDraftId(data.draft.id);
    setTab('drafts');
    setNotice({
      type: 'ok',
      text: data.existing
        ? 'Opened the existing draft for this source item.'
        : 'Draft created. Platform previews are shown below.',
    });
  };

  const submitManualDraft = async () => {
    if (!manual.title.trim()) {
      setNotice({ type: 'err', text: 'Title is required for a manual draft.' });
      return;
    }
    const data = await callContent('create-draft', { manual }, 'manual-create');
    if (!data || !data.draft) return;
    setManualOpen(false);
    setManual({ title: '', url: '', summary: '', publisher: '', imageUrl: '' });
    setSelectedDraftId(data.draft.id);
    setNotice({ type: 'ok', text: 'Manual draft created.' });
  };

  const publishQueueDraft = async (draft) => {
    setQueueBusy(`publish-${draft.id}`);
    setNotice(null);
    try {
      const platforms = PLATFORM_ORDER.filter(
        (platform) => draft.platforms && draft.platforms[platform]
      );
      const res = await fetch('/api/console/content', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'publish', id: draft.id, platforms }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.message || 'Publish failed');
      if (data.state) acceptState(data.state);
      if (data.draft && data.draft.status === 'published') {
        setNotice({ type: 'ok', text: `Published “${draft.source && draft.source.title}”.` });
      } else {
        setNotice({
          type: 'err',
          text: `“${draft.source && draft.source.title}” finished with issues — check Publish history for details.`,
        });
      }
      if (onStatusRefresh) onStatusRefresh();
    } catch (err) {
      setNotice({ type: 'err', text: (err && err.message) || 'Publish failed' });
    } finally {
      setQueueBusy('');
    }
  };

  const swapDraftImage = async (draft, platform, imageUrl) => {
    const data = await callContent(
      'swap-image',
      { id: draft.id, platform, imageUrl },
      `image-${draft.id}:${platform}`
    );
    if (!data) return;
    setNotice({
      type: 'ok',
      text: data.message || 'Image updated (local preview only).',
    });
  };

  const regenerateDraftImage = async (draft, platform) => {
    const data = await callContent(
      'compose-image',
      { id: draft.id, platforms: [platform] },
      `image-${draft.id}:${platform}`
    );
    if (!data) return;
    setNotice({
      type: 'ok',
      text: `${platform} preview re-rendered locally. Nothing was uploaded.`,
    });
  };

  const setDraftMockup = async (draft, enabled) => {
    if (!draft || draft.status === 'published') return;
    const imageCopy = (draft && draft.imageCopy) || {};
    const existingBadges = Array.isArray(imageCopy.badges) ? imageCopy.badges : [];
    const patch = { imageCopy: { mockup: enabled ? 'phone' : '' } };
    if (enabled && !existingBadges.length) {
      patch.imageCopy.badges = ['活動 Events', '優惠 Offers', '通知 Notifications'];
    }
    const updated = await callContent(
      'update-draft',
      { id: draft.id, patch },
      `image-${draft.id}:mockup`
    );
    if (!updated) return;
    const composed = await callContent(
      'compose-image',
      { id: draft.id, platforms: PLATFORM_ORDER },
      `image-${draft.id}:mockup`
    );
    if (!composed) return;
    setNotice({
      type: 'ok',
      text: enabled
        ? 'Phone mockup + 3 badges re-rendered locally. Nothing was uploaded.'
        : 'Article image preview restored locally. Nothing was uploaded.',
    });
  };

  const verifyPublished = async () => {
    const data = await callContent('verify-published', {}, 'verify-published');
    if (!data) return;
    if (onStatusRefresh) await onStatusRefresh();
    setNotice({
      type: data.notLive ? 'err' : 'ok',
      text: data.summary || 'Published status checked against Instagram/Threads.',
    });
  };

  const filteredItems = items.filter((item) => {
    if (itemSourceFilter !== 'all' && item.sourceId !== itemSourceFilter) return false;
    const query = itemSearch.trim().toLowerCase();
    if (!query) return true;
    return (
      String(item.title || '').toLowerCase().includes(query) ||
      String(item.summary || '').toLowerCase().includes(query) ||
      String(item.sourceName || '').toLowerCase().includes(query)
    );
  });

  const visibleFilteredItems = filteredItems.slice(0, visibleItems);
  const filteredDrafts = drafts.filter((draft) => draftsMatchFilter(draft, draftFilter));
  const queueDrafts = drafts
    .filter(
      (draft) =>
        draft.status === 'scheduled' ||
        draft.status === 'approved' ||
        draft.status === 'partial' ||
        draft.status === 'failed'
    )
    .slice()
    .sort((a, b) => {
      const aTime = a.scheduledAt ? Date.parse(a.scheduledAt) : Number.MAX_SAFE_INTEGER;
      const bTime = b.scheduledAt ? Date.parse(b.scheduledAt) : Number.MAX_SAFE_INTEGER;
      return aTime - bTime;
    });

  const renderNotice = () =>
    notice ? (
      <Box sx={notice.type === 'err' ? styles.noticeErr : styles.noticeOk}>
        <Text as="span" sx={{ mr: 1 }}>
          {notice.type === 'err' ? <FaExclamationTriangle /> : <FaCheckCircle />}
        </Text>
        <Text as="span" sx={styles.noticeText}>
          {notice.text}
        </Text>
      </Box>
    ) : null;

  const renderStatusBar = () => (
    <Flex sx={styles.statusBar}>
      <Text sx={styles.statusPill}>
        DeepSeek: {integrations.aiConfigured ? `ready (${integrations.aiModel})` : 'not configured'}
      </Text>
      <Text sx={styles.statusPill}>
        Image host:{' '}
        {integrations.imageHostConfigured ? integrations.imageHost || 'configured' : 'not configured'}
      </Text>
      <Text sx={styles.statusPill}>
        Worker last check: {meta.lastWorkerCheckAt ? formatDateTime(meta.lastWorkerCheckAt) : '—'}
      </Text>
    </Flex>
  );

  const renderSources = () => (
    <Box>
      <Box sx={styles.card}>
        <Flex sx={styles.sectionHead}>
          <Box>
            <Heading as="h2" sx={styles.h2}>
              <FaRss /> Sources
            </Heading>
            <Text as="p" sx={styles.sub}>
              Fetch headlines, links, short summaries and article images server-side. Nothing is rewritten or
              published automatically. Only pick sources you want we2Tech to react to.
            </Text>
          </Box>
          <Flex sx={styles.headActions}>
            <button type="button" sx={styles.ghostSmall} onClick={() => selectAllSources(true)}>
              Select all
            </button>
            <button type="button" sx={styles.ghostSmall} onClick={() => selectAllSources(false)}>
              Clear
            </button>
          </Flex>
        </Flex>

        <Grid sx={styles.sourceGrid}>
          {sources.map((source) => {
            const selected = Boolean(sourceSelection[source.id]);
            const result =
              fetchResults && fetchResults.find((entry) => entry.sourceId === source.id);
            return (
              <Box
                as="label"
                key={source.id}
                sx={selected ? styles.sourceCardOn : styles.sourceCardOff}>
                <Flex sx={styles.sourceTop}>
                  <input
                    type="checkbox"
                    checked={selected}
                    onChange={() => toggleSource(source.id)}
                  />
                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Text sx={styles.sourceName}>{source.name}</Text>
                    <Text sx={styles.sourceMeta}>
                      {source.category} · {source.limit} item(s)
                    </Text>
                  </Box>
                </Flex>
                {result ? (
                  <Text sx={result.ok ? styles.sourceResultOk : styles.sourceResultErr}>
                    {result.ok
                      ? `${result.count} item(s), ${result.added} new`
                      : result.error || 'Failed'}
                  </Text>
                ) : null}
              </Box>
            );
          })}
        </Grid>

        <Flex sx={styles.actionRow}>
          <button
            type="button"
            sx={styles.primaryBtn}
            onClick={fetchSelected}
            disabled={busy === 'fetch-sources'}>
            <FaSyncAlt /> {busy === 'fetch-sources' ? 'Fetching sources…' : 'Fetch selected sources'}
          </button>
          <Text sx={styles.hint}>
            Last fetch: {meta.lastFetchedAt ? formatDateTime(meta.lastFetchedAt) : 'never'}
          </Text>
        </Flex>
      </Box>

      <Box sx={styles.card}>
        <Flex sx={styles.sectionHead}>
          <Box>
            <Heading as="h2" sx={styles.h2}>
              <FaNewspaper /> Source items ({filteredItems.length}
              {filteredItems.length !== items.length ? ` of ${items.length}` : ''})
            </Heading>
            <Text as="p" sx={styles.sub}>
              Pick a story to turn into a draft. Article images are downloaded later and composed on a we2Tech
              backdrop before publishing.
            </Text>
          </Box>
          <Flex sx={styles.filters}>
            <Box
              as="input"
              value={itemSearch}
              onChange={(e) => setItemSearch(e.target.value)}
              placeholder="Search titles or summaries…"
              sx={styles.inputSmall}
            />
            <Box
              as="select"
              value={itemSourceFilter}
              onChange={(e) => setItemSourceFilter(e.target.value)}
              sx={styles.inputSmall}>
              <option value="all">All sources</option>
              {sources.map((source) => (
                <option key={source.id} value={source.id}>
                  {source.name}
                </option>
              ))}
            </Box>
          </Flex>
        </Flex>

        {!visibleFilteredItems.length ? (
          <Text sx={styles.empty}>
            {items.length
              ? 'No source items match this filter.'
              : 'No source items yet. Choose sources above and click “Fetch selected sources”.'}
          </Text>
        ) : (
          <Box>
            {visibleFilteredItems.map((item) => {
              const existingDraft = drafts.find(
                (draft) =>
                  draft.source &&
                  draft.source.url === item.url &&
                  draft.status !== 'published'
              );
              return (
                <Box key={item.id} sx={styles.itemCard}>
                  <Flex sx={styles.itemInner}>
                    {item.imageUrl ? (
                      <Box sx={styles.itemThumbWrap}>
                        <img src={item.imageUrl} alt="" sx={styles.itemThumb} />
                      </Box>
                    ) : (
                      <Box sx={styles.itemThumbPlaceholder}>
                        <FaNewspaper />
                      </Box>
                    )}
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Flex sx={styles.itemMetaRow}>
                        <Text sx={styles.sourceBadge}>{item.sourceName}</Text>
                        <Text sx={styles.itemDate}>
                          {formatShortDate(item.publishedAt) || formatShortDate(item.fetchedAt)}
                        </Text>
                      </Flex>
                      <Text as="a" href={item.url} target="_blank" rel="noopener noreferrer" sx={styles.itemTitle}>
                        {item.title}
                      </Text>
                      {item.summary ? <Text as="p" sx={styles.itemSummary}>{item.summary}</Text> : null}
                    </Box>
                    <Box sx={styles.itemAction}>
                      <button
                        type="button"
                        sx={existingDraft ? styles.ghostBtn : styles.smallPrimary}
                        onClick={() => createDraftFromItem(item)}
                        disabled={busy === `create-${item.id}`}>
                        {busy === `create-${item.id}` ? (
                          'Opening…'
                        ) : existingDraft ? (
                          <>
                            <FaPlus /> Open draft
                          </>
                        ) : (
                          <>
                            <FaPlus /> Create draft
                          </>
                        )}
                      </button>
                      {existingDraft ? (
                        <Text sx={styles.existingHint}>{STATUS_META[existingDraft.status]?.label || 'Draft'}</Text>
                      ) : null}
                    </Box>
                  </Flex>
                </Box>
              );
            })}
            {filteredItems.length > visibleItems ? (
              <Flex sx={styles.loadMoreRow}>
                <button
                  type="button"
                  sx={styles.ghostBtn}
                  onClick={() => setVisibleItems((count) => count + 24)}>
                  Show more ({filteredItems.length - visibleItems} left)
                </button>
              </Flex>
            ) : null}
          </Box>
        )}
      </Box>
    </Box>
  );

  const draftBadge = (status) => (
    <Box sx={styles[`badge_${status || 'draft'}`] || styles.badge_draft}>
      {STATUS_META[status] ? STATUS_META[status].label : status || 'Draft'}
    </Box>
  );


  const renderDrafts = () => (
    <Box>
      <Box sx={styles.card}>
        <Flex sx={styles.sectionHead}>
          <Box>
            <Heading as="h2" sx={styles.h2}>
              Drafts ({drafts.length})
            </Heading>
            <Text as="p" sx={styles.sub}>
              Select a draft to view its complete post previews for Instagram, Threads and LinkedIn.
            </Text>
          </Box>
          <Flex sx={{ gap: 2, flexWrap: 'wrap', alignItems: 'center' }}>
            <button
              type="button"
              sx={styles.ghostBtn}
              onClick={verifyPublished}
              disabled={busy === 'verify-published'}>
              <FaSyncAlt /> {busy === 'verify-published' ? 'Verifying…' : 'Verify published'}
            </button>
            <button
              type="button"
              sx={manualOpen ? styles.ghostBtn : styles.primaryBtn}
              onClick={() => setManualOpen((open) => !open)}>
              <FaPlus /> {manualOpen ? 'Close manual draft' : 'New manual draft'}
            </button>
          </Flex>
        </Flex>

        {manualOpen ? (
          <Box sx={styles.manualBox}>
            <Text sx={styles.label}>Title *</Text>
            <Box
              as="input"
              value={manual.title}
              onChange={(e) => setManual({ ...manual, title: e.target.value })}
              placeholder="Post topic or headline"
              sx={styles.input}
            />
            <Grid sx={styles.manualGrid}>
              <Box>
                <Text sx={styles.label}>Source / reference URL (optional)</Text>
                <Box
                  as="input"
                  value={manual.url}
                  onChange={(e) => setManual({ ...manual, url: e.target.value })}
                  placeholder="https://..."
                  sx={styles.input}
                />
              </Box>
              <Box>
                <Text sx={styles.label}>Image URL (optional)</Text>
                <Box
                  as="input"
                  value={manual.imageUrl}
                  onChange={(e) => setManual({ ...manual, imageUrl: e.target.value })}
                  placeholder="https://..."
                  sx={styles.input}
                />
              </Box>
            </Grid>
            <Text sx={styles.label}>Summary / notes (optional)</Text>
            <Box
              as="textarea"
              rows={2}
              value={manual.summary}
              onChange={(e) => setManual({ ...manual, summary: e.target.value })}
              placeholder="Short notes for the AI rewrite or yourself"
              sx={styles.textareaSmall}
            />
            <Flex sx={styles.actionRow}>
              <button
                type="button"
                sx={styles.primaryBtnSmall}
                onClick={submitManualDraft}
                disabled={busy === 'manual-create'}>
                <FaPlus /> {busy === 'manual-create' ? 'Creating…' : 'Create manual draft'}
              </button>
            </Flex>
          </Box>
        ) : null}
      </Box>

      <Box sx={styles.draftListCard}>
        <Flex sx={styles.draftFilterRow}>
          {[
            ['all', 'All'],
            ['draft', 'Draft'],
            ['scheduled', 'Approved / scheduled'],
            ['published', 'Published'],
            ['issues', 'Issues'],
          ].map(([value, label]) => (
            <button
              key={value}
              type="button"
              sx={draftFilter === value ? styles.filterPillOn : styles.filterPillOff}
              onClick={() => setDraftFilter(value)}>
              {label}
            </button>
          ))}
        </Flex>
        {!filteredDrafts.length ? (
          <Text sx={styles.empty}>
            {drafts.length ? 'No drafts in this filter.' : 'No drafts yet. Create one from Sources.'}
          </Text>
        ) : (
          <Box sx={styles.draftList}>
            {filteredDrafts.map((draft) => {
              const active = draft.id === selectedDraftId;
              const captionFilled =
                draft.captions &&
                PLATFORM_ORDER.some((platform) => (draft.captions[platform] || '').trim());
              return (
                <Box
                  key={draft.id}
                  as="button"
                  type="button"
                  onClick={() => selectDraft(draft)}
                  sx={active ? styles.draftRowOn : styles.draftRowOff}>
                  <Flex sx={styles.draftRowTop}>
                    {draftBadge(draft.status)}
                    <Text sx={styles.draftRowDate}>{formatShortDate(draft.updatedAt)}</Text>
                  </Flex>
                  <Text sx={styles.draftRowTitle}>
                    {draft.source && draft.source.title ? draft.source.title : 'Untitled draft'}
                  </Text>
                  <Text sx={styles.draftRowMeta}>
                    {draft.source && draft.source.publisher ? draft.source.publisher : 'Manual'} ·{' '}
                    {captionFilled ? 'captions ready' : 'captions empty'}
                    {draft.scheduledAt ? ` · ${formatDateTime(draft.scheduledAt)}` : ''}
                  </Text>
                </Box>
              );
            })}
          </Box>
        )}
      </Box>

      {selectedDraft ? (
        <Box sx={{ ...styles.card, mt: 4 }}>
          <Flex sx={styles.sectionHead}>
            <Box>
              <Text sx={styles.sectionLabel}>
                <FaEye /> Social post previews — 3 platforms
              </Text>
              <Text as="p" sx={styles.hintTight}>
                Each platform is shown separately as its own complete post: header, image, full
                caption and action bar.
              </Text>
            </Box>
          </Flex>
          <DraftPreview
            draft={selectedDraft}
            label={
              selectedDraft.scheduledAt
                ? `Scheduled · ${formatDateTime(selectedDraft.scheduledAt)}`
                : 'Post preview'
            }
            imageControls
            onSwapImage={swapDraftImage}
            onRegenerateImage={regenerateDraftImage}
            onToggleMockup={setDraftMockup}
            busy={busy}
          />
        </Box>
      ) : null}
    </Box>
  );

  const renderQueue = () => {
    const workerResult = meta.lastWorkerResult || null;
    const auto = meta.auto || null;
    const autoResult = auto && auto.lastResult ? auto.lastResult : null;
    return (
      <Box>
        <Box sx={styles.card}>
          <Flex sx={styles.sectionHead}>
            <Box>
              <Heading as="h2" sx={styles.h2}>
                <FaClock /> Publish queue & worker
              </Heading>
              <Text as="p" sx={styles.sub}>
                Approved drafts with a future schedule wait here. The local worker checks every minute on the
                Ubuntu worker and publishes due drafts through the same APIs. Failed platforms stay visible
                for manual retry.
              </Text>
            </Box>
            <button
              type="button"
              sx={styles.ghostBtn}
              onClick={() => loadContent(true)}
              disabled={busy === 'refresh'}>
              <FaSyncAlt /> Refresh
            </button>
          </Flex>
          <Grid sx={styles.workerGrid}>
            <Box sx={styles.workerCard}>
              <Text sx={styles.workerLabel}>Last worker check</Text>
              <Text sx={styles.workerValue}>
                {meta.lastWorkerCheckAt ? formatDateTime(meta.lastWorkerCheckAt) : 'No check recorded yet'}
              </Text>
            </Box>
            <Box sx={styles.workerCard}>
              <Text sx={styles.workerLabel}>Last due count</Text>
              <Text sx={styles.workerValue}>
                {workerResult && workerResult.due !== undefined ? workerResult.due : '—'}
              </Text>
            </Box>
            <Box sx={styles.workerCard}>
              <Text sx={styles.workerLabel}>AI provider</Text>
              <Text sx={styles.workerValue}>
                {integrations.aiConfigured
                  ? `DeepSeek · ${integrations.aiModel}`
                  : 'Not configured (manual text still works)'}
              </Text>
            </Box>
            <Box sx={styles.workerCard}>
              <Text sx={styles.workerLabel}>Branded image host</Text>
              <Text sx={styles.workerValue}>
                {integrations.imageHostConfigured
                  ? integrations.imageHost
                  : 'Not configured'}
              </Text>
            </Box>
          </Grid>
          <Box sx={styles.autoBox}>
            <Text sx={styles.sectionLabel}>
              <FaMagic /> Auto pilot (fetch → DeepSeek → approve → publish)
            </Text>
            <Text as="p" sx={styles.hintTight}>
              Runs on the Ubuntu timer. The gate below uses a minimum gap between successful posts and
              skips source items that were already drafted, published or failed pre-publish.
            </Text>
            <Text sx={styles.autoLine}>
              Last check: {auto && auto.lastCheckAt ? formatDateTime(auto.lastCheckAt) : '—'}
              {auto && auto.minIntervalHours ? ` · min gap ${auto.minIntervalHours}h` : ''}
              {auto && auto.nextEligibleAt
                ? ` · next eligible ${formatDateTime(auto.nextEligibleAt)}`
                : ''}
            </Text>
            {auto && auto.lastSkipReason && auto.lastSkipReason !== 'dry-run' ? (
              <Text sx={styles.autoLine}>Last skip: {auto.lastSkipReason}</Text>
            ) : null}
            {auto && auto.lastError ? (
              <Text sx={styles.queueError}>
                Last error ({auto.lastError.stage}): {auto.lastError.message}
              </Text>
            ) : null}
            {autoResult ? (
              <Text sx={styles.autoLine}>
                Last result: {autoResult.status}
                {autoResult.title ? ` — ${autoResult.title}` : ''}
                {Array.isArray(autoResult.platforms) && autoResult.platforms.length
                  ? ` · ${autoResult.platforms
                      .map((entry) => `${entry.platform}:${entry.ok ? 'ok' : 'failed'}`)
                      .join(', ')}`
                  : ''}
                {autoResult.at ? ` · ${formatDateTime(autoResult.at)}` : ''}
              </Text>
            ) : null}
          </Box>
        </Box>

        <Box sx={styles.card}>
          <Heading as="h2" sx={styles.h2}>
            Waiting & retry queue ({queueDrafts.length})
          </Heading>
          {!queueDrafts.length ? (
            <Text sx={styles.empty}>
              Nothing in the queue. Approve a draft and give it a schedule date/time in Drafts.
            </Text>
          ) : (
            <Box>
              {queueDrafts.map((draft) => {
                const due =
                  draft.status === 'scheduled' &&
                  draft.scheduledAt &&
                  Date.parse(draft.scheduledAt) <= Date.now();
                const platforms = (draft.results && Object.keys(draft.results)) || [];
                const errors = platforms
                  .map((platform) => draft.results[platform])
                  .filter((result) => result && !result.ok);
                const queuePreviewUrl = draftPreviewImageUrl(draft, 'instagram');
                return (
                  <Box key={draft.id} sx={styles.queueRow}>
                    <Flex sx={styles.queueItemLayout}>
                      <Box sx={styles.queueThumbWrap}>
                        {queuePreviewUrl ? (
                          <img src={queuePreviewUrl} alt="Scheduled post preview" sx={styles.queueThumb} />
                        ) : (
                          <Flex sx={styles.queueThumbEmpty}>
                            <FaImage />
                          </Flex>
                        )}
                      </Box>
                      <Box sx={{ flex: 1, minWidth: 0 }}>
                        <Flex sx={styles.queueTop}>
                          <Flex sx={styles.queueTitleWrap}>
                            {draftBadge(draft.status)}
                            {due ? <Text sx={styles.dueBadge}>Due now</Text> : null}
                          </Flex>
                          <Text sx={styles.queueTime}>
                            {draft.scheduledAt
                              ? `Scheduled: ${formatDateTime(draft.scheduledAt)}`
                              : 'No schedule — manual publish/retry'}
                          </Text>
                        </Flex>
                        <Text sx={styles.queueTitle}>
                          {draft.source && draft.source.title ? draft.source.title : 'Untitled draft'}
                        </Text>
                        {errors.length ? (
                          <Text sx={styles.queueError}>
                            {errors
                              .map((result) => `${result.label}: ${result.error || 'failed'}`)
                              .join(' · ')}
                          </Text>
                        ) : null}
                        <Flex sx={styles.queueActions}>
                          <button
                            type="button"
                            sx={queuePreviewId === draft.id ? styles.ghostSmallOn : styles.ghostSmall}
                            onClick={() =>
                              setQueuePreviewId((current) =>
                                current === draft.id ? '' : draft.id
                              )
                            }>
                            <FaEye /> {queuePreviewId === draft.id ? 'Hide preview' : 'Preview post'}
                          </button>
                          <button
                            type="button"
                            sx={styles.ghostSmall}
                            onClick={() => {
                              selectDraft(draft);
                              setTab('drafts');
                            }}>
                            Open draft
                          </button>
                          {draft.approved && draft.status !== 'published' ? (
                            <button
                              type="button"
                              sx={styles.primaryBtnSmall}
                              onClick={() => publishQueueDraft(draft)}
                              disabled={queueBusy === `publish-${draft.id}`}>
                              <FaPaperPlane />{' '}
                              {queueBusy === `publish-${draft.id}`
                                ? 'Publishing…'
                                : draft.status === 'partial' || draft.status === 'failed'
                                ? 'Retry failed'
                                : 'Publish now'}
                            </button>
                          ) : null}
                        </Flex>
                      </Box>
                    </Flex>
                    {queuePreviewId === draft.id ? (
                      <Box sx={{ mt: 3 }}>
                        <DraftPreview
                          draft={draft}
                          label={
                            draft.scheduledAt
                              ? `Scheduled · ${formatDateTime(draft.scheduledAt)}`
                              : 'Queued post preview'
                          }
                        />
                      </Box>
                    ) : null}
                  </Box>
                );
              })}
            </Box>
          )}
        </Box>
      </Box>
    );
  };

  return (
    <Box>
      {renderStatusBar()}
      {renderNotice()}
      {activeTab === 'sources' ? renderSources() : null}
      {activeTab === 'drafts' ? renderDrafts() : null}
      {activeTab === 'queue' ? renderQueue() : null}
    </Box>
  );
}

const styles = {
  card: {
    backgroundColor: '#fff',
    border: '1px solid #dbe7ea',
    borderRadius: 14,
    p: [4, null, 5],
    mb: 4,
    boxShadow: '0 4px 16px rgba(15,42,46,0.04)',
  },
  loading: {
    textAlign: 'center',
    py: 6,
    color: '#5d7a80',
    fontSize: 1,
  },
  errorText: {
    display: 'block',
    color: '#b43737',
    fontWeight: 600,
    mb: 3,
    fontSize: 1,
  },
  statusBar: {
    flexWrap: 'wrap',
    gap: 2,
    mb: 3,
  },
  statusPill: {
    px: 2,
    py: 1,
    borderRadius: 16,
    backgroundColor: '#e7f1f2',
    color: '#35565c',
    fontSize: 0,
    fontWeight: 600,
  },
  noticeOk: {
    display: 'flex',
    alignItems: 'flex-start',
    p: 3,
    mb: 4,
    borderRadius: 10,
    backgroundColor: '#edf9f2',
    border: '1px solid #bfe5ce',
    color: '#1d7a45',
  },
  noticeErr: {
    display: 'flex',
    alignItems: 'flex-start',
    p: 3,
    mb: 4,
    borderRadius: 10,
    backgroundColor: '#fff1f1',
    border: '1px solid #f0c7c7',
    color: '#b43737',
  },
  noticeText: {
    fontSize: 0,
    fontWeight: 600,
    lineHeight: 1.6,
    overflowWrap: 'anywhere',
  },
  sectionHead: {
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    flexWrap: 'wrap',
    gap: 3,
    mb: 3,
  },
  headActions: {
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 2,
  },
  h2: {
    display: 'flex',
    alignItems: 'center',
    gap: 2,
    fontSize: [2, null, 3],
    fontWeight: 700,
    color: '#0f2a2e',
    m: 0,
    mb: 1,
  },
  sub: {
    fontSize: 0,
    lineHeight: 1.65,
    color: '#5d7a80',
    m: 0,
  },
  sourceGrid: {
    display: 'grid',
    gridTemplateColumns: ['1fr', null, 'repeat(2, 1fr)', 'repeat(3, 1fr)'],
    gap: 2,
  },
  sourceCardOn: {
    display: 'block',
    p: 2,
    borderRadius: 10,
    border: '1px solid #8fcfca',
    backgroundColor: '#f2fbfa',
    cursor: 'pointer',
  },
  sourceCardOff: {
    display: 'block',
    p: 2,
    borderRadius: 10,
    border: '1px solid #dbe7ea',
    backgroundColor: '#fff',
    cursor: 'pointer',
  },
  sourceTop: {
    alignItems: 'flex-start',
    gap: 2,
  },
  sourceName: {
    display: 'block',
    fontSize: 0,
    fontWeight: 700,
    color: '#0f2a2e',
    lineHeight: 1.4,
  },
  sourceMeta: {
    display: 'block',
    fontSize: 0,
    color: '#5d7a80',
    mt: 1,
  },
  sourceResultOk: {
    display: 'block',
    fontSize: 0,
    color: '#1d7a45',
    mt: 1,
    fontWeight: 600,
  },
  sourceResultErr: {
    display: 'block',
    fontSize: 0,
    color: '#b43737',
    mt: 1,
    fontWeight: 600,
    overflowWrap: 'anywhere',
  },
  actionRow: {
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 3,
    mt: 4,
  },
  hint: {
    fontSize: 0,
    lineHeight: 1.6,
    color: '#5d7a80',
    m: 0,
  },
  hintTight: {
    fontSize: 0,
    lineHeight: 1.6,
    color: '#5d7a80',
    m: 0,
    mt: 1,
  },
  primaryBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 2,
    border: 'none',
    backgroundColor: '#006D6D',
    color: '#fff',
    borderRadius: 8,
    px: 3,
    py: 2,
    fontSize: 0,
    fontWeight: 700,
    cursor: 'pointer',
    fontFamily: 'Ubuntu, sans-serif',
    '&:hover': { backgroundColor: '#005555' },
    '&:disabled': { opacity: 0.55, cursor: 'not-allowed' },
  },
  primaryBtnSmall: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 1,
    border: 'none',
    backgroundColor: '#006D6D',
    color: '#fff',
    borderRadius: 8,
    px: 3,
    py: 2,
    fontSize: 0,
    fontWeight: 700,
    cursor: 'pointer',
    fontFamily: 'Ubuntu, sans-serif',
    '&:hover': { backgroundColor: '#005555' },
    '&:disabled': { opacity: 0.55, cursor: 'not-allowed' },
  },
  ghostBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 1,
    border: '1px solid #cfdfe2',
    backgroundColor: '#fff',
    color: '#16343a',
    borderRadius: 8,
    px: 3,
    py: 2,
    fontSize: 0,
    fontWeight: 700,
    cursor: 'pointer',
    fontFamily: 'Ubuntu, sans-serif',
    textDecoration: 'none',
    '&:hover': { borderColor: '#006D6D', color: '#006D6D' },
    '&:disabled': { opacity: 0.55, cursor: 'not-allowed' },
  },
  ghostSmallOn: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 1,
    border: '1px solid #006D6D',
    backgroundColor: '#e7f1f2',
    color: '#006D6D',
    borderRadius: 8,
    px: 2,
    py: 1,
    fontSize: 0,
    fontWeight: 700,
    cursor: 'pointer',
    fontFamily: 'Ubuntu, sans-serif',
  },
  ghostSmall: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 1,
    border: '1px solid #cfdfe2',
    backgroundColor: '#fff',
    color: '#16343a',
    borderRadius: 8,
    px: 2,
    py: 1,
    fontSize: 0,
    fontWeight: 700,
    cursor: 'pointer',
    fontFamily: 'Ubuntu, sans-serif',
    '&:hover': { borderColor: '#006D6D', color: '#006D6D' },
    '&:disabled': { opacity: 0.55, cursor: 'not-allowed' },
  },
  dangerSmall: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 1,
    border: '1px solid #f0c7c7',
    backgroundColor: '#fff',
    color: '#b43737',
    borderRadius: 8,
    px: 2,
    py: 1,
    fontSize: 0,
    fontWeight: 700,
    cursor: 'pointer',
    fontFamily: 'Ubuntu, sans-serif',
    whiteSpace: 'nowrap',
    '&:hover': { backgroundColor: '#fff4f4' },
    '&:disabled': { opacity: 0.55, cursor: 'not-allowed' },
  },
  filters: {
    flexWrap: 'wrap',
    gap: 2,
    alignItems: 'center',
  },
  inputSmall: {
    border: '1px solid #cfdfe2',
    borderRadius: 8,
    px: 2,
    py: 2,
    fontSize: 0,
    backgroundColor: '#fff',
    color: '#16343a',
    fontFamily: 'Ubuntu, sans-serif',
    outline: 'none',
    minWidth: 150,
    '&:focus': { borderColor: '#006D6D' },
  },
  input: {
    width: '100%',
    border: '1px solid #cfdfe2',
    borderRadius: 8,
    px: 2,
    py: 2,
    fontSize: 0,
    backgroundColor: '#fff',
    color: '#16343a',
    fontFamily: 'Ubuntu, sans-serif',
    outline: 'none',
    '&:focus': { borderColor: '#006D6D' },
  },
  select: {
    width: '100%',
    mt: 2,
    border: '1px solid #cfdfe2',
    borderRadius: 8,
    px: 2,
    py: 2,
    fontSize: 0,
    backgroundColor: '#fff',
    color: '#16343a',
    fontFamily: 'Ubuntu, sans-serif',
    outline: 'none',
  },
  selectSmall: {
    border: '1px solid #cfdfe2',
    borderRadius: 8,
    px: 2,
    py: 1,
    fontSize: 0,
    backgroundColor: '#fff',
    color: '#16343a',
    fontFamily: 'Ubuntu, sans-serif',
    outline: 'none',
  },
  textarea: {
    width: '100%',
    border: '1px solid #cfdfe2',
    borderRadius: 8,
    px: 2,
    py: 2,
    fontSize: 1,
    lineHeight: 1.6,
    backgroundColor: '#fff',
    color: '#16343a',
    fontFamily: 'Ubuntu, sans-serif',
    resize: 'vertical',
    outline: 'none',
    '&:focus': { borderColor: '#006D6D' },
  },
  textareaSmall: {
    width: '100%',
    border: '1px solid #cfdfe2',
    borderRadius: 8,
    px: 2,
    py: 2,
    fontSize: 0,
    lineHeight: 1.6,
    backgroundColor: '#fff',
    color: '#16343a',
    fontFamily: 'Ubuntu, sans-serif',
    resize: 'vertical',
    outline: 'none',
  },
  label: {
    display: 'block',
    fontSize: 0,
    fontWeight: 700,
    color: '#0f2a2e',
    mt: 2,
    mb: 1,
  },
  itemCard: {
    borderTop: '1px solid #edf3f4',
    py: 3,
    '&:first-of-type': { borderTop: 'none', pt: 0 },
  },
  itemInner: {
    alignItems: 'flex-start',
    flexWrap: ['wrap', null, 'nowrap'],
    gap: 3,
  },
  itemThumbWrap: {
    width: 116,
    height: 82,
    borderRadius: 8,
    overflow: 'hidden',
    backgroundColor: '#e4eef0',
    flexShrink: 0,
  },
  itemThumb: {
    display: 'block',
    width: '100%',
    height: '100%',
    objectFit: 'cover',
  },
  itemThumbPlaceholder: {
    width: 116,
    height: 82,
    borderRadius: 8,
    backgroundColor: '#eef6f6',
    color: '#006D6D',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: 2,
    flexShrink: 0,
  },
  itemMetaRow: {
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 2,
    mb: 1,
  },
  sourceBadge: {
    px: 2,
    py: '2px',
    borderRadius: 12,
    backgroundColor: '#e7f1f2',
    color: '#006D6D',
    fontSize: 0,
    fontWeight: 700,
  },
  itemDate: {
    fontSize: 0,
    color: '#7b9196',
  },
  itemTitle: {
    display: 'block',
    fontSize: 1,
    fontWeight: 700,
    color: '#0f2a2e',
    lineHeight: 1.45,
    textDecoration: 'none',
    '&:hover': { color: '#006D6D' },
  },
  itemSummary: {
    fontSize: 0,
    lineHeight: 1.6,
    color: '#5d7a80',
    mt: 1,
    mb: 0,
  },
  itemAction: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-start',
    gap: 1,
    flexShrink: 0,
  },
  smallPrimary: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 1,
    border: 'none',
    backgroundColor: '#006D6D',
    color: '#fff',
    borderRadius: 8,
    px: 3,
    py: 2,
    fontSize: 0,
    fontWeight: 700,
    cursor: 'pointer',
    fontFamily: 'Ubuntu, sans-serif',
    whiteSpace: 'nowrap',
    '&:hover': { backgroundColor: '#005555' },
    '&:disabled': { opacity: 0.55, cursor: 'not-allowed' },
  },
  existingHint: {
    fontSize: 0,
    color: '#5d7a80',
    fontWeight: 600,
  },
  empty: {
    fontSize: 0,
    color: '#5d7a80',
    lineHeight: 1.6,
    m: 0,
    py: 2,
  },
  loadMoreRow: {
    justifyContent: 'center',
    pt: 3,
  },
  manualBox: {
    p: 3,
    mb: 3,
    borderRadius: 10,
    backgroundColor: '#f8fbfb',
    border: '1px solid #e3edef',
  },
  manualGrid: {
    display: 'grid',
    gridTemplateColumns: ['1fr', null, '1fr 1fr'],
    gap: 3,
  },
  draftsLayout: {
    display: 'grid',
    gridTemplateColumns: ['1fr', null, '300px minmax(0, 1fr)'],
    gap: 4,
    alignItems: 'start',
  },
  draftListCard: {
    backgroundColor: '#fff',
    border: '1px solid #dbe7ea',
    borderRadius: 14,
    p: 3,
    boxShadow: '0 4px 16px rgba(15,42,46,0.04)',
  },
  draftFilterRow: {
    flexWrap: 'wrap',
    gap: 1,
    mb: 3,
  },
  filterPillOn: {
    border: '1px solid #006D6D',
    backgroundColor: '#006D6D',
    color: '#fff',
    borderRadius: 14,
    px: 2,
    py: 1,
    fontSize: 0,
    fontWeight: 700,
    cursor: 'pointer',
    fontFamily: 'Ubuntu, sans-serif',
  },
  filterPillOff: {
    border: '1px solid #dbe7ea',
    backgroundColor: '#fff',
    color: '#35565c',
    borderRadius: 14,
    px: 2,
    py: 1,
    fontSize: 0,
    fontWeight: 600,
    cursor: 'pointer',
    fontFamily: 'Ubuntu, sans-serif',
  },
  draftList: {
    maxHeight: '78vh',
    overflowY: 'auto',
  },
  draftRowOn: {
    display: 'block',
    width: '100%',
    textAlign: 'left',
    border: '1px solid #8fcfca',
    backgroundColor: '#f2fbfa',
    borderRadius: 10,
    p: 2,
    mb: 2,
    cursor: 'pointer',
    fontFamily: 'Ubuntu, sans-serif',
  },
  draftRowOff: {
    display: 'block',
    width: '100%',
    textAlign: 'left',
    border: '1px solid #e3edef',
    backgroundColor: '#fff',
    borderRadius: 10,
    p: 2,
    mb: 2,
    cursor: 'pointer',
    fontFamily: 'Ubuntu, sans-serif',
  },
  draftRowTop: {
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 2,
    mb: 1,
  },
  draftRowDate: {
    fontSize: 0,
    color: '#7b9196',
  },
  draftRowTitle: {
    display: 'block',
    fontSize: 0,
    fontWeight: 700,
    color: '#0f2a2e',
    lineHeight: 1.45,
  },
  draftRowMeta: {
    display: 'block',
    fontSize: 0,
    color: '#5d7a80',
    mt: 1,
    lineHeight: 1.5,
    overflowWrap: 'anywhere',
  },
  editorColumn: {
    minWidth: 0,
  },
  editorHead: {
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    flexWrap: 'wrap',
    gap: 3,
    mb: 4,
  },
  editorTitleRow: {
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 2,
    mb: 1,
  },
  editorTitle: {
    fontSize: [2, null, 3],
    fontWeight: 700,
    color: '#0f2a2e',
    lineHeight: 1.35,
  },
  editorSourceLine: {
    display: 'block',
    fontSize: 0,
    lineHeight: 1.6,
    color: '#5d7a80',
  },
  editorHeadActions: {
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 2,
  },
  dirtyBadge: {
    px: 2,
    py: '2px',
    borderRadius: 12,
    backgroundColor: '#fff4e0',
    color: '#9a5b00',
    fontSize: 0,
    fontWeight: 700,
  },
  lockedNote: {
    display: 'block',
    mt: 2,
    fontSize: 0,
    fontWeight: 600,
    color: '#1d7a45',
  },
  scheduledNote: {
    display: 'block',
    mt: 1,
    fontSize: 0,
    fontWeight: 600,
    color: '#7a5b00',
  },
  editorSection: {
    borderTop: '1px solid #edf3f4',
    pt: 4,
    mt: 4,
  },
  sectionLabel: {
    display: 'flex',
    alignItems: 'center',
    gap: 1,
    fontSize: 1,
    fontWeight: 700,
    color: '#0f2a2e',
    mb: 1,
  },
  imageGrid: {
    display: 'grid',
    gridTemplateColumns: ['1fr', null, 'minmax(0, 1.05fr) minmax(0, 1fr)'],
    gap: 4,
    mt: 3,
  },
  imagePlatformTabs: {
    flexWrap: 'wrap',
    gap: 2,
    mt: 3,
  },
  imagePlatformTabOn: {
    display: 'inline-flex',
    flexDirection: 'column',
    alignItems: 'flex-start',
    gap: '2px',
    border: '1px solid #006D6D',
    backgroundColor: '#e7f1f2',
    color: '#006D6D',
    borderRadius: 10,
    px: 3,
    py: 2,
    fontSize: 0,
    fontWeight: 700,
    cursor: 'pointer',
    fontFamily: 'Ubuntu, sans-serif',
    textAlign: 'left',
  },
  imagePlatformTabOff: {
    display: 'inline-flex',
    flexDirection: 'column',
    alignItems: 'flex-start',
    gap: '2px',
    border: '1px solid #dbe7ea',
    backgroundColor: '#fff',
    color: '#35565c',
    borderRadius: 10,
    px: 3,
    py: 2,
    fontSize: 0,
    fontWeight: 700,
    cursor: 'pointer',
    fontFamily: 'Ubuntu, sans-serif',
    textAlign: 'left',
    '&:hover': { borderColor: '#006D6D', color: '#006D6D' },
  },
  imagePlatformTabMeta: {
    fontSize: 0,
    fontWeight: 500,
    color: '#7b9196',
  },
  imagePreviewMeta: {
    display: 'block',
    mt: 2,
    fontSize: 0,
    color: '#5d7a80',
    fontWeight: 600,
  },
  imagePublicLinks: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-start',
    gap: 1,
    mt: 3,
  },
  candidateBox: {
    mt: 3,
    p: 3,
    borderRadius: 10,
    backgroundColor: '#f8fbfb',
    border: '1px solid #e3edef',
  },
  candidateTitle: {
    display: 'block',
    fontSize: 0,
    fontWeight: 700,
    color: '#0f2a2e',
    mb: 2,
  },
  candidateList: {
    flexWrap: 'wrap',
    alignItems: 'stretch',
    gap: 2,
  },
  candidateCardOn: {
    display: 'flex',
    flexDirection: 'column',
    width: 150,
    textAlign: 'left',
    p: 1,
    borderRadius: 10,
    border: '2px solid #FFC440',
    backgroundColor: '#fffdf5',
    cursor: 'pointer',
    fontFamily: 'Ubuntu, sans-serif',
    opacity: 1,
  },
  candidateCardOff: {
    display: 'flex',
    flexDirection: 'column',
    width: 150,
    textAlign: 'left',
    p: 1,
    borderRadius: 10,
    border: '1px solid #dbe7ea',
    backgroundColor: '#fff',
    cursor: 'pointer',
    fontFamily: 'Ubuntu, sans-serif',
    '&:hover': { borderColor: '#006D6D' },
    '&:disabled': { opacity: 0.7, cursor: 'not-allowed' },
  },
  candidateThumbWrap: {
    width: '100%',
    height: 86,
    borderRadius: 7,
    overflow: 'hidden',
    backgroundColor: '#e4eef0',
    mb: 1,
  },
  candidateThumb: {
    display: 'block',
    width: '100%',
    height: '100%',
    objectFit: 'cover',
  },
  candidateMeta: {
    display: 'block',
    fontSize: 0,
    fontWeight: 700,
    color: '#0f2a2e',
    lineHeight: 1.4,
  },
  candidateAlt: {
    fontSize: 0,
    color: '#5d7a80',
    lineHeight: 1.35,
    mt: 1,
    display: '-webkit-box',
    overflow: 'hidden',
    WebkitLineClamp: 2,
    WebkitBoxOrient: 'vertical',
  },
  candidateUsed: {
    display: 'block',
    fontSize: 0,
    color: '#006D6D',
    fontWeight: 600,
    lineHeight: 1.35,
    mt: 1,
  },
  candidateActions: {
    flexWrap: 'wrap',
    gap: 2,
    mt: 2,
  },
  imageCopyBox: {
    mt: 4,
    p: 3,
    borderRadius: 10,
    backgroundColor: '#f8fbfb',
    border: '1px solid #d9ebe7',
  },
  imageCopyTitle: {
    display: 'block',
    fontSize: 0,
    fontWeight: 700,
    color: '#0f2a2e',
    mb: 1,
  },
  imageCopyGrid: {
    display: 'grid',
    gridTemplateColumns: ['1fr', null, '1fr 1fr'],
    gap: 3,
  },
  sublabel: {
    display: 'block',
    fontSize: 0,
    fontWeight: 700,
    color: '#35565c',
    mt: 2,
    mb: 1,
  },
  previewBox: {
    border: '1px solid #dbe7ea',
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#eef3f4',
    minHeight: 180,
  },
  previewImg: {
    display: 'block',
    width: '100%',
    height: 'auto',
    maxHeight: 420,
    objectFit: 'contain',
  },
  previewEmpty: {
    minHeight: 180,
    alignItems: 'center',
    justifyContent: 'center',
    p: 3,
    textAlign: 'center',
    fontSize: 0,
    color: '#5d7a80',
  },
  imageLinks: {
    flexDirection: 'column',
    alignItems: 'flex-start',
    gap: 1,
    mt: 2,
  },
  inlineLink: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 1,
    color: '#006D6D',
    fontWeight: 700,
    textDecoration: 'none',
    '&:hover': { textDecoration: 'underline' },
  },
  aiBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 2,
    border: 'none',
    background: 'linear-gradient(135deg, #0b5d6b, #006D6D 55%, #009688)',
    color: '#fff',
    borderRadius: 22,
    px: 4,
    py: 2,
    fontSize: 0,
    fontWeight: 700,
    cursor: 'pointer',
    fontFamily: 'Ubuntu, sans-serif',
    whiteSpace: 'nowrap',
    '&:hover': { filter: 'brightness(1.06)' },
    '&:disabled': { opacity: 0.55, cursor: 'not-allowed' },
  },
  aiMeta: {
    display: 'block',
    fontSize: 0,
    color: '#5d7a80',
    mt: 1,
    mb: 2,
  },
  languageGrid: {
    mt: 3,
  },
  languageRow: {
    flexWrap: 'wrap',
    gap: 3,
    alignItems: 'flex-end',
  },
  languageLabel: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 2,
  },
  languageName: {
    fontSize: 0,
    fontWeight: 700,
    color: '#35565c',
  },
  lockedLanguage: {
    border: '1px solid #dbe7ea',
    borderRadius: 8,
    px: 2,
    py: 1,
    fontSize: 0,
    fontWeight: 700,
    color: '#35565c',
    backgroundColor: '#f5faf9',
  },
  platformBlockOn: {
    mt: 3,
    p: 3,
    borderRadius: 10,
    border: '1px solid #dbe7ea',
    backgroundColor: '#fbfdfd',
  },
  platformBlockOff: {
    mt: 3,
    p: 3,
    borderRadius: 10,
    border: '1px dashed #dbe7ea',
    backgroundColor: '#f8fafb',
    opacity: 0.72,
  },
  platformHead: {
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 2,
    mb: 2,
  },
  platformToggle: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 2,
    cursor: 'pointer',
  },
  platformName: {
    fontSize: 1,
    fontWeight: 700,
    color: '#0f2a2e',
  },
  platformTag: {
    px: 2,
    py: '1px',
    borderRadius: 12,
    backgroundColor: '#e7f1f2',
    color: '#006D6D',
    fontSize: 0,
    fontWeight: 600,
  },
  counter: {
    display: 'block',
    textAlign: 'right',
    fontSize: 0,
    color: '#7b9196',
    mt: 1,
  },
  counterOver: {
    display: 'block',
    textAlign: 'right',
    fontSize: 0,
    color: '#b43737',
    fontWeight: 700,
    mt: 1,
  },
  saveRow: {
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 2,
    mt: 3,
  },
  approveBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 1,
    border: 'none',
    backgroundColor: '#0a5f8f',
    color: '#fff',
    borderRadius: 8,
    px: 3,
    py: 2,
    fontSize: 0,
    fontWeight: 700,
    cursor: 'pointer',
    fontFamily: 'Ubuntu, sans-serif',
    '&:hover': { backgroundColor: '#084c72' },
    '&:disabled': { opacity: 0.55, cursor: 'not-allowed' },
  },
  scheduleBox: {
    mt: 3,
    p: 3,
    borderRadius: 10,
    backgroundColor: '#f5faf9',
    border: '1px solid #d9ebe7',
  },
  scheduleRow: {
    alignItems: 'flex-end',
    flexWrap: 'wrap',
    gap: 3,
  },
  scheduleButtons: {
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 2,
  },
  publishRow: {
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 3,
    mt: 4,
  },
  publishBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 2,
    border: 'none',
    backgroundColor: '#006D6D',
    color: '#fff',
    borderRadius: 22,
    px: 4,
    py: 3,
    fontSize: 1,
    fontWeight: 700,
    cursor: 'pointer',
    fontFamily: 'Ubuntu, sans-serif',
    '&:hover': { backgroundColor: '#005555' },
    '&:disabled': { opacity: 0.55, cursor: 'not-allowed' },
  },
  resultOk: {
    alignItems: 'center',
    gap: 2,
    p: 2,
    mb: 2,
    borderRadius: 8,
    backgroundColor: '#f0faf4',
    color: '#1d7a45',
    fontSize: 0,
  },
  resultErr: {
    alignItems: 'center',
    gap: 2,
    p: 2,
    mb: 2,
    borderRadius: 8,
    backgroundColor: '#fff3f3',
    color: '#b43737',
    fontSize: 0,
  },
  resultTitle: {
    display: 'block',
    fontWeight: 700,
  },
  resultMeta: {
    display: 'block',
    lineHeight: 1.5,
    wordBreak: 'break-word',
  },
  badge_draft: {
    px: 2,
    py: '2px',
    borderRadius: 12,
    backgroundColor: '#eef3f4',
    color: '#4e6b70',
    fontSize: 0,
    fontWeight: 700,
    whiteSpace: 'nowrap',
  },
  badge_approved: {
    px: 2,
    py: '2px',
    borderRadius: 12,
    backgroundColor: '#e6f0fb',
    color: '#0a5f8f',
    fontSize: 0,
    fontWeight: 700,
    whiteSpace: 'nowrap',
  },
  badge_scheduled: {
    px: 2,
    py: '2px',
    borderRadius: 12,
    backgroundColor: '#fff4e0',
    color: '#9a5b00',
    fontSize: 0,
    fontWeight: 700,
    whiteSpace: 'nowrap',
  },
  badge_published: {
    px: 2,
    py: '2px',
    borderRadius: 12,
    backgroundColor: '#e3f5ea',
    color: '#1d7a45',
    fontSize: 0,
    fontWeight: 700,
    whiteSpace: 'nowrap',
  },
  badge_partial: {
    px: 2,
    py: '2px',
    borderRadius: 12,
    backgroundColor: '#fff1e6',
    color: '#a44a00',
    fontSize: 0,
    fontWeight: 700,
    whiteSpace: 'nowrap',
  },
  badge_failed: {
    px: 2,
    py: '2px',
    borderRadius: 12,
    backgroundColor: '#fff1f1',
    color: '#b43737',
    fontSize: 0,
    fontWeight: 700,
    whiteSpace: 'nowrap',
  },
  badge_off: {
    px: 2,
    py: '2px',
    borderRadius: 12,
    backgroundColor: '#f1f4f5',
    color: '#6b7c80',
    fontSize: 0,
    fontWeight: 700,
    whiteSpace: 'nowrap',
  },
  autoBox: {
    mt: 3,
    p: 3,
    borderRadius: 10,
    backgroundColor: '#f5faf9',
    border: '1px solid #d9ebe7',
  },
  autoLine: {
    display: 'block',
    fontSize: 0,
    lineHeight: 1.6,
    color: '#35565c',
    mt: 1,
  },
  workerGrid: {
    display: 'grid',
    gridTemplateColumns: ['1fr', null, 'repeat(2, 1fr)', 'repeat(4, 1fr)'],
    gap: 3,
  },
  workerCard: {
    p: 3,
    borderRadius: 10,
    backgroundColor: '#f7fbfb',
    border: '1px solid #e3edef',
  },
  workerLabel: {
    display: 'block',
    fontSize: 0,
    fontWeight: 700,
    color: '#5d7a80',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    mb: 1,
  },
  workerValue: {
    display: 'block',
    fontSize: 0,
    fontWeight: 600,
    color: '#0f2a2e',
    lineHeight: 1.5,
    overflowWrap: 'anywhere',
  },
  queueRow: {
    borderTop: '1px solid #edf3f4',
    py: 3,
    '&:first-of-type': { borderTop: 'none', pt: 0 },
  },
  queueItemLayout: {
    alignItems: 'flex-start',
    gap: 3,
    flexWrap: ['wrap', null, 'nowrap'],
  },
  queueThumbWrap: {
    width: 96,
    height: 120,
    borderRadius: 10,
    overflow: 'hidden',
    backgroundColor: '#e4eef0',
    flexShrink: 0,
    border: '1px solid #dbe7ea',
  },
  queueThumb: {
    display: 'block',
    width: '100%',
    height: '100%',
    objectFit: 'cover',
  },
  queueThumbEmpty: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    color: '#006D6D',
    fontSize: 2,
  },
  postPreviewCard: {
    p: 3,
    borderRadius: 12,
    border: '1px solid #d9ebe7',
    backgroundColor: '#f7fbfb',
  },
  postPreviewHeader: {
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 2,
    mb: 3,
  },
  postPreviewHandle: {
    fontSize: 1,
    fontWeight: 700,
    color: '#0f2a2e',
  },
  postPreviewBadge: {
    px: 2,
    py: '2px',
    borderRadius: 12,
    backgroundColor: '#e7f1f2',
    color: '#006D6D',
    fontSize: 0,
    fontWeight: 700,
  },
  socialPreviewWrap: {
    p: 3,
    borderRadius: 12,
    border: '1px solid #d9ebe7',
    backgroundColor: '#f7fbfb',
  },
  socialPreviewTitle: {
    display: 'block',
    fontSize: 1,
    fontWeight: 700,
    color: '#0f2a2e',
  },
  socialPreviewSubtitle: {
    display: 'block',
    mt: '2px',
    fontSize: 0,
    color: '#5d7a80',
  },
  socialPreviewGrid: {
    display: 'grid',
    gridTemplateColumns: ['1fr', null, 'repeat(3, minmax(0, 1fr))'],
    gap: 4,
    alignItems: 'start',
    mt: 3,
  },
  socialPreviewBlock: {
    minWidth: 0,
  },
  mockupBar: {
    mt: 2,
    mb: 1,
    px: 2,
    py: 2,
    borderRadius: 8,
    border: '1px solid #e3edef',
    backgroundColor: '#f7fbfb',
    alignItems: 'center',
    gap: 2,
    flexWrap: 'wrap',
  },
  mockupToggle: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '7px',
    cursor: 'pointer',
    userSelect: 'none',
  },
  mockupCheck: {
    width: 15,
    height: 15,
    accentColor: '#006D6D',
    cursor: 'pointer',
  },
  mockupLabel: {
    fontSize: 0,
    fontWeight: 700,
    color: '#0f2a2e',
  },
  mockupHint: {
    fontSize: 0,
    color: '#5d7a80',
    lineHeight: 1.4,
  },
  imageControlBox: {
    mt: 2,
    p: 2,
    borderRadius: 8,
    border: '1px solid #e3edef',
    backgroundColor: '#fff',
  },
  imageControlLabel: {
    display: 'block',
    fontSize: 0,
    fontWeight: 700,
    color: '#0f2a2e',
    mb: 1,
  },
  imageControlRow: {
    alignItems: 'center',
    gap: 2,
    flexWrap: 'wrap',
  },
  imageControlSelect: {
    flex: '1 1 150px',
    minWidth: 0,
    border: '1px solid #cfdfe2',
    borderRadius: 8,
    px: 2,
    py: 1,
    fontSize: 0,
    backgroundColor: '#fff',
    color: '#16343a',
    fontFamily: 'Ubuntu, sans-serif',
    outline: 'none',
    '&:focus': { borderColor: '#006D6D' },
  },
  imageControlInput: {
    flex: '1 1 180px',
    minWidth: 0,
    border: '1px solid #cfdfe2',
    borderRadius: 8,
    px: 2,
    py: 1,
    fontSize: 0,
    backgroundColor: '#fff',
    color: '#16343a',
    fontFamily: 'Ubuntu, sans-serif',
    outline: 'none',
    '&:focus': { borderColor: '#006D6D' },
  },
  imageControlHint: {
    display: 'block',
    mt: 2,
    fontSize: 0,
    lineHeight: 1.5,
    color: '#5d7a80',
  },
  socialMediaEmpty: {
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 140,
    backgroundColor: '#eef3f4',
    color: '#7da0a6',
    fontSize: 2,
  },
  captionStrong: {
    fontWeight: 700,
  },
  captionLink: {
    color: '#00376b',
    wordBreak: 'break-all',
  },
  captionTag: {
    color: '#00376b',
  },
  socialTimestamp: {
    display: 'block',
    mt: '6px',
    fontSize: '11px',
    color: '#8e8e8e',
    textTransform: 'uppercase',
    letterSpacing: '.02em',
  },
  igCard: {
    width: '100%',
    maxWidth: 430,
    mx: 'auto',
    backgroundColor: '#fff',
    border: '1px solid #dbdbdb',
    borderRadius: '8px',
    overflow: 'hidden',
    boxShadow: '0 1px 3px rgba(0,0,0,.06)',
  },
  igHeader: {
    alignItems: 'center',
    gap: 2,
    px: '12px',
    py: '10px',
  },
  igAvatar: {
    width: 34,
    height: 34,
    borderRadius: '50%',
    objectFit: 'cover',
    border: '1px solid #efefef',
    flexShrink: 0,
  },
  igUsername: {
    display: 'block',
    fontSize: '14px',
    fontWeight: 700,
    color: '#262626',
    lineHeight: 1.2,
  },
  igSub: {
    display: 'block',
    fontSize: '11px',
    color: '#8e8e8e',
    lineHeight: 1.2,
  },
  igMore: {
    display: 'flex',
    alignItems: 'center',
    ml: 'auto',
    color: '#262626',
    fontSize: '14px',
  },
  igMedia: {
    width: '100%',
    aspectRatio: '4 / 5',
    overflow: 'hidden',
    backgroundColor: '#efefef',
  },
  igMediaImg: {
    display: 'block',
    width: '100%',
    height: '100%',
    objectFit: 'cover',
  },
  igActions: {
    alignItems: 'center',
    justifyContent: 'space-between',
    px: '12px',
    pt: '10px',
    pb: '4px',
    color: '#262626',
    fontSize: '22px',
  },
  socialActionsLeft: {
    alignItems: 'center',
    gap: '14px',
  },
  igCaptionWrap: {
    px: '12px',
    pb: '12px',
  },
  igLikes: {
    mb: '6px',
    fontSize: '13px',
    fontWeight: 600,
    color: '#262626',
  },
  igCaption: {
    fontSize: '13px',
    lineHeight: 1.5,
    color: '#262626',
    whiteSpace: 'pre-wrap',
    overflowWrap: 'anywhere',
  },
  threadsCard: {
    width: '100%',
    maxWidth: 480,
    mx: 'auto',
    p: '14px',
    backgroundColor: '#fff',
    border: '1px solid #e1e8ed',
    borderRadius: '12px',
    boxShadow: '0 1px 3px rgba(0,0,0,.05)',
  },
  threadsRow: {
    alignItems: 'flex-start',
    gap: 2,
  },
  threadsAvatar: {
    width: 38,
    height: 38,
    borderRadius: '50%',
    objectFit: 'cover',
    flexShrink: 0,
  },
  threadsBody: {
    flex: 1,
    minWidth: 0,
  },
  threadsMeta: {
    alignItems: 'center',
    gap: 2,
  },
  threadsUsername: {
    fontSize: '14px',
    fontWeight: 700,
    color: '#101010',
  },
  threadsTime: {
    fontSize: '12px',
    color: '#999',
  },
  socialMore: {
    display: 'flex',
    alignItems: 'center',
    ml: 'auto',
    color: '#777',
    fontSize: '13px',
  },
  threadsCaption: {
    mt: '4px',
    fontSize: '14px',
    lineHeight: 1.5,
    color: '#101010',
    whiteSpace: 'pre-wrap',
    overflowWrap: 'anywhere',
  },
  threadsMedia: {
    mt: '10px',
    borderRadius: '12px',
    overflow: 'hidden',
    border: '1px solid #e6e6e6',
    backgroundColor: '#f1f3f4',
  },
  threadsMediaImg: {
    display: 'block',
    width: '100%',
    height: 'auto',
  },
  threadsActions: {
    alignItems: 'center',
    gap: '18px',
    mt: '10px',
    color: '#777',
    fontSize: '15px',
  },
  liCard: {
    width: '100%',
    maxWidth: 540,
    mx: 'auto',
    backgroundColor: '#fff',
    border: '1px solid #d9d9d9',
    borderRadius: '8px',
    overflow: 'hidden',
    boxShadow: '0 1px 3px rgba(0,0,0,.06)',
  },
  liHeader: {
    alignItems: 'flex-start',
    gap: 2,
    p: '14px 14px 8px',
  },
  liAvatar: {
    width: 46,
    height: 46,
    borderRadius: '50%',
    objectFit: 'cover',
    flexShrink: 0,
  },
  liName: {
    display: 'block',
    fontSize: '14px',
    fontWeight: 700,
    color: 'rgba(0,0,0,.9)',
  },
  liSub: {
    display: 'block',
    fontSize: '12px',
    color: 'rgba(0,0,0,.6)',
    lineHeight: 1.35,
  },
  liMetaRow: {
    alignItems: 'center',
    gap: '5px',
    color: 'rgba(0,0,0,.6)',
  },
  liBeFirst: {
    px: '14px',
    pb: '8px',
    fontSize: '12px',
    color: 'rgba(0,0,0,.6)',
  },
  liBody: {
    px: '14px',
    pb: '10px',
  },
  liCaption: {
    fontSize: '13px',
    lineHeight: 1.55,
    color: 'rgba(0,0,0,.9)',
    whiteSpace: 'pre-wrap',
    overflowWrap: 'anywhere',
  },
  liMedia: {
    borderTop: '1px solid #e8e8e8',
    backgroundColor: '#f3f4f6',
  },
  liMediaImg: {
    display: 'block',
    width: '100%',
    height: 'auto',
  },
  liActions: {
    alignItems: 'center',
    justifyContent: 'space-around',
    px: '8px',
    py: '8px',
    borderTop: '1px solid #e8e8e8',
  },
  liAction: {
    alignItems: 'center',
    gap: '6px',
    px: 2,
    py: 1,
    borderRadius: 4,
    fontSize: '12px',
    fontWeight: 600,
    color: 'rgba(0,0,0,.6)',
  },
  postPreviewGrid: {
    display: 'grid',
    gridTemplateColumns: ['1fr', null, 'minmax(0, 0.9fr) minmax(0, 1.1fr)'],
    gap: 4,
    alignItems: 'start',
  },
  postPreviewMedia: {
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#e4eef0',
    border: '1px solid #dbe7ea',
    maxHeight: 460,
  },
  postPreviewImg: {
    display: 'block',
    width: '100%',
    height: 'auto',
    maxHeight: 460,
    objectFit: 'contain',
  },
  postPreviewPlatform: {
    pb: 3,
    mb: 3,
    borderBottom: '1px solid #e3edef',
    '&:last-of-type': { borderBottom: 'none', mb: 0, pb: 0 },
  },
  postPreviewPlatformHead: {
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 2,
    mb: 2,
  },
  postPreviewPlatformTitle: {
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 2,
  },
  postPreviewPlatformName: {
    fontSize: 1,
    fontWeight: 700,
    color: '#006D6D',
    textTransform: 'uppercase',
    letterSpacing: '0.04em',
  },
  postPreviewPlatformSpec: {
    fontSize: 0,
    color: '#7b9196',
    fontWeight: 600,
  },
  postPreviewPlatformBody: {
    alignItems: 'flex-start',
    gap: 3,
    flexWrap: ['wrap', null, 'nowrap'],
  },
  postPreviewPlatformThumb: {
    width: 210,
    minHeight: 140,
    borderRadius: 10,
    overflow: 'hidden',
    backgroundColor: '#e4eef0',
    border: '1px solid #dbe7ea',
    flexShrink: 0,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  postPreviewPlatformImg: {
    display: 'block',
    width: '100%',
    height: 'auto',
    maxHeight: 300,
    objectFit: 'contain',
  },
  postPreviewPlatformEmpty: {
    width: '100%',
    minHeight: 140,
    alignItems: 'center',
    justifyContent: 'center',
    color: '#006D6D',
    fontSize: 2,
  },
  postPreviewPlatformCount: {
    fontSize: 0,
    color: '#7b9196',
  },
  postPreviewCaption: {
    display: 'block',
    fontSize: 0,
    lineHeight: 1.7,
    color: '#16343a',
    whiteSpace: 'pre-wrap',
    overflowWrap: 'anywhere',
  },
  queueTop: {
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 2,
    mb: 1,
  },
  queueTitleWrap: {
    alignItems: 'center',
    gap: 2,
  },
  dueBadge: {
    px: 2,
    py: '2px',
    borderRadius: 12,
    backgroundColor: '#006D6D',
    color: '#fff',
    fontSize: 0,
    fontWeight: 700,
  },
  queueTime: {
    fontSize: 0,
    color: '#5d7a80',
    fontWeight: 600,
  },
  queueTitle: {
    display: 'block',
    fontSize: 1,
    fontWeight: 700,
    color: '#0f2a2e',
    lineHeight: 1.45,
    mb: 1,
  },
  queueError: {
    display: 'block',
    fontSize: 0,
    color: '#b43737',
    lineHeight: 1.5,
    mb: 1,
  },
  queueActions: {
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 2,
    mt: 2,
  },
};
