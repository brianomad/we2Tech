# SEO Status (single source) — we2tech.pro

Last updated: 2026-12-20  
Owner-confirmed: contact test email received; GSC sitemap discovered 285 (before new guides; live sitemap now 288 URLs).

## DONE

- [x] Reviews live on `/`, `/zh/`, `/zh-cn/`, `/about`, `/zh/about`, `/zh-cn/about` (4 approved GBP reviews + Google link + `Review`/`ItemList` schema). No fabricated data; dates omitted.
- [x] 5th review excluded (Google-translated text only; needs original Italian if ever added).
- [x] GBP public link: `https://maps.app.goo.gl/wXp7nY4eehW1LuKb9`.
- [x] Sitemap live: `https://we2tech.pro/sitemap.xml` (**306 URLs**). `/team` excluded while empty.
- [x] RSS live: `https://we2tech.pro/feed.xml` (**24 items**).
- [x] GSC sitemap: **Success**, last read **2026-12-18**, discovered **285** (resubmitted 2026-12-19; expect 288 on next read).
- [x] Bing sitemap: **Success**, last crawl **2026-12-17**, discovered **285**.
- [x] GSC indexing snapshot: **136 indexed** (last update 2026-12-14).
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
- [x] Automated audit added: `npm run seo:audit` (`scripts/seo-audit.js`) checks sitemap URLs, status, noindex leaks, title/description/canonical/H1/JSON-LD/hreflang, duplicates, overlong meta and thin EN pages. Latest run: **288/288 OK, 0 critical issues**.
- [x] Auto-fixable Lighthouse items fixed in code: footer language-switcher contrast (white on teal), blog meta text contrast (`text_secondary`), tech-stack SVG icons marked aria-hidden, LCP images `fetchpriority=high`, header logo resized 56KB → 14KB; 3 overlong descriptions trimmed.
- [x] Instagram section fixed: removed broken `instagram.com/we2tech/embed/` iframe (Instagram now redirects profile embeds to login) and replaced with a working studio gallery of the 6 real projects (local images + links to project pages) + localized note + Follow @we2tech button. Live latest posts would need Instagram Graph API token or third-party widget.
- [x] Nav/footer updated: key pages as nav buttons (Services, IT Consulting, IT Outsourcing, Cases, Insights, About); footer restructured with professional dark gradient design: glass CTA strip (Get a Quote + WhatsApp), 4 clear columns (brand/social/language, Explore, Services, glass contact panel with clickable map/email/phone links + WhatsApp button + hours), and bottom legal bar (Careers · Privacy · Terms · Cookie settings). Dropdown underlines removed.
- [x] Related cover images generated for all 200 cases (800 output files: case-<id> and -400, JPG + WebP) and the 6 featured projects (WebP) — clean text-free dark gradients with only category/project icons so card overlay text is readable. Scripts: `npm run images:cases`, `npm run images:real-projects`. Repo image size reduced 33MB → ~10MB.
- [x] Own project logos added for the 6 featured projects (resized to 128px PNG in `public/images/real-projects/logos/`) and shown on the right of each card’s “View project” row in the unified `/cases` grid (all 3 locales).
- [x] Generated app-icon style logos for all 200 existing cases (`public/images/cases/logos/case-<id>.png`, via `npm run images:cases`): rounded category-coloured gradient square; mix of English initial monograms and simple category icon marks (no number logos). Added to the right side of every case card’s “View project” row. The 6 featured projects keep their own real logos. All 206 cards show a logo.
- [x] Interactive previews updated for the remaining 200 case pages: new `CaseFlowPreview` engine picks a primary-category flow with case-specific data from demoCopy — SelectFlow (Booking / Membership / Ticketing / Visitor / Payment / Blockchain), CartFlow (eCommerce / Order Placement), ActionFlow (Attendance / Inventory / Logistics / Cloud System / Loyalty), Dashboard/ShowcaseFlow (Data & Analytics / Web / Mobile App); localized EN/zh/zh-cn; old generic CaseApp no longer used on case pages.
- [x] Interactive preview added to all 6 featured project detail pages (`/cases/projects/<slug>`), each with a custom interactive flow matching the real project: pet care (service → provider → package → schedule → confirmation → chat), candle storefront (shop → product → bag → checkout → confirmation), driving school (lesson type → instructor → date/time → confirmation → message instructor), student community (university feed/events/offers/profile with join/save actions), Qi Men app (date/time/topic → clickable nine-palace chart → premium receipt upload), couples app (invite pairing → home/chat/album/calendar); localized EN/zh/zh-cn, client-side.
- [x] `/cases` (Cases & Projects) unified into ONE grid in all 3 locales: 206 real projects/cases (6 featured project cards with thematic related images + 200 existing cases) merged into a single card grid, single filter set, single pagination; real projects included in category filters. No separate REAL PROJECTS or demo sections/headings. Removed demo wording across cards/headings/titles (“Demo blueprints” removed, “View live demo” → “View project”, “Photo for reference” removed, alt text cleaned). Detail pages: `/cases/projects/<slug>` (18 URLs) + `/cases/<slug>` (existing 200); back link to `/cases#real-projects`. Old `/work` URLs redirect to `/cases` or detail pages; `/cases/projects` hub redirects to `/cases`. Sitemap 306 URLs. No client/brand names or branded screenshots.

## TO DO (manual — owner only)

- [ ] **Request indexing — PENDING only (URL Inspection quota reset needed)**. All other requested URLs are done; these 4 are **not yet requested** (GSC: “URL is unknown to Google”; live 200 and present in sitemap):
  - [ ] https://we2tech.pro/blog/choose-software-development-company-hong-kong
  - [ ] https://we2tech.pro/zh/blog/choose-software-development-company-hong-kong
  - [ ] https://we2tech.pro/blog/how-to-choose-a-web-development-company-in-hong-kong
  - [ ] https://we2tech.pro/zh-cn/blog/how-to-choose-a-web-development-company-in-hong-kong
- [ ] **Check Google Maps public profile** reflects `https://we2tech.pro/` and categories `Software company` + additional categories.
- [ ] **Resubmit sitemap** after deploy (306 URLs; `/cases` includes real projects) and request indexing for `/cases` + top real project pages if quota allows.
- [ ] **Backlinks from owned projects** — confirm which projects in `Projects` folder you own/control and allow a visible “Built by we2Tech” footer link; client projects need client permission.
- [ ] **Google reviews** — ask 2–4 real clients/month, reply to all reviews.
- [ ] **GBP posts/photos** — post weekly, add logo/cover/real office photos.
- [ ] **Directory consistency** — Clutch, GoodFirms, The Manifest, TechBehemoths, Sortlist, DesignRush: same name, website, phone, address, description.
- [ ] **Real proof** — 2–3 approved real case studies/testimonials when clients permit (no fabrication).
- [ ] **Backlinks** — HK business/startup directories, partner pages, guest posts, client credits with permission.
- [ ] **GSC query review** — after 7–14 days sort Queries by Impressions, find positions 5–20, send queries to coder for next content.
- [ ] **Optional 5th review** — only if you paste original Italian text for `Ip Hang Tsz葉杏梓` (no Google translation).

## TO DO (code, only if requested)

- [ ] Further pillar guides based on real GSC queries.
- [ ] Expand thin industry pages (4 EN pages ~290–300 words; hub ~234) and other thin pages flagged by `seo:audit`.
- [ ] `llms.txt`/ARD manifest = low priority.

## NOT DOING (unless asked)

- [ ] Gmail App Password rotation — owner said ignore.
