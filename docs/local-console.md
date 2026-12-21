# Local Social Console (`/console`)

Local-only admin page for connecting we2Tech to **Instagram, Threads and LinkedIn**, composing posts and reviewing local publish history. Pattern follows the `uninfo-monorepo` marketing admin (Meta Graph / Threads publishing).

## Run locally

```bash
npm run dev
# open http://localhost:3000/console
```

**Local only by design:**
- `getServerSideProps` and every `/api/console/*` endpoint return **404 in production** (`NODE_ENV=production`) unless `CONSOLE_ALLOW_PRODUCTION=true` is explicitly set.
- In development, only requests from `localhost` / `127.0.0.1` / `::1` are allowed.
- `robots` is `noindex,nofollow` and `X-Robots-Tag: noindex, nofollow` is sent.
- `.console-data/` is gitignored. Tokens are saved with file mode `0600` in `.console-data/social.json`.

## Connections

Each platform card saves:

| Platform | Account field | Token field | Optional extras |
|---|---|---|---|
| Instagram | Instagram Business Account ID | Long-lived access token | expiry date |
| Threads | Threads User ID | Long-lived access token | expiry date |
| LinkedIn | Author URN (`urn:li:person:...` or `urn:li:organization:...`) | Access token | refresh token + expiry date |

Status only returns account ID / expiry / source — **tokens are never sent back to the browser**.

Environment fallbacks are also supported if you prefer `.env.local`:

```bash
META_IG_USER_ID=
META_IG_ACCESS_TOKEN=
META_IG_TOKEN_EXPIRES_AT=

THREADS_USER_ID=
THREADS_ACCESS_TOKEN=
THREADS_TOKEN_EXPIRES_AT=

LINKEDIN_AUTHOR_URN=
LINKEDIN_ACCESS_TOKEN=
LINKEDIN_REFRESH_TOKEN=
LINKEDIN_TOKEN_EXPIRES_AT=
LINKEDIN_CLIENT_ID=
LINKEDIN_CLIENT_SECRET=
```

Optional API version overrides:

```bash
META_GRAPH_VERSION=v23.0
META_IG_API_BASE=https://graph.facebook.com/v23.0
THREADS_API_BASE=https://graph.threads.net/v1.0
LINKEDIN_API_VERSION=202506
PUBLIC_SITE_URL=https://we2tech.pro
```

## Platform setup notes

### Instagram
- @we2tech must be an **Instagram Business or Creator** account linked to a Facebook Page.
- Meta app permissions: `instagram_basic`, `instagram_content_publish`, `pages_show_list`, `pages_read_engagement`, `business_management`.
- Complete App Review / Live mode for `instagram_content_publish`.
- Instagram feed posts require a **public HTTPS image URL** (the image picker uses live `https://we2tech.pro/images/...` URLs).
- Tokens starting with `IG...` (Instagram API with Instagram Login) automatically use `https://graph.instagram.com/v23.0`; Facebook Graph tokens use `https://graph.facebook.com/v23.0`. Override with `META_IG_API_BASE` if needed.
- Tokens last about 60 days; use **Refresh token** every ~45 days.

### Threads
- @we2tech Threads account linked to the same Instagram account.
- Permissions: `threads_basic`, `threads_content_publish`.
- Token lasts about 60 days; use **Refresh token**.

### LinkedIn
- **Easiest:** add the **Share on LinkedIn** and **Sign In with LinkedIn using OpenID Connect** products in the LinkedIn developer app, then add this redirect URL in **Auth → Authorized redirect URLs**:
  ```
  http://localhost:3000/api/console/linkedin/callback
  ```
- Set in `.env.local`:
  ```bash
  LINKEDIN_CLIENT_ID=your_client_id
  LINKEDIN_CLIENT_SECRET=your_client_secret
  LINKEDIN_REDIRECT_URI=http://localhost:3000/api/console/linkedin/callback
  LINKEDIN_SCOPES=w_member_social openid profile email
  ```
- Click **Connect with LinkedIn** on the LinkedIn card in `/console`; the callback saves the access token + `urn:li:person:<sub>` automatically.
- Manual entry still works for company pages: `urn:li:organization:xxxxx` with a token having `w_organization_social`.
- Text-only posts work without an image; if an image URL is supplied, the console uploads it with `/rest/images?action=initializeUpload` before publishing with `/rest/posts` on the version set in `LINKEDIN_API_VERSION`.
- LinkedIn refresh needs `LINKEDIN_CLIENT_ID` and `LINKEDIN_CLIENT_SECRET` + a refresh token.

## Features

- Save / test / clear each connection.
- Refresh Meta / LinkedIn tokens and update expiry.
- Compose:
  - public image URL (or choose from local `/images/...` options mapped to `PUBLIC_SITE_URL`)
  - Instagram caption
  - optional shorter text for Threads / LinkedIn
  - platform checkboxes
- Publish per platform; partial success is reported per platform with links / errors.
- Local publish history (last 100 entries, stored in `.console-data/social.json`).

## Files

- `src/pages/console.js` — local-only page guard
- `src/components/console/social-console.js` — UI
- `src/lib/console/store.js` — local JSON store, status, media options
- `src/lib/console/social.js` — Instagram / Threads / LinkedIn publishing, test and refresh
- `src/pages/api/console/status.js`
- `src/pages/api/console/connections.js`
- `src/pages/api/console/refresh.js`
- `src/pages/api/console/publish.js`
