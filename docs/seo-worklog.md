# SEO Worklog — we2tech.pro

Last updated: 2026-12-18  
Site: https://we2tech.pro  
Stack: Next.js 9.5 (Pages Router), locales `en` / `zh` / `zh-cn`  
Repo: `brianomad/we2Tech` (master)

## Scope

On-site SEO, technical SEO, content/IA, performance, analytics consent and contact-form reliability. No LLM/OpenAI API was used for code or content in this phase.

## Technical SEO

- Fixed EN home metadata, canonicals and hreflang (`en-HK`, `zh-HK`, `zh-CN`).
- Added crawlable language links and canonical self-references.
- Added custom 404 page and `www` -> apex 308 redirect.
- Added RSS feed: `/feed.xml` (23 items after the new pillar guides).
- Added `WebSite`, `Organization`, `ProfessionalService`, `Service`, `BreadcrumbList`, `Article` and `FAQPage` structured data.
- Set `areaServed` to Hong Kong + Worldwide.
- Set `engines.node` to `26.x` to fix the Vercel invalid/discontinued Node version error.
- FAQ answers are rendered in the DOM (CSS collapse), so visible content matches FAQPage structured data.

## Indexation / sitemap

- Sitemap: `https://we2tech.pro/sitemap.xml` (285 URLs after the latest changes).
- `next-sitemap.js` transform handles:
  - case indexation rules
  - empty-events exclusion
  - `lastmod` from blog post dates
  - priority by page type
  - exclusion of `/team` until named profiles are approved
- Case indexation policy:
  - First 3 cases per primary tag are indexable (`src/data/indexable-cases.json`, `npm run cases:index`).
  - Remaining case pages stay live with `noindex,follow` and are excluded from sitemap.

## Content / IA

- Services hub and 4 localized new service pages:
  - Hardware & IoT Development
  - Event Technology
  - IT Consulting & Security
  - IT Staffing & Outsourcing
- Company/legal pages: `/about`, `/careers`, `/privacy`, `/terms`.
- Localized industry pages (`/industries` + detail pages) for fintech, healthcare, logistics and retail.
- Expanded pillar posts (en/zh/zh-cn):
  - `how-much-does-mobile-app-cost-hong-kong`
  - `how-much-does-website-cost-hong-kong`
- New pillar guides (en/zh/zh-cn):
  - `iot-hardware-product-development-guide`
  - `wordpress-vs-custom-web-development`
  - `event-app-checklist`

## Internal links

- `src/sections/explore.js` adds a three-column internal-links block to home and services pages:
  - Guides (new pillars)
  - Industries (hub + fintech/healthcare/logistics/retail)
  - Capabilities (hardware/IoT, event tech, IT consulting/security, IT staffing/outsourcing)
- `src/components/service-related-links.js` adds context-aware related links to all 9 service pages (original 5 + extra 4), pointing to relevant pillar guides, industries and sibling services.

## FAQ content / schema

- Added 5 FAQs to each of the original 5 service pages in all 3 locales:
  - mobile app development
  - web app development
  - UI/UX design
  - server deployment
  - maintenance & support
- `ServicePage` emits `FAQPage` JSON-LD from the same visible FAQ content.
- `ServiceFAQ` and `DirectAnswers` keep answers in the DOM and collapse with CSS, improving crawlability and reducing layout shift.

## Server deployment improvements

- Tightened SEO title/description/keywords around Hong Kong server deployment, cloud hosting and server migration.
- Added “Server Migration” to common deployment components.
- Expanded assessment step to cover cloud cost and migration risks.
- Added an FAQ covering cloud provider choice, low-downtime migration, CI/CD, security/backups and post-deployment support.
- No fabricated claims or client proof were added.

## Reviews / testimonials

- `src/data/reviews.js` is the data source for a reviews section.
- `src/components/reviews.js` renders review cards + `ItemList`/`Review` JSON-LD only when both `googleUrl` and approved review texts are supplied.
- Section is wired into the homepage and About page but stays hidden until data is provided.
- Do not fabricate names, ratings, dates or review text.

## Team / author pages

- `src/data/team.json` + `src/data/team.js` hold approved team/author profiles.
- `/team`, `/zh/team`, `/zh-cn/team` are generated with `TeamPage`; the page is `noindex` and excluded from sitemap until at least one approved profile exists.
- Footer includes a localized Team link once data is available.
- Blog bylines use a named author with a `/team` link when `post.author` matches a team member; otherwise they keep the generic “we2Tech team” byline.
- Article JSON-LD switches author from Organization to Person for named authors.

## Performance / UX

- Deferred case demo loading (`next/dynamic`, `ssr: false`).
- Split demo copy into `src/data/case-demos/<id>.json`.
- Added 400w case images and `srcSet`.
- Replaced key nav/card links with `next/link` + `passHref`.
- Added no-JS reveal fallback and reduced-motion support.
- Self-hosted Ubuntu fonts with preload.
- Hero uses a real `<img>` with preload.
- Converted public JPEG/PNG assets to WebP (`npm run images:webp`, `scripts/generate-webp.py`) and added `<picture>` WebP sources to:
  - homepage hero
  - case card images
  - case page hero images
  - original JPEGs remain as fallbacks.
- CSS-only FAQ/DirectAnswer collapse replaces conditional animation mounts, reducing layout shift and matching structured data.

## Analytics / consent / conversion

- Cookie banner with “Cookie settings” footer control.
- GA4 gated behind consent (`G-TFCZ9M5FFS` default, `NEXT_PUBLIC_GA_ID` in Vercel).
- Contact form shows 429-specific message and mailto/WhatsApp fallback.
- Contact API uses Gmail SMTP and returns safe failure `reason` values.

## Verification

- `npm run build` passes.
- Sitemap contains 285 URLs.
- `feed.xml` contains 23 items.
- Spot-checked built HTML: FAQPage JSON-LD and visible FAQ content present on `/services/mobile-app-development`.
- Reviews section enabled on home (all locales) and `/about` pages with 4 approved GBP reviews; built HTML contains the review cards, Google link and `ItemList` + 4 `Review` schema nodes per page. Exact dates were omitted because Google only shows relative ages; the 5th review was excluded because the available text was a Google translation, not the reviewer's original words.

## Relevant files / scripts

- `src/components/seo.js` — canonical/hreflang/OG/meta
- `src/components/json-ld.js` — structured data (Service/FAQ/Review/Article/etc.)
- `next-sitemap.js` — sitemap transform
- `src/data/indexable-cases.json` — indexable case IDs/slugs
- `src/components/simple-service-page.js` — extra service page template
- `src/data/extra-services.js` — extra service content
- `src/data/industries.js` — localized industry content
- `src/components/blog-post-body.js` — byline, related services, related reading
- `src/sections/explore.js` — internal links on home/services
- `src/components/service-related-links.js` — internal links on service pages
- `src/data/reviews.js`, `src/components/reviews.js` — reviews section (data-gated)
- `src/data/team.json`, `src/data/team.js`, `src/components/team-page.js` — team/author pages
- `scripts/generate-webp.py` — WebP generation
- `src/analytics/index.js`, `src/components/cookie-consent.js`, `src/pages/_app.js`
- `src/pages/api/submit.js`, `scripts/check-smtp.js`, `.env.example`

## Manual / owner actions still required

- [ ] Rotate exposed Gmail App Password, update Vercel `SMTP_PASS` (Secret), redeploy and test `/contact`.
- [x] Confirm Search Console `sitemap.xml` shows Success / discovered count and review Indexing → Pages reasons. (owner confirmed; continue monitoring discovered URLs toward ~285)
- [ ] Confirm Bing Webmaster Tools discovers sitemap URLs after processing.
- [x] Fix directory profile inconsistencies: DesignRush contact email typo, founding year, hourly rate, GoodFirms country = Hong Kong SAR. (owner confirmed)
- [x] Provide GBP public link + 3–5 approved review texts to enable the reviews section. (4 reviews enabled; 5th excluded — needs original untranslated text if it should be added)
- [ ] Provide approved team names/roles/bios/photos to enable `/team` and named author bylines.
- [ ] Provide PageSpeed Insights / field data if further CWV tuning is needed.

## Remaining opportunities

- More pillar guides (WordPress vs custom already added; further guides can be planned from Search Console queries).
- Further Core Web Vitals tuning based on real PageSpeed/Core Web Vitals data.
- Add reviews from Clutch/GoodFirms once collected and approved.
