# Local Social Console (`/console`)

Private admin page for we2Tech: **Sources → Drafts → DeepSeek rewrite → Approval → Schedule → Publish to Instagram, Threads and LinkedIn → Local history**.

## Run locally

```bash
npm run dev
# open http://localhost:3000/console
```

**Private / local only by design:**
- `getServerSideProps` and every `/api/console/*` endpoint return **404 in production** (`NODE_ENV=production`) unless `CONSOLE_ALLOW_PRODUCTION=true` is explicitly set.
- In development only `localhost` / `127.0.0.1` / `::1` are allowed, plus any hostnames listed in `CONSOLE_ALLOWED_HOSTS` (comma-separated, for the private Ubuntu worker box).
- `robots` is `noindex,nofollow` and `X-Robots-Tag: noindex, nofollow` is sent.
- `.console-data/` is gitignored: `social.json` (tokens, mode `0600`), `content.json` (sources/drafts/queue) and `media/` (generated images). Tokens are never returned to the browser.
- Never set `CONSOLE_ALLOW_PRODUCTION=true` or `CONSOLE_ALLOWED_HOSTS` on the public Vercel deployment.

## Connections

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

### Platform setup notes

**Instagram**
- @we2tech must be an **Instagram Business or Creator** account linked to a Facebook Page.
- Meta app permissions: `instagram_basic`, `instagram_content_publish`, `pages_show_list`, `pages_read_engagement`, `business_management`.
- Tokens starting with `IG...` (Instagram API with Instagram Login) automatically use `https://graph.instagram.com/v23.0`; Facebook Graph tokens use `https://graph.facebook.com/v23.0`.
- Feed posts require a **public HTTPS image URL** (the branded Cloudinary image is used automatically).
- Tokens last about 60 days; use **Refresh token** every ~45 days.

**Threads**
- @we2tech Threads account linked to the same Instagram account.
- Permissions: `threads_basic`, `threads_content_publish`.
- Text-only or image posts. Token lasts about 60 days; use **Refresh token**.

**LinkedIn**
- Current app: **we2Tech Console** (`86ak0rkkbn8gx8`). Redirect URL saved in LinkedIn app:
  ```
  http://brian-ubuntu.local:3130/api/console/linkedin/callback
  ```
- **Current status (waiting)**: Community Management API **Review in progress**; OAuth scopes not granted yet. **Do not add** Share on LinkedIn / Sign In with LinkedIn using OpenID Connect — they are intentionally not added.
- For **company page publishing**, wait for approval and for OAuth scopes (including `w_organization_social`) to appear in the LinkedIn app. Then generate a company-page token and paste it manually in `/console` → Connections with author URN:
  ```
  urn:li:organization:<your company page numeric id>
  ```
- Tokens generated before approval may lack company-page publishing permission; regenerate/reconnect after approval. The token is used via `POST /rest/posts` with `w_organization_social`.
- OAuth “Connect personal LinkedIn” (`/api/console/linkedin/start`) uses `LINKEDIN_SCOPES` (currently `w_member_social openid profile email`) and saves `urn:li:person:<sub>`; it is for personal-profile scopes only, not the company page path.
- Manual entry works for company pages with `urn:li:organization:xxxxx` and a token having `w_organization_social`.
- Images are uploaded via `/rest/images?action=initializeUpload` then published with `/rest/posts`.

## Content workflow

### 1. Sources tab
Server-side only (`src/lib/console/sources.js`):
- RSS/Atom: TechCrunch, The Verge, Hacker News (hnrss), Product Hunt, Meta Developers Blog, we2tech.pro `feed.xml`.
- Google News RSS searches: `香港科技`, `AI 應用程式開發`, `流動應用程式`, `物聯網` (Traditional Chinese HK edition).
- GitHub Trending: new repositories ranked by stars via the official GitHub search API (no RSS).
- LinkedIn Engineering Blog: recent article links parsed from the public blog index (no RSS available).
- Own site: we2tech.pro blog feed + 6 real project pages + service pages + `/cases`.

Fetching stores only **title, link, short summary, image URL and date** — never full article text. Items are deduplicated by canonical URL and title, and nothing is published automatically.

### 2. Drafts tab
- Click **Create draft** on a source item (or **New manual draft** for an original post).
- One draft per source URL at a time; clicking again opens the existing draft.
- Each draft has captions for Instagram, Threads and LinkedIn, per-platform enable checkboxes and image fields.
- **Rewrite with DeepSeek** (optional): calls DeepSeek Chat Completions (`DEEPSEEK_API_KEY`, default model `deepseek-chat`) with the source title/link/summary and we2Tech editorial rules (no copying, no invented facts/quotes/results/client claims). 
  - **Threads is always written in Traditional Chinese (Hong Kong style, 繁體中文)**.
  - Instagram / LinkedIn language can be English, Traditional Chinese or Simplified Chinese.
  - AI output only fills captions; approval is always reset and nothing publishes without manual approval.
- Environment:
  ```bash
  DEEPSEEK_API_KEY=
  # optional
  DEEPSEEK_BASE_URL=https://api.deepseek.com
  DEEPSEEK_MODEL=deepseek-chat
  ```

### 3. Images (one article image → unified brand system → three platform images)
- Unified brand: deep teal `#073B40`, yellow accent `#FFC440`, white logo chip with trimmed transparent/white margins (uses `we2Tech_logo3.png`). One message per image: topic icon badge + kicker + Chinese headline (18–28 characters) + article image card + brand footer. No caption paragraphs on images, no text over full-bleed news photos.
- **Candidate image pipeline** (`rss.js` + `content.js`):
  1. Fetch article HTML and extract candidate images: `og:image`, `twitter:image`, JSON-LD image, `link rel=image_src`/preload, and large in-article `<img>` (including `srcset`).
  2. Drop bad candidates by URL/name (logo/icon/avatar/sprite/tracking/pixel/favicon/etc.), SVG/GIF and tiny attrs.
  3. Probe actual bytes with `scripts/inspect-images.py` (Pillow); keep images `>= 800×450`, aspect ratio `0.8–2.4`, `>= 5KB` (max 8 probed).
  4. Dedupe visually similar images via 64-bit dHash (`scripts/inspect-images.py`) and rank by source (rss/og/twitter), resolution, landscape ratio, article position and keyword relevance.
  5. Store top 4 in `draft.imageCandidates`; auto-pick best as `draft.articleImageUrl`. Drafts UI shows related-image thumbnails; each platform tab (`Instagram` / `Threads` / `LinkedIn`) can pick its own source (`draft.platformSourceImages`), plus “Use current image for all 3 platforms” and manual URL/override inputs. New drafts auto-assign different candidates per platform where available; single-image posts use platform-specific crops/focal points.
  6. No suitable image → topic-matched we2Tech own project cover (`we2tech-fallback`); if compose has no usable image (or download fails) → **pure brand text card** (no photo; large topic icon + headline + brand footer).
- Creating a draft also uses Open Graph metadata to fill missing summaries/publishers.
- DeepSeek rewrite returns `imageKicker`, `imageHeadline`, `imageKickerEn`, `imageHeadlineEn`, `imageServiceLine`, `threadsPrompt`, `imageTopicIcon` (one of `ai/mobile/web/cloud/ecommerce/security/data/iot/community/general`). Chinese image copy is stored in `draft.imageCopy` (used by **Threads**); English image copy is stored in `draft.imageCopyEn` (used by **Instagram** and **LinkedIn**). Both are editable in the Drafts UI (including the topic icon select). Chinese headline max 28 visible chars; English headline max 64 visible chars.
- **Generate 3 preview images** renders `scripts/post-image.html` with **headless Chromium** (`scripts/render-post-image.js`, CDP via `ws`) at the exact platform size, waits for image + fonts + `body[data-ready="1"]`, exports JPEG q90:
  - **Instagram** — `1080×1350` (4:5): logo chip, yellow kicker, white headline, rounded article image card, footer `@we2tech • we2tech.pro`.
  - **Threads** — `1080×1080` (square): top image card with logo chip overlay; kicker + headline + footer below.
  - **LinkedIn** — `1200×627` (landscape): left logo/kicker/headline/footer; right rounded article image card.
- **Weekday backdrop themes** (same brand family):
  - `project` (Mon): blueprint grid pattern; kicker `PROJECT INSIGHT • 項目洞察`.
  - `insight` (Wed): node-network dots/lines; kicker `TECH INSIGHT • 科技洞察`.
  - `tip` (Fri): yellow checklist lines; kicker `PRACTICAL TIP • 實用貼士`.
- Always: `#073B40` teal, `#FFC440` yellow accent bar/kicker, standalone we2Tech icon logo (`src/assets/we2Tech/we2Tech_logo.png`, no white container), white headline (Noto Sans TC, auto-shrinks to max 3 lines), branded gradient fallback if image fails. Image focal point configurable per draft (CSS `object-position`; defaults IG 50% 50%, Threads 50% 34%, LinkedIn 42% 50%).
- **Optional phone mockup layout** (`draft.imageCopy.mockup: "phone"` + `badges` up to 3 + Threads `question`): replaces the article photo with CSS Feed / Events / Offers phone screens on a deep-teal blueprint card. No caption text, URL, or title is overlaid on the visual. Instagram: logo, kicker, headline, mockup card, up to 3 yellow pills, footer. Threads: mockup card top half; kicker, headline, question, pills, footer below. LinkedIn: left copy + pills, right mockup card. Toggle in the Drafts preview controls (`Phone mockup + 3 badges`); always renders locally, never uploads.
- Per-platform copy override: `draft.imageCopyOverrides.<platform>` can override `kicker`, `headline`, `badges`, `mockup`, `question`, or `theme` for one platform without changing the other platforms (e.g. a one-off Chinese Instagram headline while LinkedIn keeps English).
- Layout by image source:
  - **we2tech.pro own-site images** (project/case pages, og-image): `overlay` layout — source image is full-bleed background with a teal scrim, kicker + headline + logo overlaid on the image (title on image). Detected automatically in `scripts/render-post-image.js` by hostname; can be forced with `--layout overlay|card`.
  - **External article/news images**: `card` layout — image stays inside the rounded card with shadow, headline on the teal backdrop above it (no text on third-party photos). If an overlay source image fails to load, renderer falls back to the card layout.
- Each composed JPEG is saved locally in `.console-data/media/` as `<draftId>-<platform>.jpg`. **Generate 3 preview images** and auto-pipeline dry runs never upload to CDN.
- Cloudinary upload happens **only inside `publishDraft`** when the post is actually published (existing local preview files are uploaded directly; missing/stale ones are composed then uploaded). Public IDs `<draftId>-<platform>` in folder `we2tech/social` (env `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`, `CLOUDINARY_FOLDER`). Each platform image records an `inputKey` hash of source image + image copy + topic icon; stale images are regenerated at publish.
- Drafts store `platformImages.{instagram,threads,linkedin}` (`file`, `url`, dimensions, compose time). Publisher uses each platform's own image URL; the UI shows per-platform tabs/previews/links, and Queue/Drafts previews show each platform's own image + caption.
- A public image URL override replaces all three platform images (and bypasses branded images).
- **Live verification**: after `media_publish` (Instagram/Threads), the console requires the returned media ID to resolve and appear in the account's live media/threads list before marking it published. Failed verification leaves the platform failed and the draft retryable. Drafts has **Verify published** to reconcile existing statuses (non-live posts are marked failed and unlocked, with history annotated).
- Publishing auto-generates + uploads any missing platform images before posting. News article photos are only used as source imagery at the operator's choice.

### 4. Approval, scheduling & publishing
- **Preview before publishing**: Drafts tab has a **Preview post** button (uses current unsaved editor text/image); Queue tab shows a scheduled/queued thumbnail plus **Preview post** to expand the image and each platform's caption with scheduled time.
- **History tab**: entries are grouped by draft into published-post cards. Each card shows the latest status per platform, a direct **View on Instagram / Threads / LinkedIn** link when published, and an **Attempt history** button for retries/errors.
- Editing captions, languages, platforms or images resets approval and clears any schedule.
- **Approve draft** marks it approved; **Approve & schedule** saves the current edits, approves and sets `scheduledAt`; **Publish now** requires approved state.
- Publishing runs per selected platform; each platform gets its own result (`ok`, post ID, permalink or error).
- Partial failure keeps successful platform results. Retrying skips platforms already published and retries only the rest.
- Draft statuses: `draft`, `approved`, `scheduled`, `published`, `partial`, `failed`.
- Every attempt is saved in local publish history (`social.json`, last 100; token-free fields such as draft title, text, image URL, per-platform results, triggeredBy).
- The legacy `POST /api/console/publish` quick-post endpoint remains available but the UI uses the draft workflow (`POST /api/console/content`).

### 5. Local scheduled worker (Ubuntu `brian-ubuntu` box)
Worker script: `scripts/console-worker.js`
- Calls `POST ${CONSOLE_URL}/api/console/worker`; the endpoint publishes approved drafts whose `scheduledAt <= now`, updates per-platform results/status and records history with `triggeredBy: 'worker'`.
- One-shot by default (for systemd timer/cron); `--loop` runs continuously for local tests.
- The console UI Queue tab shows last worker check time, due count and any scheduled/partial/failed drafts.

systemd user units are in `scripts/ubuntu/`:
- `we2tech-console.service` — Next production server on port `3130`
- `we2tech-console-worker.service` — one-shot worker call (publishes due scheduled drafts)
- `we2tech-console-worker.timer` — runs the worker every minute
- `we2tech-console-auto.service` / `.timer` — runs the full auto content pilot every 5 minutes (prepares at the slot; publishes each platform at its own staged time)

### 6. Fully automatic content pilot (`CONSOLE_AUTO_ENABLED=true`)
`scripts/console-auto-worker.js` → `POST /api/console/auto` → `src/lib/console/auto.js`. Each pipeline run (`runAutoPipeline`):
1. Weekly prep slots: when `CONSOLE_AUTO_SLOTS` is set (e.g. `1,3,5@09:00` HKT = Mon/Wed/Fri 09:00), the draft is prepared during a slot grace window (`CONSOLE_AUTO_SLOT_GRACE_MINUTES`, default 120) and `CONSOLE_AUTO_MAX_PER_WEEK` (default 3 rolling days limit when set) is enforced. Otherwise returns `skipped: off-slot|slot-done|weekly-limit` with `nextEligibleAt`.
   - Theme by weekday HKT: **Mon = project** (own project/case only; falls back to a rotating own team/process post from `https://we2tech.pro/about` so Monday never skips), **Wed = insight** (RSS tech news only; own site excluded), **Fri = tip** (own FAQ / services / blog first, then how-to/guide articles). Theme is passed to `createDraft` and stored in `draft.imageCopy.theme`; DeepSeek rewrite preserves it.
   - Platform publish times: `CONSOLE_AUTO_PLATFORM_TIMES` (e.g. `linkedin@09:30,instagram@12:30,threads@12:30` HKT) stages the approved auto draft: each connected platform publishes at its own time via `publishDraft`, and the draft stays `partial` until all enabled platforms succeed. If a platform fails it retries up to 3 times within the slot grace window. The timer must run frequently (repo unit: every 5 minutes).
2. Also enforces `CONSOLE_AUTO_MIN_INTERVAL_HOURS` (default **12h**) since the most recent successful platform publish before preparing a new post; otherwise returns `skipped: interval` with `nextEligibleAt`.
3. Refreshes all enabled sources at most every `CONSOLE_AUTO_FETCH_MINUTES` (default 60) and dedupes.
4. Ranks unused candidates by source priority, relevance keywords, recency, article image availability and summary length; excludes negative/off-topic keywords (movie, gift guide, celebrity, etc.).
5. Creates a draft → DeepSeek rewrite (Threads always Traditional Chinese; every caption ends with the single CTA `DM「PROJECT」` / `DM "PROJECT"`; Threads = 1–2 句觀點 + 互動提問, IG = short points + hashtags, LinkedIn = professional insight + source link + hashtags) → three per-platform branded local previews (IG 1080×1350, Threads 1080×1080, LinkedIn 1200×627) with no Cloudinary upload yet.
6. Enables only currently connected platforms with captions, approves, records staged publish times, then publishes each platform when due (Cloudinary upload happens inside `publishDraft` at that moment), with history `triggeredBy: 'auto'`.
7. If an item has no usable article image, it is recorded in `meta.autoSkipped` and the next candidate is tried (up to 3). Transient prep failures (DeepSeek/network) abort the run without marking the item skipped, so the next timer run retries it. Publish failures keep the draft in `partial`/`failed` (retried up to 3 times within grace).
8. Writes `meta.auto` (`lastCheckAt`, `lastPrepared`, `lastResult`, `nextEligibleAt`, `lastError`, `fetchResults`) shown in the Queue tab.
9. Drafts tab preview cards have a compact per-platform **image check** control: swap to an article candidate / custom URL, or regenerate the preview. Swaps render local previews only, upload nothing, and keep the current approval/schedule so a prepared auto post can still publish after the image is corrected.

Environment:
```bash
CONSOLE_AUTO_ENABLED=true
CONSOLE_AUTO_MIN_INTERVAL_HOURS=12
CONSOLE_AUTO_FETCH_MINUTES=60
CONSOLE_AUTO_MAX_AGE_HOURS=168
CONSOLE_AUTO_SOURCE_IDS=          # empty = all enabled sources; or comma-separated source ids
CONSOLE_AUTO_SLOTS=1,3,5@09:00
CONSOLE_AUTO_PLATFORM_TIMES=linkedin@09:30,instagram@12:30,threads@12:30
```
Test dry run (creates draft + rewrite + image, no approve/publish):
```bash
curl -s -X POST http://127.0.0.1:3130/api/console/auto \
  -H 'content-type: application/json' -d '{"dryRun":true,"force":true}'
```
Note: with auto publish enabled, AI captions are published without manual approval by design (operator chose "all auto"); review results/history regularly.

**Ubuntu deployment** (private box at `brian-ubuntu.local` / `192.168.0.88` / `100.82.173.18`; **currently installed at `~/we2tech`**, console service + worker timer enabled):
```bash
# on brian-ubuntu
mkdir -p ~/.local/state/we2tech-console
cd ~
git clone --depth 1 https://github.com/brianomad/we2Tech.git we2tech
cd we2tech
npm ci
npm run build

# .env.local (chmod 600) is copied from the Mac; include:
#   CONSOLE_ALLOW_PRODUCTION=true
#   CONSOLE_ALLOWED_HOSTS=brian-ubuntu.local,brian-ubuntu,192.168.0.88,100.82.173.18,localhost,127.0.0.1
#   plus platform tokens/keys copied from the Mac .env.local
# .console-data/social.json is copied from the Mac with chmod 600.

mkdir -p ~/.config/systemd/user
cp scripts/ubuntu/we2tech-console.service ~/.config/systemd/user/
cp scripts/ubuntu/we2tech-console-worker.service ~/.config/systemd/user/
cp scripts/ubuntu/we2tech-console-worker.timer ~/.config/systemd/user/
cp scripts/ubuntu/we2tech-console-auto.service ~/.config/systemd/user/
cp scripts/ubuntu/we2tech-console-auto.timer ~/.config/systemd/user/
systemctl --user daemon-reload
systemctl --user enable --now we2tech-console.service
systemctl --user enable --now we2tech-console-worker.timer
systemctl --user enable --now we2tech-console-auto.timer
```
On the Ubuntu `.env.local` add:
```bash
CONSOLE_AUTO_ENABLED=true
CONSOLE_AUTO_MIN_INTERVAL_HOURS=12
CONSOLE_AUTO_FETCH_MINUTES=60
CONSOLE_AUTO_SLOTS=1,3,5@09:00
CONSOLE_AUTO_PLATFORM_TIMES=linkedin@09:30,instagram@12:30,threads@12:30
```
Access the private console at **`http://brian-ubuntu.local:3130/console`** (LAN) or `http://100.82.173.18:3130/console` (Tailscale). It is not deployed to Vercel and returns 404 on the public domain or any unlisted Host header.

Useful Ubuntu commands:
```bash
systemctl --user status we2tech-console.service
systemctl --user list-timers we2tech-console-worker.timer
journalctl --user -u we2tech-console.service -n 50 --no-pager
tail -n 30 ~/.local/state/we2tech-console/worker.log
# after a git push:
cd ~/we2tech && git pull --ff-only && npm run build && systemctl --user restart we2tech-console.service
```
The Ubuntu `.console-data/social.json` and `.env.local` are mode `600` and must be kept in sync manually with the Mac if tokens change (copy via `scp`).

**Mac local `localhost:3000/console` redirect**: Mac `.env.local` sets `CONSOLE_PRIMARY_URL=http://localhost:3130/console`, so the local Mac console (which has separate empty data and is not polled by the Ubuntu worker) redirects to the primary Ubuntu console. Use `http://localhost:3000/console?local=1` only if you intentionally want the separate Mac dev copy.

**Mac localhost tunnel to Ubuntu console**: an SSH tunnel LaunchAgent `~/Library/LaunchAgents/com.we2tech.console-tunnel.plist` forwards Mac `127.0.0.1:3130` → `brian-ubuntu.local:3130`. Open **`http://localhost:3130/console`** on the Mac (works even if `.local` mDNS fails in the browser). Check it with:
```bash
launchctl print gui/$(id -u)/com.we2tech.console-tunnel | grep -E 'state =|pid ='
curl -I http://localhost:3130/console
```
Restart `npm run dev` after changing `CONSOLE_PRIMARY_URL` in `.env.local` so `localhost:3000/console` redirects to the tunnel URL.

## API routes & files

- `src/pages/console.js` — local-only page guard
- `src/components/console/social-console.js` — shell, tabs, connections, history
- `src/components/console/content-workflow.js` — Sources / Drafts / Queue UI
- `src/lib/console/store.js` — connection store, status, media options, local guard
- `src/lib/console/social.js` — Instagram / Threads / LinkedIn publish, test and refresh
- `src/lib/console/content-store.js` — `.console-data/content.json` + media dir
- `src/lib/console/sources.js` — source definitions + server-side fetchers
- `src/lib/console/rss.js` — RSS/Atom parser + Open Graph article image extraction
- `src/lib/console/content.js` — drafts, DeepSeek rewrite, image compose/upload, publish queue, worker
- `src/lib/console/auto.js` — fully automatic content pilot (sources → draft → rewrite → image → publish)
- `src/pages/api/console/content.js` — content workflow actions
- `src/pages/api/console/media.js` — local media preview
- `src/pages/api/console/worker.js` — due-draft worker endpoint
- `src/pages/api/console/auto.js` — auto pilot endpoint
- `scripts/post-image.html` — HTML/CSS branded template (3 platforms, 3 weekday themes, auto-shrink headline, branded fallback)
- `scripts/render-post-image.js` — headless Chromium CDP renderer → exact-size JPEG q90 (`CHROME_BIN` auto-detected; Mac/Ubuntu Chrome)
- `scripts/compose-social-image.py` — legacy Pillow composer (kept for reference; no longer used by console)
- `scripts/inspect-images.py` — probe candidate image dimensions + dHash with Pillow
- `scripts/console-worker.js` — worker client (`npm run console:worker`, `console:worker:loop`)
- `scripts/console-auto-worker.js` — auto pilot client (`npm run console:auto`, `console:auto:loop`)
- `scripts/ubuntu/*` — systemd user units for the Ubuntu worker

## Content safety rules
- No fabricated case studies, client names, quotes, results, reviews or statistics.
- AI rewrite is optional and manual-approval gated; Threads captions are Traditional Chinese.
- Do not copy source articles; drafts are original commentary with attribution link.
- Never commit `.env.local`, `.console-data/` or Cloudinary/DeepSeek/LinkedIn secrets.
