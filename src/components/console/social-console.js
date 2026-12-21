/** @jsx jsx */
import { useEffect, useState } from 'react';
import { jsx, Box, Flex, Grid, Heading, Text, Button } from 'theme-ui';
import {
  FaInstagram,
  FaLinkedinIn,
  FaCheckCircle,
  FaTimesCircle,
  FaSyncAlt,
  FaPaperPlane,
  FaTrashAlt,
  FaExternalLinkAlt,
} from 'react-icons/fa';

const PLATFORM_META = {
  instagram: {
    label: 'Instagram',
    icon: <FaInstagram />,
    accountLabel: 'Instagram Business Account ID',
    accountPlaceholder: 'e.g. 17841400000000000',
    help: 'Requires an Instagram Business/Creator account linked to a Facebook Page and instagram_content_publish permission.',
    supportsImageOnly: true,
  },
  threads: {
    label: 'Threads',
    icon: <FaSyncAlt />,
    accountLabel: 'Threads User ID',
    accountPlaceholder: 'e.g. 123456789012345',
    help: 'Requires a Threads long-lived token with threads_basic and threads_content_publish.',
  },
  linkedin: {
    label: 'LinkedIn',
    icon: <FaLinkedinIn />,
    accountLabel: 'Author URN',
    accountPlaceholder: 'urn:li:person:xxxxx or urn:li:organization:xxxxx',
    help: 'Requires a LinkedIn access token with w_member_social or w_organization_social. Share on LinkedIn is supported with optional image upload.',
    supportsRefresh: true,
  },
};

const emptyDraft = {
  instagram: { accountId: '', accessToken: '', expiresAt: '' },
  threads: { accountId: '', accessToken: '', expiresAt: '' },
  linkedin: {
    accountId: '',
    accessToken: '',
    refreshToken: '',
    expiresAt: '',
  },
};

function toDateInput(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toISOString().slice(0, 10);
}

export default function SocialConsole() {
  const [status, setStatus] = useState(null);
  const [drafts, setDrafts] = useState(emptyDraft);
  const [messages, setMessages] = useState({});
  const [busy, setBusy] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [imageUrl, setImageUrl] = useState('');
  const [caption, setCaption] = useState('');
  const [shortText, setShortText] = useState('');
  const [platforms, setPlatforms] = useState({
    instagram: true,
    threads: true,
    linkedin: true,
  });
  const [publishing, setPublishing] = useState(false);
  const [publishResults, setPublishResults] = useState(null);

  const applyStatus = (next) => {
    if (!next) return;
    setStatus(next);
    setDrafts((current) => {
      const updated = { ...current };
      ['instagram', 'threads', 'linkedin'].forEach((platform) => {
        const conn = next.connections && next.connections[platform];
        if (conn && conn.accountId) {
          updated[platform] = {
            ...updated[platform],
            accountId: conn.accountId,
            expiresAt: toDateInput(conn.expiresAt),
          };
        }
      });
      return updated;
    });
  };

  const loadStatus = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/console/status');
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.message || 'Could not load console status');
      applyStatus(data);
    } catch (err) {
      setError(err.message || 'Could not load console status');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStatus();
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const linkedinResult = params.get('linkedin');
      if (linkedinResult === 'connected') {
        setMessages((current) => ({
          ...current,
          linkedin: {
            type: 'ok',
            text: `Connected as ${params.get('account') || 'LinkedIn account'}.`,
          },
        }));
        window.history.replaceState({}, '', '/console');
      } else if (linkedinResult === 'error') {
        setMessages((current) => ({
          ...current,
          linkedin: { type: 'err', text: params.get('message') || 'LinkedIn connection failed' },
        }));
        window.history.replaceState({}, '', '/console');
      }
    }
  }, []);

  const setDraft = (platform, key, value) => {
    setDrafts((current) => ({
      ...current,
      [platform]: { ...current[platform], [key]: value },
    }));
  };

  const connectionRequest = async (platform, action, payload = {}) => {
    setBusy((current) => ({ ...current, [`${platform}-${action}`]: true }));
    setMessages((current) => ({ ...current, [platform]: null }));
    try {
      const res = await fetch('/api/console/connections', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ platform, action, ...payload }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.message || 'Request failed');
      if (data.status) applyStatus(data.status);
      if (action === 'save') {
        setDrafts((current) => ({
          ...current,
          [platform]: { ...current[platform], accessToken: '', refreshToken: '', expiresAt: toDateInput(data.connection && data.connection.expiresAt) },
        }));
        setMessages((current) => ({
          ...current,
          [platform]: { type: 'ok', text: 'Connection saved locally.' },
        }));
      } else if (action === 'clear') {
        setDrafts((current) => ({
          ...current,
          [platform]: { ...emptyDraft[platform] },
        }));
        setMessages((current) => ({
          ...current,
          [platform]: { type: 'ok', text: 'Connection cleared.' },
        }));
      } else if (action === 'test') {
        setMessages((current) => ({
          ...current,
          [platform]: {
            type: 'ok',
            text: `Connected as ${data.test && data.test.label ? data.test.label : 'account'}`,
          },
        }));
      }
    } catch (err) {
      setMessages((current) => ({
        ...current,
        [platform]: { type: 'err', text: err.message || 'Request failed' },
      }));
    } finally {
      setBusy((current) => ({ ...current, [`${platform}-${action}`]: false }));
    }
  };

  const saveConnection = (platform) => {
    const draft = drafts[platform] || {};
    const expires = draft.expiresAt
      ? new Date(`${draft.expiresAt}T23:59:59`).toISOString()
      : null;
    connectionRequest(platform, 'save', {
      accountId: draft.accountId,
      accessToken: draft.accessToken || undefined,
      refreshToken: draft.refreshToken || undefined,
      expiresAt: expires,
    });
  };

  const clearConnection = (platform) => {
    if (typeof window !== 'undefined' && !window.confirm(`Clear ${PLATFORM_META[platform].label} connection?`)) {
      return;
    }
    connectionRequest(platform, 'clear');
  };

  const refreshConnection = async (platform) => {
    setBusy((current) => ({ ...current, [`${platform}-refresh`]: true }));
    setMessages((current) => ({ ...current, [platform]: null }));
    try {
      const res = await fetch('/api/console/refresh', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ platform }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.message || 'Refresh failed');
      if (data.status) applyStatus(data.status);
      setMessages((current) => ({
        ...current,
        [platform]: { type: 'ok', text: 'Token refreshed and saved locally.' },
      }));
    } catch (err) {
      setMessages((current) => ({
        ...current,
        [platform]: { type: 'err', text: err.message || 'Refresh failed' },
      }));
    } finally {
      setBusy((current) => ({ ...current, [`${platform}-refresh`]: false }));
    }
  };

  const togglePlatform = (platform) => {
    setPlatforms((current) => ({ ...current, [platform]: !current[platform] }));
  };

  const publish = async () => {
    const selected = Object.keys(platforms).filter((platform) => platforms[platform]);
    if (!selected.length) {
      setError('Select at least one platform to publish.');
      return;
    }
    setPublishing(true);
    setError('');
    setPublishResults(null);
    try {
      const res = await fetch('/api/console/publish', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          platforms: selected,
          caption,
          shortText,
          imageUrl,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Publish request failed');
      setPublishResults(data.results || []);
      if (data.history) setStatus((current) => ({ ...current, history: data.history }));
    } catch (err) {
      setError(err.message || 'Publish request failed');
    } finally {
      setPublishing(false);
    }
  };

  if (loading) {
    return (
      <Box sx={styles.page}>
        <Box sx={styles.container}>
          <Text sx={styles.loading}>Loading local console…</Text>
        </Box>
      </Box>
    );
  }

  const mediaOptions = (status && status.media) || [];
  const history = (status && status.history) || [];

  return (
    <Box sx={styles.page}>
      <Box sx={styles.container}>
        <Flex sx={styles.header}>
          <Box>
            <Text sx={styles.eyebrow}>Local admin</Text>
            <Heading as="h1" sx={styles.h1}>we2Tech Social Console</Heading>
            <Text as="p" sx={styles.sub}>
              Connect Instagram, Threads and LinkedIn — localhost only. Tokens are saved only in the gitignored
              <code sx={styles.code}>.console-data/social.json</code> file.
            </Text>
          </Box>
          <Flex sx={styles.headerActions}>
            <a href="http://localhost:3000" sx={styles.ghostBtn}>Site ↗</a>
            <button type="button" sx={styles.primarySmall} onClick={loadStatus} disabled={loading}>
              <FaSyncAlt /> Refresh
            </button>
          </Flex>
        </Flex>

        {error ? <Box sx={styles.errorBanner}>{error}</Box> : null}

        <Heading as="h2" sx={styles.h2}>Connections</Heading>
        <Grid sx={styles.connectionGrid}>
          {['instagram', 'threads', 'linkedin'].map((platform) => {
            const meta = PLATFORM_META[platform];
            const conn = (status && status.connections && status.connections[platform]) || {};
            const draft = drafts[platform] || {};
            const message = messages[platform];
            const connected = Boolean(conn.connected);
            return (
              <Box key={platform} sx={styles.card}>
                <Flex sx={styles.cardHeader}>
                  <Flex sx={styles.platformTitle}>
                    <Box sx={styles.platformIcon}>{meta.icon}</Box>
                    <Text sx={styles.platformName}>{meta.label}</Text>
                  </Flex>
                  <Box sx={connected ? styles.badgeOk : styles.badgeOff}>
                    {connected ? 'Connected' : 'Not connected'}
                  </Box>
                </Flex>

                <Text sx={styles.help}>{meta.help}</Text>

                {platform === 'linkedin' && status && status.linkedinOAuth ? (
                  <Box sx={styles.oauthBox}>
                    {status.linkedinOAuth.configured ? (
                      <a href="/api/console/linkedin/start" sx={styles.oauthBtn}>
                        Connect with LinkedIn
                      </a>
                    ) : (
                      <Text sx={styles.hint}>
                        Add LINKEDIN_CLIENT_ID and LINKEDIN_CLIENT_SECRET to .env.local to enable OAuth.
                      </Text>
                    )}
                    <Text sx={styles.oauthRedirect}>
                      Redirect URL: <code>{status.linkedinOAuth.redirectUri}</code>
                    </Text>
                  </Box>
                ) : null}

                {connected ? (
                  <Box sx={styles.connInfo}>
                    <Text sx={styles.connInfoLine}>
                      <strong>Account:</strong> {conn.accountId}
                    </Text>
                    <Text sx={styles.connInfoLine}>
                      <strong>Source:</strong> {conn.source || 'local'}
                      {conn.expiresAt
                        ? ` · Expires: ${toDateInput(conn.expiresAt)}${
                            conn.daysRemaining !== null && conn.daysRemaining !== undefined
                              ? ` (${conn.daysRemaining} days left)`
                              : ''
                          }`
                        : ''}
                    </Text>
                  </Box>
                ) : null}

                <Text sx={styles.label}>{meta.accountLabel}</Text>
                <Box
                  as="input"
                  value={draft.accountId || ''}
                  onChange={(e) => setDraft(platform, 'accountId', e.target.value)}
                  placeholder={meta.accountPlaceholder}
                  sx={styles.input}
                />

                <Text sx={styles.label}>Access token</Text>
                <Box
                  as="textarea"
                  rows={2}
                  value={draft.accessToken || ''}
                  onChange={(e) => setDraft(platform, 'accessToken', e.target.value)}
                  placeholder={connected ? 'Leave blank to keep current token' : 'Paste long-lived access token'}
                  sx={styles.tokenInput}
                />

                {platform === 'linkedin' ? (
                  <Box>
                    <Text sx={styles.label}>Refresh token (optional)</Text>
                    <Box
                      as="textarea"
                      rows={2}
                      value={draft.refreshToken || ''}
                      onChange={(e) => setDraft(platform, 'refreshToken', e.target.value)}
                      placeholder="Optional — required only for the Refresh button"
                      sx={styles.tokenInput}
                    />
                  </Box>
                ) : null}

                <Text sx={styles.label}>Token expiry date (optional)</Text>
                <Box
                  as="input"
                  type="date"
                  value={draft.expiresAt || ''}
                  onChange={(e) => setDraft(platform, 'expiresAt', e.target.value)}
                  sx={styles.input}
                />

                <Flex sx={styles.cardActions}>
                  <button
                    type="button"
                    sx={styles.primarySmall}
                    onClick={() => saveConnection(platform)}
                    disabled={busy[`${platform}-save`]}>
                    {busy[`${platform}-save`] ? 'Saving…' : 'Save'}
                  </button>
                  <button
                    type="button"
                    sx={styles.ghostSmall}
                    onClick={() => connectionRequest(platform, 'test')}
                    disabled={busy[`${platform}-test`] || !connected}>
                    {busy[`${platform}-test`] ? 'Testing…' : 'Test'}
                  </button>
                  {platform !== 'linkedin' || conn.refreshTokenConfigured ? (
                    <button
                      type="button"
                      sx={styles.ghostSmall}
                      onClick={() => refreshConnection(platform)}
                      disabled={busy[`${platform}-refresh`] || !connected}>
                      {busy[`${platform}-refresh`] ? 'Refreshing…' : 'Refresh token'}
                    </button>
                  ) : null}
                  {connected ? (
                    <button
                      type="button"
                      sx={styles.dangerSmall}
                      onClick={() => clearConnection(platform)}
                      disabled={busy[`${platform}-clear`]}>
                      <FaTrashAlt /> Clear
                    </button>
                  ) : null}
                </Flex>

                {message ? (
                  <Text sx={message.type === 'ok' ? styles.msgOk : styles.msgErr}>
                    {message.type === 'ok' ? <FaCheckCircle /> : <FaTimesCircle />} {message.text}
                  </Text>
                ) : null}
              </Box>
            );
          })}
        </Grid>

        <Heading as="h2" sx={styles.h2}>Publish a post</Heading>
        <Box sx={styles.card}>
          <Flex sx={styles.composerGrid}>
            <Box sx={styles.composerLeft}>
              <Text sx={styles.label}>Image</Text>
              <select
                value=""
                onChange={(e) => {
                  if (e.target.value) setImageUrl(e.target.value);
                }}
                sx={styles.input}>
                <option value="">Choose a local media file…</option>
                {mediaOptions.map((item) => (
                  <option key={item.url} value={item.url}>
                    {item.label}
                  </option>
                ))}
              </select>
              <Box
                as="input"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="https://we2tech.pro/images/..."
                sx={styles.input}
              />
              <Text as="p" sx={styles.hint}>
                Instagram requires a public HTTPS image URL. Local paths will work only if they are publicly reachable.
                Image is optional for Threads and LinkedIn.
              </Text>
              {imageUrl ? (
                <Box sx={styles.previewBox}>
                  <img src={imageUrl} alt="Post preview" sx={styles.previewImg} />
                </Box>
              ) : null}
            </Box>

            <Box sx={styles.composerRight}>
              <Text sx={styles.label}>Instagram caption</Text>
              <Box
                as="textarea"
                rows={5}
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                placeholder="Write your caption / post text…"
                sx={styles.textarea}
              />
              <Text sx={styles.counter}>{caption.length} characters</Text>
              <Text sx={styles.label}>Short text for Threads / LinkedIn (optional)</Text>
              <Box
                as="textarea"
                rows={4}
                value={shortText}
                onChange={(e) => setShortText(e.target.value)}
                placeholder="Leave blank to reuse the caption"
                sx={styles.textarea}
              />
            </Box>
          </Flex>

          <Text sx={styles.label}>Publish to</Text>
          <Flex sx={styles.platformChecks}>
            {['instagram', 'threads', 'linkedin'].map((platform) => {
              const conn =
                (status && status.connections && status.connections[platform]) || {};
              return (
                <Box
                  as="label"
                  key={platform}
                  sx={styles.checkLabel}>
                  <input
                    type="checkbox"
                    checked={platforms[platform]}
                    onChange={() => togglePlatform(platform)}
                  />
                  <Box as="span" sx={styles.checkName}>
                    {PLATFORM_META[platform].icon} {PLATFORM_META[platform].label}
                  </Box>
                  <Box sx={conn.connected ? styles.badgeOk : styles.badgeOff}>
                    {conn.connected ? 'Connected' : 'Not connected'}
                  </Box>
                </Box>
              );
            })}
          </Flex>

          <Flex sx={styles.publishRow}>
            <button
              type="button"
              sx={styles.publishBtn}
              onClick={publish}
              disabled={publishing}>
              <FaPaperPlane /> {publishing ? 'Publishing…' : 'Publish selected'}
            </button>
            <Text sx={styles.hint}>
              Publishing calls the official Graph / Threads / LinkedIn APIs directly from your local Next.js server.
            </Text>
          </Flex>

          {publishResults ? (
            <Box sx={styles.results}>
              <Text sx={styles.label}>Publish results</Text>
              {publishResults.map((result) => (
                <Flex key={result.platform} sx={result.ok ? styles.resultOk : styles.resultErr}>
                  {result.ok ? <FaCheckCircle /> : <FaTimesCircle />}
                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Text sx={styles.resultTitle}>
                      {result.label}: {result.ok ? 'Published' : 'Failed'}
                    </Text>
                    {result.ok ? (
                      <Text sx={styles.resultMeta}>
                        ID: {result.id || '—'}
                      </Text>
                    ) : (
                      <Text sx={styles.resultMeta}>{result.error}</Text>
                    )}
                  </Box>
                  {result.permalink ? (
                    <a
                      href={result.permalink}
                      target="_blank"
                      rel="noopener noreferrer"
                      sx={styles.resultLink}>
                      Open <FaExternalLinkAlt />
                    </a>
                  ) : null}
                </Flex>
              ))}
            </Box>
          ) : null}
        </Box>

        <Heading as="h2" sx={styles.h2}>Local publish history</Heading>
        <Box sx={styles.card}>
          {history.length === 0 ? (
            <Text sx={styles.help}>No local publishes yet.</Text>
          ) : (
            <Box>
              {history.map((entry) => (
                <Box key={entry.id} sx={styles.historyRow}>
                  <Flex sx={styles.historyTop}>
                    <Text sx={styles.historyTime}>
                      {new Date(entry.createdAt).toLocaleString()}
                    </Text>
                    <Text sx={styles.historyPlatforms}>
                      {(entry.platforms || []).join(' · ')}
                    </Text>
                  </Flex>
                  <Text sx={styles.historyCaption}>
                    {entry.caption || '(no text)'}
                  </Text>
                  <Flex sx={styles.historyResults}>
                    {(entry.results || []).map((result) => (
                      <Flex key={result.platform} sx={result.ok ? styles.historyOk : styles.historyErr}>
                        {result.ok ? <FaCheckCircle /> : <FaTimesCircle />}
                        <Text as="span" sx={{ ml: 1 }}>
                          {result.label}: {result.ok ? 'OK' : result.error}
                        </Text>
                      </Flex>
                    ))}
                  </Flex>
                </Box>
              ))}
            </Box>
          )}
        </Box>

        <Box sx={styles.noteCard}>
          <Text sx={styles.noteTitle}>Connection setup notes</Text>
          <Text as="p" sx={styles.noteText}>
            <strong>Instagram:</strong> Instagram Business/Creator account linked to a Facebook Page; Meta app with
            instagram_basic + instagram_content_publish + pages_show_list + pages_read_engagement + business_management.
          </Text>
          <Text as="p" sx={styles.noteText}>
            <strong>Threads:</strong> Threads account linked to the same Instagram account; Meta app with threads_basic +
            threads_content_publish. Generate a long-lived token (about 60 days).
          </Text>
          <Text as="p" sx={styles.noteText}>
            <strong>LinkedIn:</strong> Add the <em>Share on LinkedIn</em> and{' '}
            <em>Sign In with LinkedIn using OpenID Connect</em> products, add the redirect URL above in Auth → Authorized redirect URLs, then click <strong>Connect with LinkedIn</strong>. Manual token entry still works for organization URNs.
          </Text>
          <Text as="p" sx={styles.noteText}>
            This page is available only on localhost in development. Production requests return 404.
          </Text>
        </Box>
      </Box>
    </Box>
  );
}

const styles = {
  page: {
    minHeight: '100vh',
    backgroundColor: '#f2f6f7',
    py: [4, null, 6],
    px: [3, null, 4],
    fontFamily: 'Ubuntu, sans-serif',
    color: '#16343a',
  },
  container: {
    maxWidth: '1180px',
    mx: 'auto',
  },
  loading: {
    textAlign: 'center',
    py: 8,
    color: '#5d7a80',
  },
  header: {
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 3,
    mb: 5,
  },
  eyebrow: {
    display: 'inline-block',
    px: 2,
    py: '3px',
    borderRadius: 12,
    backgroundColor: '#006D6D',
    color: '#fff',
    fontSize: 0,
    fontWeight: 700,
    textTransform: 'uppercase',
    letterSpacing: '1px',
    mb: 2,
  },
  h1: {
    fontSize: ['26px', null, '34px'],
    fontWeight: 700,
    color: '#0f2a2e',
    m: 0,
    mb: 2,
  },
  sub: {
    fontSize: 1,
    lineHeight: 1.7,
    color: '#5d7a80',
    maxWidth: '760px',
    m: 0,
  },
  code: {
    fontSize: 0,
    backgroundColor: '#e4eef0',
    borderRadius: 5,
    px: 1,
    mx: 1,
    fontFamily: 'monospace',
  },
  headerActions: {
    alignItems: 'center',
    gap: 2,
    flexWrap: 'wrap',
  },
  h2: {
    fontSize: [2, null, 3],
    fontWeight: 700,
    color: '#0f2a2e',
    mt: 5,
    mb: 3,
  },
  connectionGrid: {
    display: 'grid',
    gridTemplateColumns: ['1fr', null, 'repeat(3, 1fr)'],
    gap: 3,
  },
  card: {
    backgroundColor: '#fff',
    border: '1px solid #dbe7ea',
    borderRadius: 14,
    p: [4, null, 5],
    boxShadow: '0 4px 16px rgba(15,42,46,0.04)',
  },
  cardHeader: {
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 2,
    mb: 3,
  },
  platformTitle: {
    alignItems: 'center',
    gap: 2,
  },
  platformIcon: {
    fontSize: 3,
    color: '#006D6D',
  },
  platformName: {
    fontSize: 2,
    fontWeight: 700,
    color: '#0f2a2e',
  },
  badgeOk: {
    px: 2,
    py: '3px',
    borderRadius: 12,
    backgroundColor: '#e3f5ea',
    color: '#1d7a45',
    fontSize: 0,
    fontWeight: 700,
    whiteSpace: 'nowrap',
  },
  badgeOff: {
    px: 2,
    py: '3px',
    borderRadius: 12,
    backgroundColor: '#f1f4f5',
    color: '#6b7c80',
    fontSize: 0,
    fontWeight: 700,
    whiteSpace: 'nowrap',
  },
  help: {
    fontSize: 0,
    lineHeight: 1.6,
    color: '#5d7a80',
    mb: 3,
    m: 0,
  },
  oauthBox: {
    p: 2,
    mb: 3,
    borderRadius: 10,
    backgroundColor: '#eef6f6',
    border: '1px solid #cde3e1',
  },
  oauthBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#0a66c2',
    color: '#fff',
    borderRadius: 8,
    px: 3,
    py: 2,
    fontSize: 0,
    fontWeight: 700,
    textDecoration: 'none',
    fontFamily: 'Ubuntu, sans-serif',
    '&:hover': { backgroundColor: '#0857a6' },
  },
  oauthRedirect: {
    display: 'block',
    mt: 2,
    fontSize: 0,
    lineHeight: 1.5,
    color: '#4e6b70',
    wordBreak: 'break-all',
    code: {
      fontFamily: 'monospace',
      backgroundColor: '#fff',
      px: 1,
      py: '1px',
      borderRadius: 4,
    },
  },
  connInfo: {
    backgroundColor: '#f5faf9',
    border: '1px solid #d9ebe7',
    borderRadius: 10,
    p: 2,
    mb: 3,
  },
  connInfoLine: {
    display: 'block',
    fontSize: 0,
    lineHeight: 1.6,
    color: '#35565c',
    overflowWrap: 'anywhere',
  },
  label: {
    display: 'block',
    fontSize: 0,
    fontWeight: 700,
    color: '#0f2a2e',
    mt: 3,
    mb: 1,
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
  tokenInput: {
    width: '100%',
    border: '1px solid #cfdfe2',
    borderRadius: 8,
    px: 2,
    py: 2,
    fontSize: 0,
    backgroundColor: '#fff',
    color: '#16343a',
    fontFamily: 'monospace',
    resize: 'vertical',
    outline: 'none',
    '&:focus': { borderColor: '#006D6D' },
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
  cardActions: {
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 2,
    mt: 3,
  },
  primarySmall: {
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
  ghostSmall: {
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
    '&:hover': { borderColor: '#006D6D', color: '#006D6D' },
    '&:disabled': { opacity: 0.55, cursor: 'not-allowed' },
  },
  ghostBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    border: '1px solid #cfdfe2',
    backgroundColor: '#fff',
    color: '#16343a',
    borderRadius: 8,
    px: 3,
    py: 2,
    fontSize: 0,
    fontWeight: 700,
    textDecoration: 'none',
    fontFamily: 'Ubuntu, sans-serif',
  },
  dangerSmall: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 1,
    border: '1px solid #f0c7c7',
    backgroundColor: '#fff',
    color: '#b43737',
    borderRadius: 8,
    px: 3,
    py: 2,
    fontSize: 0,
    fontWeight: 700,
    cursor: 'pointer',
    fontFamily: 'Ubuntu, sans-serif',
    '&:hover': { backgroundColor: '#fff4f4' },
  },
  msgOk: {
    display: 'block',
    mt: 3,
    fontSize: 0,
    fontWeight: 600,
    color: '#1d7a45',
    lineHeight: 1.5,
  },
  msgErr: {
    display: 'block',
    mt: 3,
    fontSize: 0,
    fontWeight: 600,
    color: '#b43737',
    lineHeight: 1.5,
  },
  errorBanner: {
    p: 3,
    mb: 4,
    borderRadius: 10,
    backgroundColor: '#fff1f1',
    border: '1px solid #f0c7c7',
    color: '#b43737',
    fontSize: 1,
    fontWeight: 600,
  },
  composerGrid: {
    display: 'grid',
    gridTemplateColumns: ['1fr', null, '1fr 1fr'],
    gap: 4,
  },
  composerLeft: {
    minWidth: 0,
  },
  composerRight: {
    minWidth: 0,
  },
  hint: {
    fontSize: 0,
    lineHeight: 1.6,
    color: '#5d7a80',
    mt: 2,
    mb: 0,
  },
  counter: {
    display: 'block',
    fontSize: 0,
    color: '#7b9196',
    textAlign: 'right',
    mt: 1,
  },
  previewBox: {
    mt: 3,
    border: '1px solid #dbe7ea',
    borderRadius: 10,
    overflow: 'hidden',
    backgroundColor: '#eef3f4',
  },
  previewImg: {
    display: 'block',
    width: '100%',
    height: 'auto',
    maxHeight: 220,
    objectFit: 'cover',
  },
  platformChecks: {
    flexWrap: 'wrap',
    gap: 3,
    mt: 2,
  },
  checkLabel: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 2,
    p: 2,
    borderRadius: 10,
    border: '1px solid #dbe7ea',
    backgroundColor: '#f8fbfb',
    cursor: 'pointer',
    fontSize: 0,
  },
  checkName: {
    fontWeight: 700,
    color: '#0f2a2e',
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
  results: {
    mt: 4,
    pt: 3,
    borderTop: '1px solid #e3edef',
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
  resultLink: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 1,
    color: '#006D6D',
    fontWeight: 700,
    textDecoration: 'none',
    whiteSpace: 'nowrap',
  },
  historyRow: {
    pb: 3,
    mb: 3,
    borderBottom: '1px solid #e8eff0',
    '&:last-of-type': { borderBottom: 'none', mb: 0, pb: 0 },
  },
  historyTop: {
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 2,
    mb: 1,
  },
  historyTime: {
    fontSize: 0,
    fontWeight: 700,
    color: '#0f2a2e',
  },
  historyPlatforms: {
    fontSize: 0,
    fontWeight: 700,
    color: '#006D6D',
    textTransform: 'uppercase',
  },
  historyCaption: {
    display: 'block',
    fontSize: 0,
    lineHeight: 1.6,
    color: '#35565c',
    mb: 2,
    whiteSpace: 'pre-wrap',
    overflowWrap: 'anywhere',
  },
  historyResults: {
    flexWrap: 'wrap',
    gap: 2,
  },
  historyOk: {
    alignItems: 'center',
    fontSize: 0,
    color: '#1d7a45',
  },
  historyErr: {
    alignItems: 'center',
    fontSize: 0,
    color: '#b43737',
  },
  noteCard: {
    mt: 5,
    p: [4, null, 5],
    backgroundColor: '#fff',
    border: '1px solid #dbe7ea',
    borderRadius: 14,
  },
  noteTitle: {
    display: 'block',
    fontSize: 1,
    fontWeight: 700,
    color: '#0f2a2e',
    mb: 2,
  },
  noteText: {
    fontSize: 0,
    lineHeight: 1.7,
    color: '#5d7a80',
    m: 0,
    mb: 2,
  },
};
