# SEO Status — we2tech.pro

Last updated: 2026-12-19 (live checks + owner screenshots/PageSpeed + GSC/Bing refresh)

## DONE

- [x] **Reviews enabled (live):** 4 approved Google reviews shown on `/`, `/zh/`, `/zh-cn/`, `/about`, `/zh/about`, `/zh-cn/about` with Google link and `Review`/`ItemList` JSON-LD. No fabricated reviews; dates omitted because Google shows relative ages only.
- [x] **5th review excluded (intentional):** `Ip Hang Tsz葉杏梓` not published because available text was a Google translation, not the original. Only add if owner provides original Italian text.
- [x] **GBP public link set:** `https://maps.app.goo.gl/wXp7nY4eehW1LuKb9` (verified to we2Tech listing).
- [x] **Sitemap live:** `https://we2tech.pro/sitemap.xml` contains **285 URLs**; `/team` excluded while empty.
- [x] **RSS live:** `https://we2tech.pro/feed.xml` contains **23 items**.
- [x] **GSC sitemap submitted/refreshed:** Success. Last read **Dec 18, 2026**; discovered pages **285** (matches live sitemap).
- [x] **Bing sitemap submitted/refreshed:** Success, no errors/warnings. Last crawl **Dec 17, 2026**; discovered URLs **285**.
- [x] **GSC index snapshot (owner):** **136 indexed pages** (last update 12/14/26). Examples include home, services, blog, cases, locale pages. “Not indexed” reasons not yet reviewed.
- [x] **Crawl/UX basics:** custom branded 404 works; `www` → apex 308 redirect works; robots points to sitemap; canonicals/hreflang (`en-HK`, `zh-HK`, `zh-CN`, `x-default`) present.
- [x] **Structured data/content:** FAQPage + visible FAQ on service pages; Article schema on blog posts; Service/Breadcrumb/Organization/ProfessionalService/WebSite/Review schema present.
- [x] **Performance/UX code fixes:** WebP assets generated (412 files); hero WebP preloaded; service hero images switched to WebP; header logo and service hero images have explicit width/height; Next webpack handles `.webp` imports.
- [x] **Directory profile cleanup:** DesignRush/GoodFirms inconsistencies reported fixed by owner.
- [x] **Contact form front-end test:** owner submitted `/contact` test (Name: Brian Chong, plchong166@gmail.com, 53968435, Mobile App, “testing”) and saw on-page success message (“Thank you! We’ll get back to you within one business day.”). **Inbox delivery still needs confirmation by owner.**
- [x] **PageSpeed baseline (mobile, owner run 2026-12-18):**
  - `/` — Performance **96**, Accessibility 96, Best Practices 100, SEO 100 (FCP 1.1s, LCP 2.3s, TBT 130ms, CLS 0, SI 2.9s)
  - `/services/mobile-app-development` — Performance **88**, Accessibility 96, Best Practices 100, SEO 100 (FCP 0.9s, LCP 3.8s, TBT 120ms, CLS 0, SI 1.1s)
  - `/cases/mini-storage-company` — Performance **99**, Accessibility 96, Best Practices 100, SEO 100 (FCP 0.9s, LCP 2.0s, TBT 80ms, CLS 0, SI 1.6s)
  - `/blog/wordpress-vs-custom-web-development` — Performance **100**, Accessibility 96, Best Practices 96, SEO 100 (FCP 0.8s, LCP 1.7s, TBT 0ms, CLS 0, SI 0.8s)

## TO DO (owner) — do in this order

- [ ] **1. Confirm contact email arrived (2 min)**
  - Check the inbox for `enquiry@we2tech.pro` (and Spam/Junk/Promotions/All Mail).
  - Search for `plchong166@gmail.com` or subject/body containing `testing`.
  - If found: mark as done (form delivery works).
  - If not found: open Vercel → Project `we2Tech` → Logs/Functions and look for `/api/submit` around the time you submitted. Tell me the error/reason shown.

- [ ] **2. GSC indexing review (10 min)**
  - Open Search Console → `we2tech.pro` → **Indexing → Pages**.
  - Scroll to **Why pages aren’t indexed**.
  - Note each reason + count (examples: Crawled - currently not indexed, Discovered - currently not indexed, Duplicate without user-selected canonical, Alternate page with proper canonical tag, Blocked by robots.txt, Excluded by ‘noindex’ tag, Not found (404), Soft 404).
  - This tells us whether the remaining ~149 URLs are expected (duplicates/noindex case pages) or real problems.
  - For important pages only (`/`, `/services/*`, `/industries/*`, main blog guides), use **URL Inspection**:
    1. Paste URL
    2. Check “URL is on Google” / indexing status
    3. If valid but not indexed, click **Request indexing** (only for important URLs)

- [ ] **3. Request indexing for new/priority pages (5 min, optional but useful)**
  - Inspect and request indexing for:
    - `https://we2tech.pro/blog/wordpress-vs-custom-web-development`
    - `https://we2tech.pro/blog/iot-hardware-product-development-guide`
    - `https://we2tech.pro/blog/event-app-checklist`
    - `https://we2tech.pro/services/mobile-app-development`
    - `https://we2tech.pro/services/web-app-development`
  - Skip URLs already indexed.

- [ ] **4. Bing check (1 min)**
  - Bing already shows **285 discovered / Success**. No action now.
  - Recheck later only if important pages never appear in Bing search.

- [ ] **5. Team decision (reply with one option)**
  - **Option A (recommended if team is only you):** keep generic “By the we2Tech team” byline and **do not** publish a personal `/team` page. No code change needed.
  - **Option B (publish yourself as founder):** send approved data and I’ll add it:
    - Name to display (e.g. `Brian Chong`)
    - Role (EN/ZH/ZH-CN)
    - Short bio (EN/ZH/ZH-CN, 1–2 sentences, factual only)
    - Square photo (400×400+, permission to publish) or say “no photo”
    - LinkedIn URL (optional)
    - Confirm: “I approve publishing this profile on we2tech.pro”

- [ ] **6. Optional 5th review**
  - If you want `Ip Hang Tsz葉杏梓` included: open the review in Google, click **查看原文 (義大利文)**, paste the original Italian text + name/rating/date shown.
  - Do not use the Google-translated text.

## TO DO (code, only if requested)

- [ ] **Service-page LCP/image delivery:** mobile service page LCP is 3.8s (score 88). Further optimise hero image delivery / render-blocking JS if you want.
- [ ] **Accessibility contrast:** Lighthouse reported contrast issues (score 96 site-wide). Needs design-safe colour changes.
- [ ] **Blog console error / agentic checks:** blog Best Practices 96 due to browser console error; missing `llms.txt`/ARD manifest are low-priority.
- [ ] **Next pillar guides:** pick topics from real Search Console queries, not guesses.

## NOT DOING (unless owner asks)

- [ ] Gmail App Password rotation — explicitly skipped by owner (“ignore”).
