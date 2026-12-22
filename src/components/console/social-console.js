/** @jsx jsx */
import { useEffect, useState } from 'react';
import { jsx, Box, Flex, Grid, Heading, Text } from 'theme-ui';
import {
  FaInstagram,
  FaLinkedinIn,
  FaCheckCircle,
  FaTimesCircle,
  FaSyncAlt,
  FaTrashAlt,
  FaExternalLinkAlt,
  FaRss,
  FaEdit,
  FaClock,
  FaPlug,
  FaHistory,
} from 'react-icons/fa';
import ContentWorkflow from './content-workflow';

const PLATFORM_META = {
  instagram: {
    label: 'Instagram',
    icon: <FaInstagram />,
    accountLabel: 'Instagram Business Account ID',
    accountPlaceholder: 'e.g. 17841400000000000',
    help: 'Requires an Instagram Business/Creator account linked to a Facebook Page and instagram_content_publish permission.',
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
    help: 'Company page posting uses Community Management API approval + w_organization_social. Wait for approval and OAuth scopes, then paste the organization URN and token below (OAuth connect is for personal profile scopes only).',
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

const TABS = [
  { id: 'sources', label: 'Sources', icon: <FaRss /> },
  { id: 'drafts', label: 'Drafts', icon: <FaEdit /> },
  { id: 'queue', label: 'Queue', icon: <FaClock /> },
  { id: 'connections', label: 'Connections', icon: <FaPlug /> },
  { id: 'history', label: 'History', icon: <FaHistory /> },
];

function toDateInput(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toISOString().slice(0, 10);
}

function formatDateTime(value) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString();
}

function groupHistoryEntries(entries) {
  const map = {};
  const order = [];
  (entries || []).forEach((entry) => {
    const key = entry.draftId || entry.id || `entry-${order.length}`;
    if (!map[key]) {
      map[key] = {
        key,
        title: entry.draftTitle || 'Published post',
        imageUrl: '',
        latestAt: entry.createdAt,
        latestCaption: entry.caption || '',
        entries: [],
        results: {},
      };
      order.push(key);
    }
    const group = map[key];
    group.entries.push(entry);
    if (
      entry.createdAt &&
      (!group.latestAt || Date.parse(entry.createdAt) > Date.parse(group.latestAt))
    ) {
      group.latestAt = entry.createdAt;
    }
    if (!group.imageUrl && entry.imageUrl) group.imageUrl = entry.imageUrl;
    if (!group.latestCaption && entry.caption) group.latestCaption = entry.caption;
    if (entry.draftTitle && group.title === 'Published post') group.title = entry.draftTitle;
    (entry.results || []).forEach((result) => {
      if (!result || !result.platform) return;
      if (!group.results[result.platform]) {
        group.results[result.platform] = { ...result };
      }
    });
  });
  return order.map((key) => {
    const group = map[key];
    const results = Object.keys(group.results).map((platform) => group.results[platform]);
    const anyFailed = results.some((result) => !result.ok);
    const anyOk = results.some((result) => result.ok);
    group.status = anyFailed ? (anyOk ? 'partial' : 'failed') : 'published';
    return group;
  });
}

export default function SocialConsole() {
  const [status, setStatus] = useState(null);
  const [drafts, setDrafts] = useState(emptyDraft);
  const [messages, setMessages] = useState({});
  const [busy, setBusy] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [tab, setTab] = useState('sources');
  const [refreshTick, setRefreshTick] = useState(0);
  const [counts, setCounts] = useState({ sources: 0, drafts: 0, queue: 0 });
  const [openHistory, setOpenHistory] = useState({});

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

  const loadStatus = async (silent) => {
    if (!silent) setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/console/status');
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.message || 'Could not load console status');
      applyStatus(data);
    } catch (err) {
      setError((err && err.message) || 'Could not load console status');
    } finally {
      if (!silent) setLoading(false);
    }
  };

  useEffect(() => {
    loadStatus(false);
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const initialTab = params.get('tab');
      if (TABS.some((item) => item.id === initialTab)) setTab(initialTab);
      const linkedinResult = params.get('linkedin');
      if (linkedinResult === 'connected') {
        setMessages((current) => ({
          ...current,
          linkedin: {
            type: 'ok',
            text: `Connected as ${params.get('account') || 'LinkedIn account'}.`,
          },
        }));
        setTab('connections');
        window.history.replaceState({}, '', '/console');
      } else if (linkedinResult === 'error') {
        setMessages((current) => ({
          ...current,
          linkedin: { type: 'err', text: params.get('message') || 'LinkedIn connection failed' },
        }));
        setTab('connections');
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
          [platform]: {
            ...current[platform],
            accessToken: '',
            refreshToken: '',
            expiresAt: toDateInput(data.connection && data.connection.expiresAt),
          },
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
        [platform]: { type: 'err', text: (err && err.message) || 'Request failed' },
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
    if (
      typeof window !== 'undefined' &&
      !window.confirm(`Clear ${PLATFORM_META[platform].label} connection?`)
    ) {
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
        [platform]: { type: 'err', text: (err && err.message) || 'Refresh failed' },
      }));
    } finally {
      setBusy((current) => ({ ...current, [`${platform}-refresh`]: false }));
    }
  };

  const handleCounts = (next) => {
    if (!next) return;
    setCounts((current) => {
      if (
        current.sources === next.sources &&
        current.drafts === next.drafts &&
        current.queue === next.queue
      ) {
        return current;
      }
      return next;
    });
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

  const connections = (status && status.connections) || {};
  const connectedCount = ['instagram', 'threads', 'linkedin'].filter((platform) => {
    const conn = connections[platform] || {};
    return conn.connected;
  }).length;
  const history = (status && status.history) || [];

  const tabCount = (id) => {
    if (id === 'sources') return counts.sources;
    if (id === 'drafts') return counts.drafts;
    if (id === 'queue') return counts.queue;
    if (id === 'connections') return connectedCount;
    if (id === 'history') return history.length;
    return null;
  };

  const renderConnections = () => (
    <Box>
      <Heading as="h2" sx={styles.h2}>Connections</Heading>
      <Grid sx={styles.connectionGrid}>
        {['instagram', 'threads', 'linkedin'].map((platform) => {
          const meta = PLATFORM_META[platform];
          const conn = connections[platform] || {};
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
                  <Text as="p" sx={styles.oauthNote}>
                    <strong>Company page:</strong> wait for Community Management API approval and OAuth
                    scopes (e.g. <code>w_organization_social</code>) before generating a token. Then paste{' '}
                    <code>urn:li:organization:...</code> + the token below. Do not add Share on LinkedIn /
                    OpenID Connect unless they are part of this app.
                  </Text>
                  {status.linkedinOAuth.configured ? (
                    <a href="/api/console/linkedin/start" sx={styles.oauthBtn}>
                      Connect personal LinkedIn (OAuth)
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

      <Box sx={styles.noteCard}>
        <Text sx={styles.noteTitle}>Connection setup notes</Text>
        <Text as="p" sx={styles.noteText}>
          <strong>Instagram:</strong> Instagram Business/Creator account linked to a Facebook Page; Meta app
          with instagram_basic + instagram_content_publish + pages_show_list + pages_read_engagement +
          business_management.
        </Text>
        <Text as="p" sx={styles.noteText}>
          <strong>Threads:</strong> Threads account linked to the same Instagram account; Meta app with
          threads_basic + threads_content_publish. Generate a long-lived token (about 60 days).
        </Text>
        <Text as="p" sx={styles.noteText}>
          <strong>LinkedIn (company page):</strong> App <em>we2Tech Console</em> has Community Management
          API <strong>Review in progress</strong> and OAuth scopes not yet granted; Share on LinkedIn /
          OpenID Connect are intentionally not added. Wait for approval and scopes to appear, generate a
          company-page token with <code>w_organization_social</code>, then paste{' '}
          <code>urn:li:organization:...</code> + token above. Tokens generated before approval may not
          have company-page publishing permission. Redirect URL already saved:{' '}
          <code>http://brian-ubuntu.local:3130/api/console/linkedin/callback</code>.
        </Text>
        <Text as="p" sx={styles.noteText}>
          This page is local/private only. Production requests return 404 and robots are noindex,nofollow.
        </Text>
      </Box>
    </Box>
  );

  const renderHistory = () => {
    const groups = groupHistoryEntries(history);
    return (
      <Box>
        <Heading as="h2" sx={styles.h2}>Published posts & history</Heading>
        <Text as="p" sx={styles.historyIntro}>
          Grouped by draft. Each group shows the latest result per platform with direct “View on …” buttons
          for published posts; open attempt history to see retries and errors. Use “Verify published” in
          Drafts to recheck status against the live platform.
        </Text>
        <Box sx={styles.card}>
          {groups.length === 0 ? (
            <Text sx={styles.help}>No local publishes yet.</Text>
          ) : (
            <Box>
              {groups.map((group) => {
                const resultList = Object.keys(group.results).map(
                  (platform) => group.results[platform]
                );
                const statusStyle =
                  group.status === 'published'
                    ? styles.badgeOk
                    : group.status === 'partial'
                    ? styles.badgeWarn
                    : styles.badgeFail;
                const statusLabel =
                  group.status === 'published'
                    ? 'Published'
                    : group.status === 'partial'
                    ? 'Partially published'
                    : 'Failed';
                const expanded = Boolean(openHistory[group.key]);
                return (
                  <Box key={group.key} sx={styles.historyGroupCard}>
                    <Flex sx={styles.historyGroupTop}>
                      {group.imageUrl ? (
                        <Box sx={styles.historyGroupThumbWrap}>
                          <img
                            src={group.imageUrl}
                            alt="Published post preview"
                            sx={styles.historyGroupThumb}
                          />
                        </Box>
                      ) : null}
                      <Box sx={{ flex: 1, minWidth: 0 }}>
                        <Flex sx={styles.historyGroupTitleRow}>
                          <Text sx={styles.historyTitle}>{group.title}</Text>
                          <Box sx={statusStyle}>{statusLabel}</Box>
                        </Flex>
                        <Text sx={styles.historyTime}>
                          {formatDateTime(group.latestAt)} · {group.entries.length} attempt
                          {group.entries.length > 1 ? 's' : ''}
                        </Text>
                        <Text sx={styles.historyCaption}>
                          {group.latestCaption || '(no text)'}
                        </Text>
                        <Flex sx={styles.historyResults}>
                          {resultList.map((result) => (
                            <Flex
                              key={result.platform}
                              sx={result.ok ? styles.historyOk : styles.historyErr}>
                              {result.ok ? <FaCheckCircle /> : <FaTimesCircle />}
                              <Text as="span" sx={{ ml: 1 }}>
                                {result.label}:{' '}
                                {result.ok
                                  ? result.live === true
                                    ? 'Published · verified live'
                                    : 'Published'
                                  : result.error || 'Failed'}
                              </Text>
                              {result.ok && result.permalink ? (
                                <a
                                  href={result.permalink}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  sx={styles.historyOpenBtn}>
                                  View on {result.label} <FaExternalLinkAlt />
                                </a>
                              ) : result.ok && result.id ? (
                                <Text as="span" sx={styles.historyId}>
                                  (ID {result.id})
                                </Text>
                              ) : null}
                            </Flex>
                          ))}
                        </Flex>
                        <Flex sx={styles.historyActions}>
                          <button
                            type="button"
                            sx={styles.ghostSmall}
                            onClick={() =>
                              setOpenHistory((current) => ({
                                ...current,
                                [group.key]: !current[group.key],
                              }))
                            }>
                            {expanded
                              ? 'Hide attempt history'
                              : `Attempt history (${group.entries.length})`}
                          </button>
                        </Flex>
                      </Box>
                    </Flex>
                    {expanded ? (
                      <Box sx={styles.historyAttempts}>
                        {group.entries.map((entry) => (
                          <Box key={entry.id} sx={styles.historyAttemptRow}>
                            <Text sx={styles.historyAttemptMeta}>
                              {formatDateTime(entry.createdAt)} ·{' '}
                              {entry.triggeredBy === 'auto'
                                ? 'auto pilot'
                                : entry.triggeredBy === 'worker'
                                ? 'scheduled worker'
                                : 'manual'}
                            </Text>
                            <Flex sx={styles.historyResults}>
                              {(entry.results || []).map((result, index) => (
                                <Flex
                                  key={`${entry.id}-${result.platform}-${index}`}
                                  sx={result.ok ? styles.historyOk : styles.historyErr}>
                                  {result.ok ? <FaCheckCircle /> : <FaTimesCircle />}
                                  <Text as="span" sx={{ ml: 1 }}>
                                    {result.label}:{' '}
                                    {result.ok
                                      ? result.skipped
                                        ? result.live === true
                                          ? 'already published (verified live)'
                                          : 'already published (skipped)'
                                        : result.live === true
                                        ? 'OK · verified live'
                                        : 'OK'
                                      : result.error}
                                  </Text>
                                  {result.ok && result.permalink ? (
                                    <a
                                      href={result.permalink}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      sx={styles.historyLink}>
                                      Open <FaExternalLinkAlt />
                                    </a>
                                  ) : null}
                                </Flex>
                              ))}
                            </Flex>
                          </Box>
                        ))}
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

  const isWorkflowTab = tab === 'sources' || tab === 'drafts' || tab === 'queue';

  return (
    <Box sx={styles.page}>
      <Box sx={styles.container}>
        <Flex sx={styles.header}>
          <Box>
            <Text sx={styles.eyebrow}>Local admin</Text>
            <Heading as="h1" sx={styles.h1}>we2Tech Social Console</Heading>
            <Text as="p" sx={styles.sub}>
              Source → draft → rewrite → approve → schedule → publish to Instagram, Threads and LinkedIn.
              Tokens, drafts and history stay in gitignored <code sx={styles.code}>.console-data/</code>.
            </Text>
          </Box>
          <Flex sx={styles.headerActions}>
            <a href="http://localhost:3000" sx={styles.ghostBtn}>Site ↗</a>
            <button
              type="button"
              sx={styles.primarySmall}
              onClick={() => {
                loadStatus(true);
                setRefreshTick((tick) => tick + 1);
              }}
              disabled={loading}>
              <FaSyncAlt /> Refresh
            </button>
          </Flex>
        </Flex>

        {error ? <Box sx={styles.errorBanner}>{error}</Box> : null}

        <Box sx={styles.tabBar}>
          {TABS.map((item) => (
            <button
              key={item.id}
              type="button"
              sx={tab === item.id ? styles.tabOn : styles.tabOff}
              onClick={() => setTab(item.id)}>
              {item.icon} {item.label}
              <Box as="span" sx={tab === item.id ? styles.tabCountOn : styles.tabCountOff}>
                {tabCount(item.id)}
              </Box>
            </button>
          ))}
        </Box>

        {isWorkflowTab ? (
          <ContentWorkflow
            activeTab={tab}
            setTab={setTab}
            status={status}
            onStatusRefresh={() => loadStatus(true)}
            onCounts={handleCounts}
            refreshKey={refreshTick}
          />
        ) : null}
        {tab === 'connections' ? renderConnections() : null}
        {tab === 'history' ? renderHistory() : null}

        <Text sx={styles.footerNote}>
          Local admin · noindex,nofollow · tokens and data are stored only on this machine.
        </Text>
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
    mb: 4,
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
  tabBar: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: 2,
    mb: 4,
    p: 2,
    borderRadius: 14,
    backgroundColor: '#fff',
    border: '1px solid #dbe7ea',
    boxShadow: '0 4px 16px rgba(15,42,46,0.04)',
  },
  tabOn: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 2,
    border: 'none',
    backgroundColor: '#006D6D',
    color: '#fff',
    borderRadius: 10,
    px: 3,
    py: 2,
    fontSize: 0,
    fontWeight: 700,
    cursor: 'pointer',
    fontFamily: 'Ubuntu, sans-serif',
  },
  tabOff: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 2,
    border: '1px solid transparent',
    backgroundColor: 'transparent',
    color: '#35565c',
    borderRadius: 10,
    px: 3,
    py: 2,
    fontSize: 0,
    fontWeight: 700,
    cursor: 'pointer',
    fontFamily: 'Ubuntu, sans-serif',
    '&:hover': { backgroundColor: '#eef6f6', color: '#006D6D' },
  },
  tabCountOn: {
    ml: 1,
    px: '6px',
    py: '1px',
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.22)',
    color: '#fff',
    fontSize: 0,
    fontWeight: 700,
  },
  tabCountOff: {
    ml: 1,
    px: '6px',
    py: '1px',
    borderRadius: 10,
    backgroundColor: '#e7f1f2',
    color: '#006D6D',
    fontSize: 0,
    fontWeight: 700,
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
  hint: {
    fontSize: 0,
    lineHeight: 1.6,
    color: '#5d7a80',
    mt: 2,
    mb: 0,
  },
  oauthBox: {
    p: 2,
    mb: 3,
    borderRadius: 10,
    backgroundColor: '#eef6f6',
    border: '1px solid #cde3e1',
  },
  oauthNote: {
    fontSize: 0,
    lineHeight: 1.6,
    color: '#35565c',
    m: 0,
    mb: 2,
    code: {
      fontFamily: 'monospace',
      backgroundColor: '#fff',
      px: 1,
      py: '1px',
      borderRadius: 4,
    },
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
  historyIntro: {
    fontSize: 0,
    lineHeight: 1.65,
    color: '#5d7a80',
    m: 0,
    mb: 3,
  },
  badgeWarn: {
    px: 2,
    py: '2px',
    borderRadius: 12,
    backgroundColor: '#fff4e0',
    color: '#9a5b00',
    fontSize: 0,
    fontWeight: 700,
    whiteSpace: 'nowrap',
  },
  badgeFail: {
    px: 2,
    py: '2px',
    borderRadius: 12,
    backgroundColor: '#fff1f1',
    color: '#b43737',
    fontSize: 0,
    fontWeight: 700,
    whiteSpace: 'nowrap',
  },
  historyGroupCard: {
    pb: 4,
    mb: 4,
    borderBottom: '1px solid #e8eff0',
    '&:last-of-type': { borderBottom: 'none', mb: 0, pb: 0 },
  },
  historyGroupTop: {
    alignItems: 'flex-start',
    gap: 3,
    flexWrap: ['wrap', null, 'nowrap'],
  },
  historyGroupThumbWrap: {
    width: 110,
    height: 138,
    borderRadius: 10,
    overflow: 'hidden',
    border: '1px solid #dbe7ea',
    backgroundColor: '#e4eef0',
    flexShrink: 0,
  },
  historyGroupThumb: {
    display: 'block',
    width: '100%',
    height: '100%',
    objectFit: 'cover',
  },
  historyGroupTitleRow: {
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 2,
    mb: 1,
  },
  historyOpenBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 1,
    ml: 2,
    px: 2,
    py: '2px',
    borderRadius: 8,
    border: '1px solid #b7ded9',
    backgroundColor: '#f2fbfa',
    color: '#006D6D',
    fontSize: 0,
    fontWeight: 700,
    textDecoration: 'none',
    whiteSpace: 'nowrap',
    '&:hover': { backgroundColor: '#e3f5f2', borderColor: '#006D6D' },
  },
  historyId: {
    ml: 2,
    fontSize: 0,
    color: '#7b9196',
  },
  historyActions: {
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 2,
    mt: 2,
  },
  historyAttempts: {
    mt: 3,
    p: 3,
    borderRadius: 10,
    backgroundColor: '#f7fbfb',
    border: '1px solid #e3edef',
  },
  historyAttemptRow: {
    pb: 2,
    mb: 2,
    borderBottom: '1px solid #e8eff0',
    '&:last-of-type': { borderBottom: 'none', mb: 0, pb: 0 },
  },
  historyAttemptMeta: {
    display: 'block',
    fontSize: 0,
    fontWeight: 700,
    color: '#35565c',
    mb: 1,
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
  historyTitle: {
    display: 'block',
    fontSize: 0,
    fontWeight: 700,
    color: '#0f2a2e',
    mb: 1,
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
    flexWrap: 'wrap',
    fontSize: 0,
    color: '#1d7a45',
  },
  historyErr: {
    alignItems: 'center',
    flexWrap: 'wrap',
    fontSize: 0,
    color: '#b43737',
  },
  historyLink: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 1,
    ml: 2,
    color: '#006D6D',
    fontWeight: 700,
    textDecoration: 'none',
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
  footerNote: {
    mt: 5,
    textAlign: 'center',
    fontSize: 0,
    color: '#7b9196',
    m: 0,
  },
};
