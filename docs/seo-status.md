# SEO Status (single source) — we2tech.pro

Last updated: 2026-12-19  
Owner-confirmed: contact test email received; GSC sitemap discovered 285; Bing sitemap discovered 285.

## DONE

- [x] Reviews live on `/`, `/zh/`, `/zh-cn/`, `/about`, `/zh/about`, `/zh-cn/about` (4 approved GBP reviews + Google link + `Review`/`ItemList` schema). No fabricated data; dates omitted.
- [x] 5th review excluded (Google-translated text only; needs original Italian if ever added).
- [x] GBP public link: `https://maps.app.goo.gl/wXp7nY4eehW1LuKb9`.
- [x] Sitemap live: `https://we2tech.pro/sitemap.xml` (**285 URLs**). `/team` excluded while empty.
- [x] RSS live: `https://we2tech.pro/feed.xml` (**23 items**).
- [x] GSC sitemap: **Success**, last read **2026-12-18**, discovered **285**.
- [x] Bing sitemap: **Success**, last crawl **2026-12-17**, discovered **285**.
- [x] GSC indexing snapshot: **136 indexed** (last update 2026-12-14). Not-indexed reasons not reviewed yet.
- [x] Crawl/SEO basics: branded 404, `www`→apex 308, robots points to sitemap, canonicals/hreflang (`en-HK`/`zh-HK`/`zh-CN`/`x-default`) OK.
- [x] Structured data: FAQPage + visible FAQ, Article, Service, Breadcrumb, Organization/ProfessionalService/WebSite/Review schema.
- [x] Perf/UX code: 412 WebP assets, hero WebP preload, service hero WebP imports, header/service hero width+height set, webpack supports `.webp`.
- [x] Contact form: on-page success confirmed; **test email delivery confirmed received** by owner.
- [x] Directory profiles fixed by owner (DesignRush/GoodFirms).
- [x] PageSpeed mobile baseline (2026-12-18): Home 96 / Service 88 / Case 99 / Blog 100 (SEO 100 all; Accessibility 96 all).
- [x] GSC “Not indexed” reasons reviewed: 14 noindex (expected case/event pages), 2 redirects (`/zh/`, `/zh-cn/` 308s), 1 404 (literal placeholder), 21 crawled-not-indexed (normal backlog). No code fix needed.
- [x] Team decision: keep generic “By the we2Tech team” byline; keep `/team` unused/noindex.
- [x] IT service pages strengthened for Hong Kong intent (`/services/it-consulting-security`, `/services/it-staffing-outsourcing`, all 3 locales): HK titles/descriptions, keyword H1 (“IT Consulting in Hong Kong” / “IT Outsourcing in Hong Kong”), audience block, lower-competition scenario sections (IT assessment, security review, cloud migration, small-business IT support, IT outsourcing/staffing for HK SMEs), expanded scope, 5 FAQs each, cross-links.
- [x] Pillar guide added in all 3 locales: `/blog/it-consulting-outsourcing-hong-kong-guide` (consulting vs outsourcing vs managed support, internal vs external IT, assessment scope, cloud migration, security basics, partner selection, cost scoping, internal links to IT services + contact).
- [x] IT guide FAQ added in all 3 locales with visible FAQ + `FAQPage` JSON-LD; blog validator supports optional post FAQ.
- [x] Internal links strengthened: blog posts now include all 4 extra services (including IT staffing & outsourcing) in related links; `choose-software-development-company-hong-kong` and `how-to-choose-a-web-development-company-in-hong-kong` link to both IT services and the guide in all 3 locales.
- [x] Schema/local consistency fixed: ProfessionalService hours `Mo-Fr 09:00-17:00`, real Cheung Sha Wan geo coordinates, updated description, `sameAs` includes LinkedIn + Google Maps; Organization `sameAs` updated.
- [x] Content freshness: posts support `updated` date; visible “Last updated” on edited posts; `modifiedTime` meta, Article `dateModified`, and sitemap `lastmod` use `updated`; two edited posts updated to 2026-12-19.
- [x] Duplicate/overlong meta fixed: 8 duplicate zh/zh-cn titles differentiated (careers + 7 case pages); 4 overlong EN blog titles shortened; contact description trimmed; validator checks `updated` date.
- [x] Case pages strengthened (owner chose to keep all 144): all 48 indexable cases × 3 locales now have module-by-module “What we built”, solution blueprint cards derived from tags, production scope + customisation checklists, related service links, 4 visible FAQs + FAQPage schema, and ~600–660 English words (previously ~311). Non-indexable cases also receive the richer template but remain noindex.

## TO DO (owner)

- [ ] **Request indexing — PENDING only (URL Inspection quota reset needed)**. All other requested URLs are done; these 4 are **not yet requested** (GSC: “URL is unknown to Google”; live 200 and present in sitemap):
  - [ ] https://we2tech.pro/blog/choose-software-development-company-hong-kong
  - [ ] https://we2tech.pro/zh/blog/choose-software-development-company-hong-kong
  - [ ] https://we2tech.pro/blog/how-to-choose-a-web-development-company-in-hong-kong
  - [ ] https://we2tech.pro/zh-cn/blog/how-to-choose-a-web-development-company-in-hong-kong
- [ ] **Optional 5th review** — only if you paste original Italian text for `Ip Hang Tsz葉杏梓` (no Google translation).
- [ ] **GSC query review** — sort Queries by Impressions, find positions 5–20, tune matching titles/H1/content.

## TO DO (code, only if requested)

- [ ] Fix Lighthouse contrast issues (Accessibility 96) — needs design-safe colors.
- [ ] Investigate blog console error (BP 96). `llms.txt`/ARD manifest = low priority.
- [ ] Further pillar guides based on real GSC queries.

## NOT DOING (unless asked)

- [ ] Gmail App Password rotation — owner said ignore.
