/** @jsx jsx */
import { useEffect, useRef, useState } from 'react';
import { jsx, Box, Flex, Grid, Heading, Text } from 'theme-ui';
import {
  FaRss,
  FaPlus,
  FaMagic,
  FaClock,
  FaCheck,
  FaExclamationTriangle,
  FaImage,
  FaNewspaper,
  FaSave,
  FaLink,
  FaSyncAlt,
  FaTrashAlt,
  FaExternalLinkAlt,
  FaCheckCircle,
  FaTimesCircle,
  FaPaperPlane,
  FaRedo,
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
const PLATFORM_LABELS = {
  instagram: 'Instagram',
  threads: 'Threads',
  linkedin: 'LinkedIn',
};
const CHAR_LIMITS = {
  instagram: 2200,
  threads: 500,
  linkedin: 3000,
};
const STATUS_META = {
  draft: { label: 'Draft' },
  approved: { label: 'Approved' },
  scheduled: { label: 'Scheduled' },
  published: { label: 'Published' },
  partial: { label: 'Partial' },
  failed: { label: 'Failed' },
};
const LANGUAGE_OPTIONS = [
  { value: 'en', label: 'English' },
  { value: 'zh-Hant', label: '繁體中文（香港）' },
  { value: 'zh-CN', label: '简体中文' },
];

function editorFromDraft(draft) {
  const captions = draft.captions || {};
  const languages = draft.languages || {};
  const platforms = draft.platforms || {};
  return {
    captions: {
      instagram: captions.instagram || '',
      threads: captions.threads || '',
      linkedin: captions.linkedin || '',
    },
    languages: {
      instagram: languages.instagram || 'en',
      threads: 'zh-Hant',
      linkedin: languages.linkedin || 'en',
    },
    platforms: {
      instagram: platforms.instagram !== false,
      threads: platforms.threads !== false,
      linkedin: platforms.linkedin !== false,
    },
    imageCopy: {
      kicker: (draft.imageCopy && draft.imageCopy.kicker) || '',
      headline: (draft.imageCopy && draft.imageCopy.headline) || '',
      serviceLine:
        (draft.imageCopy && draft.imageCopy.serviceLine) || '香港網站・App・系統開發',
      threadsPrompt: (draft.imageCopy && draft.imageCopy.threadsPrompt) || '',
      topicIcon: (draft.imageCopy && draft.imageCopy.topicIcon) || 'general',
      theme: (draft.imageCopy && draft.imageCopy.theme) || 'insight',
      focalPoint: (draft.imageCopy && draft.imageCopy.focalPoint) || '',
    },
    imageCopyEn: {
      kicker: (draft.imageCopyEn && draft.imageCopyEn.kicker) || '',
      headline: (draft.imageCopyEn && draft.imageCopyEn.headline) || '',
    },
    platformSourceImages: {
      instagram:
        (draft.platformSourceImages && draft.platformSourceImages.instagram) || '',
      threads: (draft.platformSourceImages && draft.platformSourceImages.threads) || '',
      linkedin:
        (draft.platformSourceImages && draft.platformSourceImages.linkedin) || '',
    },
    imageUrl: draft.imageUrl || '',
    articleImageUrl: draft.articleImageUrl || '',
  };
}

function toDateTimeLocal(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  const pad = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(
    date.getHours()
  )}:${pad(date.getMinutes())}`;
}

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

function hostFromUrl(value) {
  try {
    return new URL(value).hostname.replace(/^www\./, '');
  } catch (err) {
    return '';
  }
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

const IMAGE_SPEC_LABELS = {
  instagram: '1080×1350 (4:5)',
  threads: '1080×1080 (square)',
  linkedin: '1200×627 (landscape)',
};

const TOPIC_ICON_OPTIONS = [
  { value: 'ai', label: 'AI / 人工智能' },
  { value: 'mobile', label: 'Mobile / App' },
  { value: 'web', label: 'Web / 網站' },
  { value: 'cloud', label: 'Cloud / 雲端' },
  { value: 'ecommerce', label: 'E-commerce / 電商' },
  { value: 'security', label: 'Security / 安全' },
  { value: 'data', label: 'Data / 數據' },
  { value: 'iot', label: 'IoT / 物聯網' },
  { value: 'community', label: 'Community / 社群' },
  { value: 'general', label: 'General / 一般' },
];

const THEME_OPTIONS = [
  { value: 'project', label: 'Project / Case (Mon) — PROJECT INSIGHT • 項目洞察' },
  { value: 'insight', label: 'Tech Insight (Wed) — TECH INSIGHT • 科技洞察' },
  { value: 'tip', label: 'Practical Tip (Fri) — PRACTICAL TIP • 實用貼士' },
];

const THEME_KICKERS = {
  project: 'PROJECT INSIGHT • 項目洞察',
  insight: 'TECH INSIGHT • 科技洞察',
  tip: 'PRACTICAL TIP • 實用貼士',
};

const THEME_KICKERS_EN = {
  project: 'PROJECT INSIGHT',
  insight: 'TECH INSIGHT',
  tip: 'PRACTICAL TIP',
};

const DEFAULT_IMAGE_SERVICE_LINE = '香港網站・App・系統開發';

function visibleHeadlineChars(value) {
  return Array.from(String(value || '')).filter(
    (ch) => !/[\s，。、！？：；,.!?:;·\-—…「」『』（）()"“”'‘’]/.test(ch)
  ).length;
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

function DraftPreview({ draft, captions, platforms, imageUrls, label }) {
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
          </Box>
        );
      })}
      </Box>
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
  const [editor, setEditor] = useState(null);
  const [scheduleInput, setScheduleInput] = useState('');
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
  const [editorPreviewOpen, setEditorPreviewOpen] = useState(true);
  const [queuePreviewId, setQueuePreviewId] = useState('');
  const [imagePreviewPlatform, setImagePreviewPlatform] = useState('instagram');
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
      const first = drafts[0];
      setSelectedDraftId(first.id);
      setEditor(editorFromDraft(first));
      setScheduleInput(toDateTimeLocal(first.scheduledAt));
    } else {
      setSelectedDraftId('');
      setEditor(null);
      setScheduleInput('');
    }
  }, [content, selectedDraftId]);

  const syncEditorFromDraft = (draft) => {
    if (!draft) return;
    setEditor(editorFromDraft(draft));
    setScheduleInput(toDateTimeLocal(draft.scheduledAt));
  };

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
  const mediaOptions = (status && status.media) || [];
  const connections = (status && status.connections) || {};
  const selectedDraft = drafts.find((draft) => draft.id === selectedDraftId) || null;
  const locked = Boolean(selectedDraft && selectedDraft.status === 'published');

  const editorSnapshot = () => {
    if (!editor) return '';
    return JSON.stringify({
      captions: {
        instagram: editor.captions.instagram || '',
        threads: editor.captions.threads || '',
        linkedin: editor.captions.linkedin || '',
      },
      languages: {
        instagram: editor.languages.instagram || 'en',
        threads: 'zh-Hant',
        linkedin: editor.languages.linkedin || 'en',
      },
      platforms: {
        instagram: editor.platforms.instagram !== false,
        threads: editor.platforms.threads !== false,
        linkedin: editor.platforms.linkedin !== false,
      },
      imageCopy: {
        kicker: (editor.imageCopy && editor.imageCopy.kicker) || '',
        headline: (editor.imageCopy && editor.imageCopy.headline) || '',
        serviceLine: (editor.imageCopy && editor.imageCopy.serviceLine) || '',
        threadsPrompt: (editor.imageCopy && editor.imageCopy.threadsPrompt) || '',
        topicIcon: (editor.imageCopy && editor.imageCopy.topicIcon) || 'general',
        theme: (editor.imageCopy && editor.imageCopy.theme) || 'insight',
        focalPoint: (editor.imageCopy && editor.imageCopy.focalPoint) || '',
      },
      imageCopyEn: {
        kicker: (editor.imageCopyEn && editor.imageCopyEn.kicker) || '',
        headline: (editor.imageCopyEn && editor.imageCopyEn.headline) || '',
      },
      platformSourceImages: {
        instagram:
          (editor.platformSourceImages && editor.platformSourceImages.instagram) || '',
        threads: (editor.platformSourceImages && editor.platformSourceImages.threads) || '',
        linkedin:
          (editor.platformSourceImages && editor.platformSourceImages.linkedin) || '',
      },
      imageUrl: editor.imageUrl || '',
      articleImageUrl: editor.articleImageUrl || '',
    });
  };
  const serverSnapshot = () => {
    if (!selectedDraft) return '';
    return JSON.stringify(editorFromDraft(selectedDraft));
  };
  const dirty = Boolean(selectedDraft && editor && editorSnapshot() !== serverSnapshot());

  const updateEditor = (updater) => {
    setEditor((current) => {
      if (!current) return current;
      return typeof updater === 'function' ? updater(current) : { ...current, ...updater };
    });
  };

  const updateCaption = (platform, value) => {
    updateEditor((current) => ({
      ...current,
      captions: { ...current.captions, [platform]: value },
    }));
  };

  const updateLanguage = (platform, value) => {
    updateEditor((current) => ({
      ...current,
      languages: { ...current.languages, [platform]: value },
    }));
  };

  const togglePlatform = (platform) => {
    updateEditor((current) => ({
      ...current,
      platforms: {
        ...current.platforms,
        [platform]: !current.platforms[platform],
      },
    }));
  };

  const editorPatch = () => {
    if (!editor) return {};
    return {
      captions: { ...editor.captions },
      languages: { ...editor.languages, threads: 'zh-Hant' },
      platforms: { ...editor.platforms },
      imageCopy: { ...(editor.imageCopy || {}) },
      imageCopyEn: { ...(editor.imageCopyEn || {}) },
      platformSourceImages: { ...(editor.platformSourceImages || {}) },
      imageUrl: editor.imageUrl || '',
      articleImageUrl: editor.articleImageUrl || '',
    };
  };

  const updateImageCopy = (key, value) => {
    updateEditor((current) => ({
      ...current,
      imageCopy: { ...(current.imageCopy || {}), [key]: value },
    }));
  };

  const updateImageCopyEn = (key, value) => {
    updateEditor((current) => ({
      ...current,
      imageCopyEn: { ...(current.imageCopyEn || {}), [key]: value },
    }));
  };

  const selectDraft = (draft) => {
    if (!draft) return;
    setSelectedDraftId(draft.id);
    syncEditorFromDraft(draft);
    setEditorPreviewOpen(true);
    setNotice(null);
  };

  const saveSelected = async (extraPatch, busyKey) => {
    if (!selectedDraft) return null;
    const patch = { ...editorPatch(), ...(extraPatch || {}) };
    const data = await callContent(
      'update-draft',
      { id: selectedDraft.id, patch },
      busyKey || 'save'
    );
    if (data && data.draft) {
      syncEditorFromDraft(data.draft);
    }
    return data;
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
    syncEditorFromDraft(data.draft);
    setTab('drafts');
    setNotice({
      type: 'ok',
      text: data.existing
        ? 'Opened the existing draft for this source item.'
        : 'Draft created. Rewrite with DeepSeek or edit the captions, then approve it.',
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
    syncEditorFromDraft(data.draft);
    setNotice({ type: 'ok', text: 'Manual draft created.' });
  };

  const rewriteSelected = async () => {
    if (!selectedDraft) return;
    if (locked) return;
    setBusy('rewrite');
    setNotice(null);
    try {
      // Save current language/platform settings first so the AI uses them.
      const saveRes = await fetch('/api/console/content', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'update-draft',
          id: selectedDraft.id,
          patch: editorPatch(),
        }),
      });
      const saveData = await saveRes.json();
      if (!saveRes.ok || !saveData.ok) {
        throw new Error(saveData.message || 'Could not save draft before rewrite');
      }
      if (saveData.state) acceptState(saveData.state);

      const res = await fetch('/api/console/content', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'rewrite', id: selectedDraft.id }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.message || 'DeepSeek rewrite failed');
      if (data.state) acceptState(data.state);
      if (data.draft) syncEditorFromDraft(data.draft);
      setNotice({
        type: 'ok',
        text: `DeepSeek (${data.model || 'model'}) wrote Instagram, LinkedIn and Traditional Chinese Threads captions. Review every line, then approve the draft.`,
      });
    } catch (err) {
      setNotice({ type: 'err', text: (err && err.message) || 'DeepSeek rewrite failed' });
    } finally {
      setBusy('');
    }
  };

  const composeSelected = async () => {
    if (!selectedDraft || locked) return;
    setBusy('compose');
    setNotice(null);
    try {
      const saveRes = await fetch('/api/console/content', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'update-draft',
          id: selectedDraft.id,
          patch: editorPatch(),
        }),
      });
      const saveData = await saveRes.json();
      if (!saveRes.ok || !saveData.ok) {
        throw new Error(saveData.message || 'Could not save draft before image compose');
      }
      if (saveData.state) acceptState(saveData.state);

      const res = await fetch('/api/console/content', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'compose-image', id: selectedDraft.id }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.message || 'Image compose failed');
      if (data.state) acceptState(data.state);
      if (data.draft) syncEditorFromDraft(data.draft);
      const previewCount = data.previewUrls
        ? PLATFORM_ORDER.filter((platform) => data.previewUrls[platform]).length
        : data.previewUrl
        ? 1
        : 0;
      if (data.warning) {
        setNotice({ type: 'info', text: `Local previews generated with notes: ${data.warning}` });
      } else {
        setNotice({
          type: 'ok',
          text: `Generated ${previewCount} local platform previews (IG 1080×1350, Threads 1080×1080, LinkedIn 1200×627). Nothing is uploaded to CDN yet — images upload only when the post is published.`,
        });
      }
    } catch (err) {
      setNotice({ type: 'err', text: (err && err.message) || 'Image compose failed' });
    } finally {
      setBusy('');
    }
  };

  const saveDraftOnly = async () => {
    const data = await saveSelected({}, 'save');
    if (data) {
      setNotice({
        type: 'ok',
        text: data.draft.approved
          ? 'Draft saved.'
          : 'Draft saved. Review the content and approve it when ready.',
      });
    }
  };

  const approveSelected = async () => {
    const data = await saveSelected({ approved: true }, 'approve');
    if (data) {
      setNotice({ type: 'ok', text: 'Draft approved. You can schedule it or publish now.' });
    }
  };

  const revokeApproval = async () => {
    if (!selectedDraft) return;
    const data = await callContent(
      'update-draft',
      { id: selectedDraft.id, patch: { approved: false } },
      'approve'
    );
    if (data) {
      syncEditorFromDraft(data.draft);
      setNotice({ type: 'ok', text: 'Approval revoked and schedule cleared.' });
    }
  };

  const scheduleSelected = async () => {
    if (!selectedDraft) return;
    if (!scheduleInput) {
      setNotice({ type: 'err', text: 'Choose a date and time to schedule this draft.' });
      return;
    }
    const date = new Date(scheduleInput);
    if (Number.isNaN(date.getTime())) {
      setNotice({ type: 'err', text: 'Invalid schedule date/time.' });
      return;
    }
    const data = await saveSelected(
      { approved: true, scheduledAt: date.toISOString() },
      'schedule'
    );
    if (data) {
      setNotice({
        type: 'ok',
        text: `Draft approved and scheduled for ${formatDateTime(data.draft.scheduledAt)}. The worker will publish it when due.`,
      });
    }
  };

  const clearSchedule = async () => {
    if (!selectedDraft) return;
    const data = await callContent(
      'update-draft',
      { id: selectedDraft.id, patch: { scheduledAt: null } },
      'schedule'
    );
    if (data) {
      syncEditorFromDraft(data.draft);
      setNotice({ type: 'ok', text: 'Schedule cleared. Draft stays approved for manual publish.' });
    }
  };

  const publishSelected = async () => {
    if (!selectedDraft) return;
    if (dirty) {
      const saved = await saveSelected({}, 'save');
      if (saved) {
        setNotice({
          type: 'err',
          text: 'Saved your edits — changes reset approval. Review and approve the draft again before publishing.',
        });
      }
      return;
    }
    if (!selectedDraft.approved) {
      setNotice({ type: 'err', text: 'Approve the draft before publishing.' });
      return;
    }
    const selectedPlatforms = PLATFORM_ORDER.filter(
      (platform) => editor && editor.platforms[platform]
    );
    if (!selectedPlatforms.length) {
      setNotice({ type: 'err', text: 'Enable at least one platform.' });
      return;
    }
    const data = await callContent(
      'publish',
      { id: selectedDraft.id, platforms: selectedPlatforms },
      'publish'
    );
    if (!data) return;
    if (data.draft) syncEditorFromDraft(data.draft);
    if (data.draft && data.draft.status === 'published') {
      const links = (data.results || [])
        .filter((result) => result.ok && result.permalink)
        .map((result) => `${result.label}: ${result.permalink}`)
        .join(' · ');
      setNotice({
        type: 'ok',
        text: links
          ? `Published. ${links}`
          : 'Published successfully. Local history was updated.',
      });
    } else if (data.draft && data.draft.status === 'partial') {
      setNotice({
        type: 'err',
        text: 'Some platforms published and some failed — see the platform results below. Retry failed platforms without re-posting the successful ones.',
      });
    } else {
      setNotice({
        type: 'err',
        text: 'Publish failed — see the platform results below for the exact error.',
      });
    }
    if (onStatusRefresh) onStatusRefresh();
  };

  const deleteSelected = async () => {
    if (!selectedDraft) return;
    if (
      typeof window !== 'undefined' &&
      !window.confirm('Delete this local draft and its generated image? Published posts are not affected.')
    ) {
      return;
    }
    const data = await callContent('delete-draft', { id: selectedDraft.id }, 'delete');
    if (data) {
      const remaining = (data.state && data.state.drafts) || [];
      if (remaining.length) {
        setSelectedDraftId(remaining[0].id);
        syncEditorFromDraft(remaining[0]);
      } else {
        setSelectedDraftId('');
        setEditor(null);
        setScheduleInput('');
      }
      setNotice({ type: 'ok', text: 'Local draft deleted.' });
    }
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
      if (data.draft && draft.id === selectedDraftId) syncEditorFromDraft(data.draft);
      if (data.draft && data.draft.status === 'published') {
        setNotice({ type: 'ok', text: `Published “${draft.source && draft.source.title}”.` });
      } else {
        setNotice({
          type: 'err',
          text: `“${draft.source && draft.source.title}” finished with issues — open the draft to inspect platform errors.`,
        });
      }
      if (onStatusRefresh) onStatusRefresh();
    } catch (err) {
      setNotice({ type: 'err', text: (err && err.message) || 'Publish failed' });
    } finally {
      setQueueBusy('');
    }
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

  const renderImageSection = () => {
    if (!selectedDraft || !editor) return null;
    const platformImages = selectedDraft.platformImages || {};
    const candidates = selectedDraft.imageCandidates || [];
    const articleChanged = (editor.articleImageUrl || '') !== (selectedDraft.articleImageUrl || '');
    const sourceFor = (platform) =>
      (editor.platformSourceImages && editor.platformSourceImages[platform]) ||
      editor.articleImageUrl ||
      '';
    const sourceForPlatform = sourceFor(imagePreviewPlatform);
    const activeImage = platformImages[imagePreviewPlatform] || null;
    const generatedSource = activeImage && activeImage.sourceUrl ? activeImage.sourceUrl : '';
    const sourceChanged = Boolean(
      !activeImage || (sourceForPlatform || '') !== (generatedSource || '')
    );
    const previewFor = (platform) => {
      if (editor.imageUrl) return editor.imageUrl;
      const image = platformImages[platform];
      const platformSource = sourceFor(platform);
      if (platform === imagePreviewPlatform && sourceChanged) return platformSource || '';
      if (image && (image.file || image.url)) return draftPreviewImageUrl(selectedDraft, platform);
      if (articleChanged) return editor.articleImageUrl || platformSource;
      return platformSource || draftPreviewImageUrl(selectedDraft, platform);
    };
    const previewSrc = previewFor(imagePreviewPlatform);
    const generatedCount = PLATFORM_ORDER.filter(
      (platform) => platformImages[platform] && (platformImages[platform].file || platformImages[platform].url)
    ).length;
    return (
      <Box sx={styles.editorSection}>
        <Flex sx={styles.sectionHead}>
          <Box>
            <Text sx={styles.sectionLabel}>
              <FaImage /> Platform images ({generatedCount}/3 generated)
            </Text>
            <Text as="p" sx={styles.hintTight}>
              HTML/CSS template rendered with headless Chromium at exact platform size (IG 1080×1350, Threads
              1080×1080, LinkedIn 1200×627) — Noto Sans TC, weekday theme backdrop (Mon project / Wed insight
              / Fri tip), yellow accent + standalone we2Tech icon logo + white headline. we2tech.pro images
              render full-bleed with the title on the image; external article images stay in a rounded card.
              Chinese image copy is used on Threads, English image copy on Instagram &amp; LinkedIn.
              Generating makes local JPG previews only — images upload to CDN only at publish time.
            </Text>
          </Box>
          <button
            type="button"
            sx={styles.ghostBtn}
            onClick={composeSelected}
            disabled={locked || busy === 'compose'}>
            <FaImage /> {busy === 'compose' ? 'Generating previews…' : 'Generate 3 preview images'}
          </button>
        </Flex>

        <Flex sx={styles.imagePlatformTabs}>
          {PLATFORM_ORDER.map((platform) => {
            const image = platformImages[platform];
            const ready = Boolean(image && (image.file || image.url));
            const active = imagePreviewPlatform === platform;
            return (
              <button
                key={platform}
                type="button"
                sx={active ? styles.imagePlatformTabOn : styles.imagePlatformTabOff}
                onClick={() => setImagePreviewPlatform(platform)}>
                <span>{PLATFORM_LABELS[platform]}</span>
                <span sx={styles.imagePlatformTabMeta}>
                  {IMAGE_SPEC_LABELS[platform]} {ready ? '· ✓' : ''}
                </span>
              </button>
            );
          })}
        </Flex>

        <Box sx={styles.candidateBox}>
          <Text sx={styles.candidateTitle}>
            Related images{candidates.length ? ` (${candidates.length})` : ''} — click to set the source
            for <strong>{PLATFORM_LABELS[imagePreviewPlatform]}</strong>
          </Text>
          {candidates.length ? (
            <Box>
              <Flex sx={styles.candidateList}>
                {candidates.slice(0, 4).map((candidate) => {
                  const active = (sourceForPlatform || '').trim() === candidate.url;
                  const usedBy = PLATFORM_ORDER.filter(
                    (platform) => (sourceFor(platform) || '').trim() === candidate.url
                  );
                  return (
                    <Box
                      key={candidate.url}
                      as="button"
                      type="button"
                      disabled={locked}
                      onClick={() =>
                        updateEditor((current) => ({
                          ...current,
                          platformSourceImages: {
                            ...(current.platformSourceImages || {}),
                            [imagePreviewPlatform]: candidate.url,
                          },
                        }))
                      }
                      sx={active ? styles.candidateCardOn : styles.candidateCardOff}>
                      <Box sx={styles.candidateThumbWrap}>
                        <img
                          src={candidate.url}
                          alt={candidate.alt || 'Related image candidate'}
                          sx={styles.candidateThumb}
                        />
                      </Box>
                      <Text sx={styles.candidateMeta}>
                        {candidate.width}×{candidate.height} · {candidate.source}
                        {active ? ' · selected' : ''}
                      </Text>
                      {usedBy.length ? (
                        <Text sx={styles.candidateUsed}>
                          Used in: {usedBy.map((p) => PLATFORM_LABELS[p]).join(', ')}
                        </Text>
                      ) : null}
                      {candidate.alt ? (
                        <Text sx={styles.candidateAlt}>{candidate.alt}</Text>
                      ) : null}
                    </Box>
                  );
                })}
              </Flex>
              <Flex sx={styles.candidateActions}>
                <button
                  type="button"
                  sx={styles.ghostSmall}
                  disabled={locked || !sourceForPlatform}
                  onClick={() =>
                    updateEditor((current) => ({
                      ...current,
                      platformSourceImages: {
                        instagram: sourceForPlatform,
                        threads: sourceForPlatform,
                        linkedin: sourceForPlatform,
                      },
                    }))
                  }>
                  Use current image for all 3 platforms
                </button>
              </Flex>
            </Box>
          ) : (
            <Text sx={styles.hintTight}>
              No suitable article image candidate found — Compose will use a pure brand text card, or paste
              an image URL below.
            </Text>
          )}
        </Box>

        <Grid sx={styles.imageGrid}>
          <Box>
            <Box sx={styles.previewBox}>
              {previewSrc ? (
                <img
                  src={previewSrc}
                  alt={`${PLATFORM_LABELS[imagePreviewPlatform]} draft image preview`}
                  sx={styles.previewImg}
                />
              ) : (
                <Flex sx={styles.previewEmpty}>
                  <Text>No article image yet — paste an image URL below.</Text>
                </Flex>
              )}
            </Box>
            <Text sx={styles.imagePreviewMeta}>
              {PLATFORM_LABELS[imagePreviewPlatform]} · {IMAGE_SPEC_LABELS[imagePreviewPlatform]} ·{' '}
              {editor.imageUrl
                ? 'using public image override'
                : activeImage && activeImage.url
                ? 'preview ready + already on CDN'
                : sourceChanged
                ? 'source changed — click Generate 3 preview images'
                : activeImage && activeImage.file
                ? 'local preview only — uploads to CDN at publish'
                : 'not generated yet'}
            </Text>
          </Box>
          <Box sx={{ minWidth: 0 }}>
            <Text sx={styles.label}>Default article image URL (fallback for platforms without override)</Text>
            <Box
              as="input"
              value={editor.articleImageUrl || ''}
              onChange={(e) =>
                updateEditor((current) => ({
                  ...current,
                  articleImageUrl: e.target.value,
                  platformSourceImages: { instagram: '', threads: '', linkedin: '' },
                }))
              }
              disabled={locked}
              placeholder="https://..."
              sx={styles.input}
            />
            <Text sx={styles.label}>Override public image URL (optional — replaces all 3 platform images)</Text>
            <Box
              as="input"
              value={editor.imageUrl || ''}
              onChange={(e) => updateEditor({ imageUrl: e.target.value })}
              disabled={locked}
              placeholder="Leave blank to use the branded per-platform images"
              sx={styles.input}
            />
            <select
              value=""
              disabled={locked}
              onChange={(e) => {
                if (e.target.value) updateEditor({ imageUrl: e.target.value });
              }}
              sx={styles.select}>
              <option value="">Or choose a we2Tech site image…</option>
              {mediaOptions.map((item) => (
                <option key={item.url} value={item.url}>
                  {item.label}
                </option>
              ))}
            </select>
            <Box sx={styles.imagePublicLinks}>
              {PLATFORM_ORDER.map((platform) => {
                const image = platformImages[platform];
                if (!image || !image.url) return null;
                return (
                  <a
                    key={platform}
                    href={image.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    sx={styles.inlineLink}>
                    {PLATFORM_LABELS[platform]} CDN image <FaExternalLinkAlt />
                  </a>
                );
              })}
              <Text sx={styles.hintTight}>
                CDN upload only happens when the post is actually published; local previews never call
                Cloudinary.
              </Text>
            </Box>
          </Box>
        </Grid>

        <Box sx={styles.imageCopyBox}>
          <Text sx={styles.imageCopyTitle}>
            Image copy & theme (HTML/CSS template → Chromium render)
          </Text>
          <Grid sx={styles.imageCopyGrid}>
            <Box>
              <Text sx={styles.sublabel}>Weekday theme & kicker</Text>
              <select
                value={(editor.imageCopy && editor.imageCopy.theme) || 'insight'}
                disabled={locked}
                onChange={(e) => {
                  const nextTheme = e.target.value;
                  updateEditor((current) => {
                    const copy = current.imageCopy || {};
                    const enCopy = current.imageCopyEn || {};
                    const currentKicker = copy.kicker || '';
                    const currentEnKicker = enCopy.kicker || '';
                    const isThemeKicker = Object.keys(THEME_KICKERS).some(
                      (key) => THEME_KICKERS[key] === currentKicker
                    );
                    const isThemeKickerEn = Object.keys(THEME_KICKERS_EN).some(
                      (key) => THEME_KICKERS_EN[key] === currentEnKicker
                    );
                    return {
                      ...current,
                      imageCopy: {
                        ...copy,
                        theme: nextTheme,
                        kicker: !currentKicker || isThemeKicker ? THEME_KICKERS[nextTheme] : currentKicker,
                      },
                      imageCopyEn: {
                        ...enCopy,
                        kicker:
                          !currentEnKicker || isThemeKickerEn
                            ? THEME_KICKERS_EN[nextTheme]
                            : currentEnKicker,
                      },
                    };
                  });
                }}
                sx={styles.select}>
                {THEME_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </Box>
            <Box>
              <Text sx={styles.sublabel}>Kicker — Threads image (Traditional Chinese)</Text>
              <Box
                as="input"
                value={(editor.imageCopy && editor.imageCopy.kicker) || ''}
                onChange={(e) => updateImageCopy('kicker', e.target.value)}
                disabled={locked}
                placeholder="PROJECT INSIGHT • 項目洞察"
                sx={styles.input}
              />
            </Box>
          </Grid>

          <Text sx={styles.sublabel}>
            Headline — Threads image (Traditional Chinese, 18–28 characters, auto-shrink to 3 lines)
          </Text>
          <Box
            as="textarea"
            rows={2}
            value={(editor.imageCopy && editor.imageCopy.headline) || ''}
            onChange={(e) => updateImageCopy('headline', e.target.value)}
            disabled={locked}
            placeholder="e.g. 香港企業採用 AI 應用程式開發前要諗清楚嘅三件事"
            sx={styles.textarea}
          />
          <Text
            sx={
              visibleHeadlineChars(editor.imageCopy && editor.imageCopy.headline) > 28
                ? styles.counterOver
                : styles.counter
            }>
            {visibleHeadlineChars(editor.imageCopy && editor.imageCopy.headline)} / 28 中文字
            （建議 18–28 字）
          </Text>

          <Grid sx={styles.imageCopyGrid}>
            <Box>
              <Text sx={styles.sublabel}>Kicker — Instagram &amp; LinkedIn image (English)</Text>
              <Box
                as="input"
                value={(editor.imageCopyEn && editor.imageCopyEn.kicker) || ''}
                onChange={(e) => updateImageCopyEn('kicker', e.target.value)}
                disabled={locked}
                placeholder="PROJECT INSIGHT"
                sx={styles.input}
              />
            </Box>
            <Box>
              <Text sx={styles.sublabel}>Headline — Instagram &amp; LinkedIn image (English)</Text>
              <Box
                as="input"
                value={(editor.imageCopyEn && editor.imageCopyEn.headline) || ''}
                onChange={(e) => updateImageCopyEn('headline', e.target.value)}
                disabled={locked}
                placeholder="e.g. What Hong Kong teams should plan before adopting AI"
                sx={styles.input}
              />
              <Text sx={styles.hintTight}>
                {visibleHeadlineChars(editor.imageCopyEn && editor.imageCopyEn.headline)} / 64
                characters — concise, auto-shrinks to 3 lines.
              </Text>
            </Box>
          </Grid>

          <Grid sx={styles.imageCopyGrid}>
            <Box>
              <Text sx={styles.sublabel}>Image focal point override (optional)</Text>
              <Box
                as="input"
                value={(editor.imageCopy && editor.imageCopy.focalPoint) || ''}
                onChange={(e) => updateImageCopy('focalPoint', e.target.value)}
                disabled={locked}
                placeholder="e.g. 50% 35% or top center"
                sx={styles.input}
              />
              <Text sx={styles.hintTight}>
                CSS object-position. Leave blank for platform defaults: IG 50% 50%, Threads 50% 34%,
                LinkedIn 42% 50%.
              </Text>
            </Box>
            <Box>
              <Text sx={styles.sublabel}>Topic icon badge</Text>
              <select
                value={(editor.imageCopy && editor.imageCopy.topicIcon) || 'general'}
                disabled={locked}
                onChange={(e) => updateImageCopy('topicIcon', e.target.value)}
                sx={styles.select}>
                {TOPIC_ICON_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </Box>
          </Grid>
        </Box>
      </Box>
    );
  };

  const selectedPreviewImageUrls = () => {
    const urls = {};
    if (!selectedDraft || !editor) return urls;
    PLATFORM_ORDER.forEach((platform) => {
      const platformSource =
        (editor.platformSourceImages && editor.platformSourceImages[platform]) ||
        editor.articleImageUrl ||
        '';
      const generated = selectedDraft.platformImages && selectedDraft.platformImages[platform];
      const generatedSource = generated && generated.sourceUrl ? generated.sourceUrl : '';
      if (editor.imageUrl) {
        urls[platform] = editor.imageUrl;
      } else if (generatedSource !== platformSource) {
        urls[platform] = platformSource;
      } else if ((editor.articleImageUrl || '') !== (selectedDraft.articleImageUrl || '')) {
        urls[platform] = editor.articleImageUrl || '';
      } else {
        urls[platform] = draftPreviewImageUrl(selectedDraft, platform);
      }
    });
    return urls;
  };

  const renderDraftEditor = () => {
    if (!selectedDraft || !editor) {
      return (
        <Box sx={styles.card}>
          <Text sx={styles.empty}>
            No draft selected. Create one from <strong>Sources</strong> or add a manual draft.
          </Text>
        </Box>
      );
    }

    const results = selectedDraft.results || {};
    const hasResults = PLATFORM_ORDER.some((platform) => results[platform]);
    const isPartialOrFailed =
      selectedDraft.status === 'partial' || selectedDraft.status === 'failed';
    return (
      <Box sx={styles.editorColumn}>
        <Box sx={styles.card}>
          <Flex sx={styles.editorHead}>
            <Box sx={{ minWidth: 0 }}>
              <Flex sx={styles.editorTitleRow}>
                {draftBadge(selectedDraft.status)}
                <Text sx={styles.editorTitle}>
                  {selectedDraft.source && selectedDraft.source.title
                    ? selectedDraft.source.title
                    : 'Untitled draft'}
                </Text>
              </Flex>
              <Text sx={styles.editorSourceLine}>
                {selectedDraft.source && selectedDraft.source.publisher
                  ? selectedDraft.source.publisher
                  : 'Unknown source'}
                {selectedDraft.source && selectedDraft.source.publishedAt
                  ? ` · ${formatShortDate(selectedDraft.source.publishedAt)}`
                  : ''}
                {' · '}
                {selectedDraft.source && selectedDraft.source.url ? (
                  <a
                    href={selectedDraft.source.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    sx={styles.inlineLink}>
                    {hostFromUrl(selectedDraft.source.url) || 'Source link'} <FaExternalLinkAlt />
                  </a>
                ) : (
                  'Manual draft (no source link)'
                )}
              </Text>
              {locked ? (
                <Text sx={styles.lockedNote}>
                  <FaCheckCircle /> Published — this draft is locked. Create a new draft to post again.
                </Text>
              ) : null}
              {selectedDraft.scheduledAt && selectedDraft.status === 'scheduled' ? (
                <Text sx={styles.scheduledNote}>
                  <FaClock /> Scheduled for {formatDateTime(selectedDraft.scheduledAt)}
                </Text>
              ) : null}
            </Box>
            <Flex sx={styles.editorHeadActions}>
              <button
                type="button"
                sx={styles.ghostSmall}
                onClick={() => setEditorPreviewOpen((open) => !open)}>
                <FaEye /> {editorPreviewOpen ? 'Hide preview' : 'Preview post'}
              </button>
              {dirty ? <Text sx={styles.dirtyBadge}>Unsaved changes</Text> : null}
              <button
                type="button"
                sx={styles.dangerSmall}
                onClick={deleteSelected}
                disabled={busy === 'delete'}>
                <FaTrashAlt /> Delete draft
              </button>
            </Flex>
          </Flex>

          {renderImageSection()}

          <Box sx={styles.editorSection}>
            <Flex sx={styles.sectionHead}>
              <Box>
                <Text sx={styles.sectionLabel}>
                  <FaMagic /> AI rewrite (optional)
                </Text>
                <Text as="p" sx={styles.hintTight}>
                  DeepSeek writes we2Tech-style captions from the source title, link and summary only. Threads is
                  always written in Traditional Chinese (Hong Kong). AI output never publishes without your
                  approval.
                </Text>
              </Box>
              <button
                type="button"
                sx={styles.aiBtn}
                onClick={rewriteSelected}
                disabled={locked || busy === 'rewrite'}>
                <FaMagic /> {busy === 'rewrite' ? 'Writing captions…' : 'Rewrite with DeepSeek'}
              </button>
            </Flex>
            {selectedDraft.ai && selectedDraft.ai.used ? (
              <Text sx={styles.aiMeta}>
                Generated by {selectedDraft.ai.model} at {formatDateTime(selectedDraft.ai.generatedAt)} —
                approval reset; review every line.
              </Text>
            ) : null}

            <Grid sx={styles.languageGrid}>
              <Box>
                <Text sx={styles.label}>Instagram / LinkedIn caption language</Text>
                <Flex sx={styles.languageRow}>
                  <Box as="label" sx={styles.languageLabel}>
                    <Text as="span" sx={styles.languageName}>
                      Instagram
                    </Text>
                    <select
                      value={editor.languages.instagram}
                      disabled={locked}
                      onChange={(e) => updateLanguage('instagram', e.target.value)}
                      sx={styles.selectSmall}>
                      {LANGUAGE_OPTIONS.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </Box>
                  <Box as="label" sx={styles.languageLabel}>
                    <Text as="span" sx={styles.languageName}>
                      LinkedIn
                    </Text>
                    <select
                      value={editor.languages.linkedin}
                      disabled={locked}
                      onChange={(e) => updateLanguage('linkedin', e.target.value)}
                      sx={styles.selectSmall}>
                      {LANGUAGE_OPTIONS.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </Box>
                  <Box as="label" sx={styles.languageLabel}>
                    <Text as="span" sx={styles.languageName}>
                      Threads
                    </Text>
                    <Box sx={styles.lockedLanguage}>繁體中文（香港）</Box>
                  </Box>
                </Flex>
              </Box>
            </Grid>
          </Box>

          <Box sx={styles.editorSection}>
            <Text sx={styles.sectionLabel}>Captions & platforms</Text>
            {PLATFORM_ORDER.map((platform) => {
              const conn = connections[platform] || {};
              const value = editor.captions[platform] || '';
              const limit = CHAR_LIMITS[platform];
              const over = value.length > limit;
              return (
                <Box
                  key={platform}
                  sx={
                    editor.platforms[platform] ? styles.platformBlockOn : styles.platformBlockOff
                  }>
                  <Flex sx={styles.platformHead}>
                    <Box as="label" sx={styles.platformToggle}>
                      <input
                        type="checkbox"
                        checked={Boolean(editor.platforms[platform])}
                        disabled={locked}
                        onChange={() => togglePlatform(platform)}
                      />
                      <Text as="span" sx={styles.platformName}>
                        {PLATFORM_LABELS[platform]}
                      </Text>
                      {platform === 'threads' ? (
                        <Text as="span" sx={styles.platformTag}>
                          Traditional Chinese
                        </Text>
                      ) : null}
                    </Box>
                    <Box sx={conn.connected ? styles.badge_approved : styles.badge_off}>
                      {conn.connected ? 'Connected' : 'Not connected'}
                    </Box>
                  </Flex>
                  <Box
                    as="textarea"
                    rows={platform === 'linkedin' ? 6 : platform === 'instagram' ? 5 : 3}
                    value={value}
                    readOnly={locked}
                    onChange={(e) => updateCaption(platform, e.target.value)}
                    placeholder={
                      platform === 'threads'
                        ? 'Write a short Traditional Chinese Threads post or click Rewrite with DeepSeek…'
                        : `Write the ${PLATFORM_LABELS[platform]} caption or click Rewrite with DeepSeek…`
                    }
                    sx={styles.textarea}
                  />
                  <Text sx={over ? styles.counterOver : styles.counter}>
                    {value.length} / {limit} characters
                    {over ? ' — too long for this platform' : ''}
                  </Text>
                </Box>
              );
            })}
          </Box>

          {!locked ? (
            <Box sx={styles.editorSection}>
              <Text sx={styles.sectionLabel}>Review, approve & publish</Text>
              <Text as="p" sx={styles.hintTight}>
                Editing captions, image or platform settings resets approval. Approval is required before
                publishing. Scheduling uses the timezone of this browser.
              </Text>
              <Flex sx={styles.saveRow}>
                <button
                  type="button"
                  sx={styles.ghostBtn}
                  onClick={saveDraftOnly}
                  disabled={Boolean(busy)}>
                  <FaSave /> {busy === 'save' ? 'Saving…' : 'Save draft'}
                </button>
                <button
                  type="button"
                  sx={styles.approveBtn}
                  onClick={approveSelected}
                  disabled={Boolean(busy) || (selectedDraft.approved && !dirty)}>
                  <FaCheck />{' '}
                  {busy === 'approve'
                    ? 'Approving…'
                    : selectedDraft.approved && !dirty
                    ? 'Approved'
                    : 'Approve draft'}
                </button>
                {selectedDraft.approved ? (
                  <button
                    type="button"
                    sx={styles.ghostSmall}
                    onClick={revokeApproval}
                    disabled={Boolean(busy)}>
                    Revoke approval
                  </button>
                ) : null}
              </Flex>

              <Box sx={styles.scheduleBox}>
                <Flex sx={styles.scheduleRow}>
                  <Box sx={{ flex: 1, minWidth: 220 }}>
                    <Text sx={styles.label}>Schedule date & time</Text>
                    <Box
                      as="input"
                      type="datetime-local"
                      value={scheduleInput}
                      onChange={(e) => setScheduleInput(e.target.value)}
                      sx={styles.input}
                    />
                  </Box>
                  <Flex sx={styles.scheduleButtons}>
                    <button
                      type="button"
                      sx={styles.primaryBtnSmall}
                      onClick={scheduleSelected}
                      disabled={Boolean(busy) || !scheduleInput}>
                      <FaClock /> {busy === 'schedule' ? 'Scheduling…' : 'Approve & schedule'}
                    </button>
                    {selectedDraft.scheduledAt ? (
                      <button
                        type="button"
                        sx={styles.ghostSmall}
                        onClick={clearSchedule}
                        disabled={Boolean(busy)}>
                        Clear schedule
                      </button>
                    ) : null}
                  </Flex>
                </Flex>
              </Box>

              <Flex sx={styles.publishRow}>
                <button
                  type="button"
                  sx={styles.publishBtn}
                  onClick={publishSelected}
                  disabled={Boolean(busy)}>
                  <FaPaperPlane />{' '}
                  {busy === 'publish'
                    ? 'Publishing…'
                    : isPartialOrFailed
                    ? 'Retry failed platforms'
                    : 'Publish now'}
                </button>
                <Text sx={styles.hint}>
                  Publishes to checked platforms that are connected. Already-published platforms are skipped
                  automatically on retry.
                </Text>
              </Flex>
            </Box>
          ) : null}

          {hasResults ? (
            <Box sx={styles.editorSection}>
              <Text sx={styles.sectionLabel}>Platform results</Text>
              {PLATFORM_ORDER.filter((platform) => results[platform]).map((platform) => {
                const result = results[platform];
                return (
                  <Flex
                    key={platform}
                    sx={result.ok ? styles.resultOk : styles.resultErr}>
                    {result.ok ? <FaCheckCircle /> : <FaTimesCircle />}
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Text sx={styles.resultTitle}>
                        {result.label || PLATFORM_LABELS[platform]}:{' '}
                        {result.ok ? 'Published' : 'Failed'}
                      </Text>
                      <Text sx={styles.resultMeta}>
                        {result.ok
                          ? `ID: ${result.id || '—'}${result.skipped ? ' (already published, skipped)' : ''}`
                          : result.error || 'Unknown error'}
                      </Text>
                    </Box>
                    {result.permalink ? (
                      <a
                        href={result.permalink}
                        target="_blank"
                        rel="noopener noreferrer"
                        sx={styles.inlineLink}>
                        Open <FaExternalLinkAlt />
                      </a>
                    ) : null}
                  </Flex>
                );
              })}
            </Box>
          ) : null}
        </Box>
      </Box>
    );
  };

  const renderDrafts = () => (
    <Box>
      <Box sx={styles.card}>
        <Flex sx={styles.sectionHead}>
          <Box>
            <Heading as="h2" sx={styles.h2}>
              Drafts ({drafts.length})
            </Heading>
            <Text as="p" sx={styles.sub}>
              Edit → approve → schedule or publish. AI output never goes live until you approve it.
            </Text>
          </Box>
          <button
            type="button"
            sx={manualOpen ? styles.ghostBtn : styles.primaryBtn}
            onClick={() => setManualOpen((open) => !open)}>
            <FaPlus /> {manualOpen ? 'Close manual draft' : 'New manual draft'}
          </button>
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

      <Grid sx={styles.draftsLayout}>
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
        {renderDraftEditor()}
      </Grid>

      {editorPreviewOpen && selectedDraft && editor ? (
        <Box sx={{ ...styles.card, mt: 4 }}>
          <Flex sx={styles.sectionHead}>
            <Box>
              <Text sx={styles.sectionLabel}>
                <FaEye /> Social post previews — 3 platforms
              </Text>
              <Text as="p" sx={styles.hintTight}>
                Each platform is shown separately as its own complete post: header, image, full
                caption and action bar. Instagram &amp; LinkedIn use English image copy; Threads
                uses Traditional Chinese.
              </Text>
            </Box>
          </Flex>
          <DraftPreview
            draft={selectedDraft}
            captions={editor.captions}
            platforms={editor.platforms}
            imageUrls={selectedPreviewImageUrls()}
            label={
              selectedDraft.scheduledAt
                ? `Scheduled · ${formatDateTime(selectedDraft.scheduledAt)}`
                : 'Post preview'
            }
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
