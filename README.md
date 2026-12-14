# we2Tech — Official Website

Marketing and SEO website for **we2Tech Ltd** (https://we2tech.pro), a Hong Kong-based development team building mobile apps, websites, UI/UX design and cloud systems.

Built with Next.js 9.5.3 + React 16 + theme-ui. Deploys automatically to Vercel from the `master` branch.

## Tech Stack

| Area        | Technology                                              |
| ----------- | ------------------------------------------------------- |
| Framework   | Next.js 9.5.3 (serverless target)                       |
| UI          | React 16.13, theme-ui, emotion                           |
| Animations  | framer-motion, react-scroll, react-stickynode           |
| Icons       | react-icons                                             |
| SEO         | next-sitemap, custom SEO component, JSON-LD schemas      |
| Forms       | Serverless API route (Google Sheets via `googleapis`)    |
| Analytics   | react-ga (`NEXT_PUBLIC_GA_ID`)                          |
| Blog bot    | Node.js script + GitHub Actions + OpenAI (news rewrite + translation) |

## Getting Started

```bash
# install dependencies (uses legacy-peer-deps via .npmrc)
npm install

# development server (http://localhost:3000)
npm run dev

# production build
npm run build

# start the production server
npm run serve
```

> **Important:** this project runs an old toolchain (Next 9.5.3 / webpack 4) on a modern Node. The build script already sets `NODE_OPTIONS=--openssl-legacy-provider`, which is required (webpack 4 uses MD4). Vercel requires **Node 26.x** (declared in `package.json` `engines`); Vercel rejects older/discontinued versions before the build starts.

If you start the server manually, e.g. for local verification:

```bash
pkill -f 'next start'; pkill -f 'next-server'; sleep 2
npx next start -p 3777
```

## Project Structure

```
├── blog-posts/                # 200 queued blog posts (plain text, parsed by the bot)
├── public/
│   ├── images/cases/          # 200 case-study photos (case-<id>.jpg)
│   ├── favicon.ico/.png       # company-logo favicons
│   ├── og-image.png           # social share image (1200x630)
│   └── sitemap.xml            # auto-regenerated on every build (next-sitemap)
├── scripts/blog-bot/
│   └── index.js               # publishes queued posts into blog-data.json + commits
├── .github/workflows/
│   └── blog-bot.yml           # cron (1st & 15th, 02:00 UTC) + manual dispatch
└── src/
    ├── pages/
    │   ├── index.js           # home page
    │   ├── cases.js           # case studies (200 anonymized projects, paginated + modal)
    │   ├── contact.js         # contact page
    │   ├── faq.js             # FAQ page
    │   ├── blog.js            # blog listing
    │   ├── blog/[slug].js     # individual blog post
    │   ├── services/          # 5 service pages (mobile, web, ui-ux, server, maintenance)
    │   ├── api/submit.js      # POST endpoint → Google Sheets (contact form)
    │   ├── _app.js            # providers, GA init, global CSS
    │   └── _document.js       # HTML shell, favicon links
    ├── components/            # header, footer, seo, json-ld, layout, service-blocks, ...
    ├── sections/              # home-page sections + page sections
    │   ├── cases.js           # case grid + detail modal + pagination
    │   ├── case-data.js       # 200 case entries (id/title/summary/tags/detail/tech)
    │   ├── blog.js            # blog listing section
    │   └── contactUs.tsx      # contact form section
    ├── data/blog-data.json    # all published blog content (single source of truth)
    ├── contexts/              # sticky + drawer providers
    ├── theme/                 # theme-ui theme (teal #008B8B branding)
    └── analytics/index.js     # react-ga helpers
```

### Key files for common tasks

| Task                                    | File                                            |
| --------------------------------------- | ----------------------------------------------- |
| Edit case list / add a case             | `src/sections/case-data.js`                     |
| Case card layout / modal / pagination   | `src/sections/cases.js`                         |
| Add or edit service page content        | `src/pages/services/*.js`                       |
| Home page section order                 | `src/pages/index.js`                            |
| Footer (address, links, sections)       | `src/components/footer/footer.js`               |
| Nav menu / Services dropdown            | `src/components/header/header.js` + `header.data` |
| SEO meta / structured data              | `src/components/seo.js`, `src/components/json-ld.js` |
| FAQ questions (also feeds JSON-LD)      | `src/sections/faq.js`                           |
| Blog content store                      | `src/data/blog-data*.json`                      |
| Events store / calendar                 | `src/data/events.json`, `src/sections/events.js` |
| Content bot sources                     | `scripts/blog-bot/sources.js`                   |

## Content pipeline (auto-publishing)

The bot has two modes.

### `ingest` (default): news + events

1. Reads the curated source list in `scripts/blog-bot/sources.js` (RSS/Atom only).
2. Dedupes against `scripts/blog-bot/seen.json` (canonical URL + headline fingerprint).
3. Ranks items by editorial relevance and filters banned topics.
4. Asks OpenAI to write an original article (never a rewrite of the source text)
   and to translate it into Traditional and Simplified Chinese.
5. Validates the result, then writes:
   - `src/data/blog-data.json` (English)
   - `src/data/blog-data-zh.json`
   - `src/data/blog-data-zh-cn.json`
   - `src/data/events.json`

Anything that fails validation is dropped, not published.

### `queue`: the hand-written backlog

Queued posts live in `blog-posts/*.txt` with YAML-style headers (`slug:`,
`title:`, `description:`, `category:`, `tags:`) followed by `===BODY===`
markdown and `===BLOG-END===`. These are English-only and are published as-is.

### Events

Events are **structured data, never model-generated** — a hallucinated date or
venue is the worst possible failure. Add them to
`scripts/blog-bot/events-source.json`:

```json
[
  {
    "slug": "cyberport-venture-day-2026",
    "url": "https://example.com/register",
    "start": "2026-03-14T14:00:00+08:00",
    "end": "2026-03-14T18:00:00+08:00",
    "venue": { "name": "Cyberport", "address": "100 Cyberport Road" },
    "price": "Free",
    "source": { "name": "Cyberport", "url": "https://www.cyberport.hk" },
    "title": { "en": "Venture Day", "zh": "創業日", "zh-cn": "创业日" },
    "summary": { "en": "...", "zh": "...", "zh-cn": "..." }
  }
]
```

Past events are pruned automatically.

### Hand-written translations

`manual-translations/<locale>/*.json` holds human translations keyed by slug.
Apply them with `npm run translations:apply`, which verifies that each
translation mirrors the English block structure exactly before writing
`blog-data-zh.json` / `blog-data-zh-cn.json`. This is the no-API path: the bot's
`translate.js` is only used when `BLOG_BOT_ENABLED=1`.

### Environment variables

| Env var                 | Purpose                                                   | Default       |
| ----------------------- | --------------------------------------------------------- | ------------- |
| `BLOG_BOT_ENABLED`      | `0` = do nothing (workflow defaults to `0`)               | enabled       |
| `BLOG_BOT_COUNT`        | Posts per run (hard-capped at 5)                          | `2`           |
| `BLOG_BOT_CONTENT_MODE` | `ingest` or `queue`                                       | `ingest`      |
| `BLOG_BOT_DRY_RUN`      | `1` = fetch/select only, no model calls, no writes        | off           |
| `BLOG_BOT_SMOKE`        | `1` = one tiny completion to validate the key, then exit  | off           |
| `BLOG_BOT_NO_COMMIT`    | `1` = write files only, caller handles git                | off           |
| `BLOG_BOT_MONTHLY_CAP`  | Max sourced posts per rolling 30 days                     | `100`         |
| `BLOG_BOT_MAX_AGE_DAYS` | Ignore feed items older than this                         | `10`          |
| `OPENAI_API_KEY`        | Required for `ingest`                                     | —             |
| `OPENAI_MODEL`          | Model used for composition + translation                  | `gpt-4o-mini` |

### Operations

- The workflow (`.github/workflows/blog-bot.yml`) runs daily at 02:00 UTC.
- Set the repository variable `BLOG_BOT_ENABLED=1` to switch it on. Until then
  every run is a no-op.
- Before enabling, verify the key with a manual **smoke** run:
  `gh workflow run blog-bot.yml -f mode=smoke`. Smoke mode works even while the
  pipeline is disabled, and publishes nothing.
- The workflow runs `lint.js`, then the bot, then `npm run build` as a **gate**.
  Nothing is committed if the build fails.
- `.github/workflows/ci.yml` runs the content check and build on every push/PR.
- Roll back bad content with `git revert` — all content is committed JSON.

Local dry run (no API key needed):

```bash
npm run blog:dry
```

> Note: GitHub disables scheduled workflows after 60 days of repo inactivity.

## Legacy note (removed)

The previous bot only wrote `src/data/blog-data.json`. Because locale paths were
generated from the English slug list, the first publish would have crashed
`next build`. That path is fixed: locale paths are the union of all published
slugs, and a missing translation falls back to English.

## Environment Variables

| Variable                 | Used by                                  |
| ------------------------ | ---------------------------------------- |
| `NEXT_PUBLIC_GA_ID`      | GA4 measurement ID (`G-…`) for gtag       |
| `GOOGLE_CLIENT_EMAIL`    | Contact form → Google Sheets (service account) |
| `GOOGLE_PRIVATE_KEY`     | Contact form → Google Sheets (service account) |
| `GOOGLE_SHEET_ID`        | Contact form → Google Sheets (spreadsheet ID) |
| `SMTP_HOST`              | Contact form → email (nodemailer SMTP host) |
| `SMTP_PORT`              | Contact form → email (default `465`)     |
| `SMTP_USER`              | Contact form → email (SMTP auth user)    |
| `SMTP_PASS`              | Contact form → email (SMTP auth password/app password) |
| `EMAIL_TO`               | Contact form → email recipient (default `enquiry@we2tech.pro`) |
| `EMAIL_FROM`             | Contact form → email sender (defaults to `SMTP_USER`) |

## SEO

- Canonical URLs + hreflang (`en-HK` / `zh-HK` / `zh-CN` + `x-default`) on all pages.
- JSON-LD: `Organization`, `ProfessionalService`, `SiteNavigationElement`, `FAQPage`, `Service`, `BreadcrumbList`, `Article`, `NewsArticle`, `Event`.
- `next-sitemap` regenerates `public/sitemap.xml` + robots.txt on every build. Per-post `lastmod`, tiered priorities, and empty event pages are excluded.
- Social share image: `public/og-image.png`.
- Services hub at `/services` (plus `/zh/services`, `/zh-cn/services`).
- Additional services: `/services/hardware-iot-development`, `/services/event-technology`, `/services/it-consulting-security`, `/services/it-staffing-outsourcing` (all localized).
- Company pages: `/about` and `/careers` (localized).
- Legal pages: `/privacy` and `/terms` (localized). The copy is a general template and should be reviewed by a lawyer.
- GA4 loads only when `NEXT_PUBLIC_GA_ID` is set; no ID means no script and no requests.

### Case-page indexation

200 demo case pages are generated from a small set of paragraph templates. To
avoid shipping near-duplicate pages, only the first 3 cases per primary tag are
indexable (`src/data/indexable-cases.json`); the rest stay live and linked but
carry `noindex,follow` and are excluded from the sitemap.

Regenerate after adding/changing cases:

```bash
npm run cases:index            # default 3 per tag
CASES_PER_TAG=5 npm run cases:index
```

## Deployment

- Push to `master` → Vercel auto-deploys to https://we2tech.pro (45–120s delay).
- Local verification: build with `npm run build`, then `npx next start -p 3777` and curl/grep the pages.
- Static export / Firebase / Netlify configs (`vercel.json`, `netlify.toml`, `firebase.json`) are present but Vercel is the active deployment.
