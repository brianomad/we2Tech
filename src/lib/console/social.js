const GRAPH_VERSION = (process.env.META_GRAPH_VERSION || 'v23.0').trim();
const THREADS_API_BASE = (
  process.env.THREADS_API_BASE || 'https://graph.threads.net/v1.0'
).replace(/\/$/, '');
const LINKEDIN_API_BASE = 'https://api.linkedin.com';
const LINKEDIN_VERSION = (process.env.LINKEDIN_API_VERSION || '202506').trim();

export function igApiBase(token) {
  if (process.env.META_IG_API_BASE) {
    return process.env.META_IG_API_BASE.replace(/\/$/, '');
  }
  // Instagram API with Instagram Login tokens start with "IG".
  if (token && /^IG/i.test(String(token).trim())) {
    return `https://graph.instagram.com/${GRAPH_VERSION}`;
  }
  return `https://graph.facebook.com/${GRAPH_VERSION}`;
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function readError(response, label) {
  let body = null;
  try {
    body = await response.json();
  } catch (err) {
    body = null;
  }
  const message =
    (body && body.error && (body.error.message || body.error.error_user_msg)) ||
    (body && (body.message || body.error_description)) ||
    `${label} HTTP ${response.status}`;
  const error = new Error(message);
  error.status = response.status;
  return error;
}

function networkErrorMessage(err) {
  const cause = err && err.cause;
  const detail =
    (cause && (cause.message || cause.code)) || (err && err.message) || 'Network request failed';
  return detail;
}

async function waitForContainer(url, fields, doneField, label) {
  let lastError = null;
  for (let attempt = 0; attempt < 30; attempt += 1) {
    try {
      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        const status = data && data[doneField];
        if (status === 'FINISHED') return data;
        if (status === 'ERROR' || status === 'EXPIRED') {
          throw new Error(`${label} container ${status}`);
        }
      } else {
        lastError = await readError(res, `${label} container status`);
      }
    } catch (err) {
      // A transient network error while polling should not fail a post that
      // already has a media container. Keep polling until the attempt limit.
      if (err && /container (ERROR|EXPIRED)/.test(err.message || '')) throw err;
      lastError = err;
    }
    await sleep(1000);
  }
  throw new Error(
    `${label} container did not finish in time${
      lastError ? `: ${networkErrorMessage(lastError)}` : ''
    }`
  );
}

async function fetchWithNetworkRetry(url, options, label) {
  let lastError = null;
  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      return await fetch(url, options);
    } catch (err) {
      lastError = err;
      if (attempt < 2) await sleep(1000 * (attempt + 1));
    }
  }
  throw new Error(`${label} network error: ${networkErrorMessage(lastError)}`);
}

async function fetchPermalink(base, id, token) {
  for (let attempt = 0; attempt < 4; attempt += 1) {
    try {
      const res = await fetch(
        `${base}/${id}?fields=permalink&access_token=${encodeURIComponent(token)}`
      );
      if (res.ok) {
        const data = await res.json();
        const permalink = data && data.permalink;
        if (permalink) return permalink;
      }
    } catch (err) {
      // retry transient network failures too
    }
    if (attempt < 3) await sleep(800);
  }
  return null;
}

async function checkInstagramLive(conn, mediaId) {
  const base = igApiBase(conn.accessToken);
  const tokenQ = encodeURIComponent(conn.accessToken);
  const itemRes = await fetch(
    `${base}/${encodeURIComponent(mediaId)}?fields=id,permalink,timestamp&access_token=${tokenQ}`
  );
  if (!itemRes.ok) throw await readError(itemRes, 'Instagram media verification');
  const item = await itemRes.json();
  if (!item || !item.id) throw new Error('Instagram media lookup returned no media');

  const listRes = await fetch(
    `${base}/me/media?fields=id,permalink,timestamp&limit=50&access_token=${tokenQ}`
  );
  if (!listRes.ok) throw await readError(listRes, 'Instagram media list');
  const list = await listRes.json();
  const items = Array.isArray(list && list.data) ? list.data : [];
  const found = items.find((entry) => String(entry.id) === String(mediaId));
  if (!found) throw new Error('media ID is not present in the live account media list');
  return {
    live: true,
    id: String(mediaId),
    permalink: found.permalink || item.permalink || null,
    timestamp: found.timestamp || item.timestamp || null,
  };
}

async function checkThreadsLive(conn, mediaId) {
  const tokenQ = encodeURIComponent(conn.accessToken);
  const itemRes = await fetch(
    `${THREADS_API_BASE}/${encodeURIComponent(mediaId)}?fields=id,permalink,timestamp&access_token=${tokenQ}`
  );
  if (!itemRes.ok) throw await readError(itemRes, 'Threads media verification');
  const item = await itemRes.json();
  if (!item || !item.id) throw new Error('Threads media lookup returned no media');

  const listRes = await fetch(
    `${THREADS_API_BASE}/me/threads?fields=id,permalink,timestamp&limit=50&access_token=${tokenQ}`
  );
  if (!listRes.ok) throw await readError(listRes, 'Threads media list');
  const list = await listRes.json();
  const items = Array.isArray(list && list.data) ? list.data : [];
  const found = items.find((entry) => String(entry.id) === String(mediaId));
  if (!found) throw new Error('media ID is not present in the live account threads list');
  return {
    live: true,
    id: String(mediaId),
    permalink: found.permalink || item.permalink || null,
    timestamp: found.timestamp || item.timestamp || null,
  };
}

export async function verifyPublishedMedia(platform, conn, mediaId, options = {}) {
  if (!mediaId) throw new Error('No media ID to verify');
  if (!conn || !conn.accessToken) throw new Error('Platform is not connected');
  const attempts = Math.max(1, Number(options.attempts) || 1);
  const delayMs = Math.max(0, Number(options.delayMs) || 0);
  const label = platform === 'instagram' ? 'Instagram' : platform === 'threads' ? 'Threads' : platform;
  let lastError = null;
  for (let attempt = 0; attempt < attempts; attempt += 1) {
    try {
      if (platform === 'instagram') return await checkInstagramLive(conn, mediaId);
      if (platform === 'threads') return await checkThreadsLive(conn, mediaId);
      throw new Error(`Live verification is not supported for ${label}`);
    } catch (err) {
      lastError = err;
      if (attempt < attempts - 1 && delayMs) await sleep(delayMs);
    }
  }
  throw new Error(
    `${label} post ${mediaId} is not live: ${(lastError && lastError.message) || 'not found'}`
  );
}

export async function publishInstagram({ accountId, token, imageUrl, caption }) {
  if (!accountId || !token) throw new Error('Instagram is not connected');
  if (!imageUrl) throw new Error('Instagram requires a public image URL');
  const base = igApiBase(token);
  const createRes = await fetchWithNetworkRetry(
    `${base}/${accountId}/media`,
    {
      method: 'POST',
      body: new URLSearchParams({
        image_url: imageUrl,
        caption: caption || '',
        access_token: token,
      }),
    },
    'Instagram media container'
  );
  if (!createRes.ok) throw await readError(createRes, 'Instagram media container');
  const created = await createRes.json();
  if (!created || !created.id) throw new Error('Instagram did not return a container id');

  await waitForContainer(
    `${base}/${created.id}?fields=status_code,status&access_token=${encodeURIComponent(token)}`,
    'status_code',
    'status_code',
    'Instagram media'
  );

  const publishRes = await fetch(`${base}/${accountId}/media_publish`, {
    method: 'POST',
    body: new URLSearchParams({
      creation_id: created.id,
      access_token: token,
    }),
  });
  if (!publishRes.ok) throw await readError(publishRes, 'Instagram publish');
  const published = await publishRes.json();
  if (!published || !published.id) throw new Error('Instagram did not return a media id');
  const verified = await verifyPublishedMedia(
    'instagram',
    { accountId, accessToken: token },
    published.id,
    { attempts: 8, delayMs: 1500 }
  );
  // Require the returned media ID to resolve and appear in the live account list.
  return {
    id: published.id,
    permalink: verified.permalink || null,
    live: true,
    verifiedAt: new Date().toISOString(),
  };
}

export async function publishThreads({ accountId, token, imageUrl, text }) {
  if (!accountId || !token) throw new Error('Threads is not connected');
  if (!text) throw new Error('Threads requires text');
  const params = {
    text,
    access_token: token,
  };
  if (imageUrl) {
    params.media_type = 'IMAGE';
    params.image_url = imageUrl;
  } else {
    params.media_type = 'TEXT';
  }
  const createRes = await fetchWithNetworkRetry(
    `${THREADS_API_BASE}/${accountId}/threads`,
    {
      method: 'POST',
      body: new URLSearchParams(params),
    },
    'Threads container'
  );
  if (!createRes.ok) throw await readError(createRes, 'Threads container');
  const created = await createRes.json();
  if (!created || !created.id) throw new Error('Threads did not return a container id');

  await waitForContainer(
    `${THREADS_API_BASE}/${created.id}?fields=status&access_token=${encodeURIComponent(token)}`,
    'status',
    'status',
    'Threads'
  );

  const publishRes = await fetch(`${THREADS_API_BASE}/${accountId}/threads_publish`, {
    method: 'POST',
    body: new URLSearchParams({
      creation_id: created.id,
      access_token: token,
    }),
  });
  if (!publishRes.ok) throw await readError(publishRes, 'Threads publish');
  const published = await publishRes.json();
  if (!published || !published.id) throw new Error('Threads did not return a media id');
  const verified = await verifyPublishedMedia(
    'threads',
    { accountId, accessToken: token },
    published.id,
    { attempts: 8, delayMs: 1500 }
  );
  return {
    id: published.id,
    permalink: verified.permalink || null,
    live: true,
    verifiedAt: new Date().toISOString(),
  };
}

function linkedInHeaders(token) {
  return {
    Authorization: `Bearer ${token}`,
    'LinkedIn-Version': LINKEDIN_VERSION,
    'X-Restli-Protocol-Version': '2.0.0',
    'Content-Type': 'application/json',
  };
}

async function uploadLinkedInImage({ token, authorUrn, imageUrl }) {
  const imgRes = await fetch(imageUrl);
  if (!imgRes.ok) throw new Error(`Could not fetch image for LinkedIn (${imgRes.status})`);
  const contentType = imgRes.headers.get('content-type') || 'image/jpeg';
  const bytes = Buffer.from(await imgRes.arrayBuffer());
  if (!bytes.length) throw new Error('Image is empty');

  const initRes = await fetch(
    `${LINKEDIN_API_BASE}/rest/images?action=initializeUpload`,
    {
      method: 'POST',
      headers: linkedInHeaders(token),
      body: JSON.stringify({
        initializeUploadRequest: { owner: authorUrn },
      }),
    }
  );
  if (!initRes.ok) throw await readError(initRes, 'LinkedIn image initialize');
  const init = await initRes.json();
  const value = init && init.value;
  if (!value || !value.uploadUrl || !value.image) {
    throw new Error('LinkedIn did not return an upload URL');
  }

  const putRes = await fetch(value.uploadUrl, {
    method: 'PUT',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': contentType,
    },
    body: bytes,
  });
  if (!putRes.ok) throw await readError(putRes, 'LinkedIn image upload');
  return value.image;
}

export async function publishLinkedIn({ accountId, token, text, imageUrl }) {
  if (!accountId || !token) throw new Error('LinkedIn is not connected');
  if (!text) throw new Error('LinkedIn requires text');
  if (!/^urn:li:(person|organization):/.test(accountId)) {
    throw new Error('LinkedIn author must be urn:li:person:... or urn:li:organization:...');
  }

  let imageUrn = null;
  if (imageUrl) {
    imageUrn = await uploadLinkedInImage({ token, authorUrn: accountId, imageUrl });
  }

  const body = {
    author: accountId,
    commentary: text,
    visibility: 'PUBLIC',
    distribution: {
      feedDistribution: 'MAIN_FEED',
      targetEntities: [],
      thirdPartyDistributionChannels: [],
    },
    lifecycleState: 'PUBLISHED',
    isReshareDisabledByAuthor: false,
  };
  if (imageUrn) {
    body.content = { media: { id: imageUrn, altText: '' } };
  }

  const res = await fetch(`${LINKEDIN_API_BASE}/rest/posts`, {
    method: 'POST',
    headers: linkedInHeaders(token),
    body: JSON.stringify(body),
  });
  if (!res.ok) throw await readError(res, 'LinkedIn post');
  const id =
    res.headers.get('x-restli-id') ||
    (res.headers.get('X-RestLi-Id') || '');
  const data = await res.json().catch(() => ({}));
  const postId = id || data.id || null;
  return {
    id: postId,
    permalink: postId ? `https://www.linkedin.com/feed/update/${postId}` : null,
  };
}

export async function testConnection(platform, conn) {
  if (!conn || !conn.accountId || !conn.accessToken) {
    throw new Error('Account ID and access token are required');
  }
  if (platform === 'instagram') {
    const base = igApiBase(conn.accessToken);
    const res = await fetch(
      `${base}/${encodeURIComponent(conn.accountId)}?fields=username,name&access_token=${encodeURIComponent(conn.accessToken)}`
    );
    if (!res.ok) throw await readError(res, 'Instagram test');
    const data = await res.json();
    return { ok: true, label: data.username ? `@${data.username}` : data.name || conn.accountId };
  }
  if (platform === 'threads') {
    const res = await fetch(
      `${THREADS_API_BASE}/${encodeURIComponent(conn.accountId)}?fields=username,name&access_token=${encodeURIComponent(conn.accessToken)}`
    );
    if (!res.ok) throw await readError(res, 'Threads test');
    const data = await res.json();
    return { ok: true, label: data.username ? `@${data.username}` : data.name || conn.accountId };
  }
  if (platform === 'linkedin') {
    const res = await fetch(`${LINKEDIN_API_BASE}/v2/userinfo`, {
      headers: { Authorization: `Bearer ${conn.accessToken}` },
    });
    if (!res.ok) throw await readError(res, 'LinkedIn test');
    const data = await res.json();
    return { ok: true, label: data.name || data.email || conn.accountId };
  }
  throw new Error('Unsupported platform');
}

export async function refreshToken(platform, conn) {
  if (!conn || !conn.accessToken) throw new Error('Platform is not connected');
  let data = null;
  if (platform === 'instagram') {
    let res = await fetch(
      `https://graph.instagram.com/refresh_access_token?grant_type=ig_refresh_token&access_token=${encodeURIComponent(conn.accessToken)}`
    );
    if (
      !res.ok &&
      process.env.META_APP_ID &&
      process.env.META_APP_SECRET
    ) {
      res = await fetch(
        `https://graph.facebook.com/${GRAPH_VERSION}/oauth/access_token?grant_type=fb_exchange_token&client_id=${encodeURIComponent(process.env.META_APP_ID)}&client_secret=${encodeURIComponent(process.env.META_APP_SECRET)}&fb_exchange_token=${encodeURIComponent(conn.accessToken)}`
      );
    }
    if (!res.ok) throw await readError(res, 'Instagram token refresh');
    data = await res.json();
  } else if (platform === 'threads') {
    const res = await fetch(
      `https://graph.threads.net/refresh_access_token?grant_type=th_refresh_token&access_token=${encodeURIComponent(conn.accessToken)}`
    );
    if (!res.ok) throw await readError(res, 'Threads token refresh');
    data = await res.json();
  } else if (platform === 'linkedin') {
    if (!conn.refreshToken) {
      throw new Error('LinkedIn refresh token is not configured');
    }
    if (!process.env.LINKEDIN_CLIENT_ID || !process.env.LINKEDIN_CLIENT_SECRET) {
      throw new Error('LINKEDIN_CLIENT_ID and LINKEDIN_CLIENT_SECRET are required for LinkedIn refresh');
    }
    const body = new URLSearchParams({
      grant_type: 'refresh_token',
      refresh_token: conn.refreshToken,
      client_id: process.env.LINKEDIN_CLIENT_ID,
      client_secret: process.env.LINKEDIN_CLIENT_SECRET,
    });
    const res = await fetch('https://www.linkedin.com/oauth/v2/accessToken', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body,
    });
    if (!res.ok) throw await readError(res, 'LinkedIn token refresh');
    data = await res.json();
  } else {
    throw new Error('Unsupported platform');
  }
  const token = data && data.access_token;
  if (!token) throw new Error('Refresh returned no access token');
  const expiresIn = Number(data && data.expires_in) || 60 * 86400;
  return {
    accessToken: token,
    refreshToken: (data && data.refresh_token) || undefined,
    expiresAt: new Date(Date.now() + expiresIn * 1000).toISOString(),
  };
}
