# SEO Status — we2tech.pro

Last updated: 2026-12-19 (live checks + owner screenshots/PageSpeed)

## DONE

- [x] **Reviews enabled (live):** 4 approved Google reviews shown on `/`, `/zh/`, `/zh-cn/`, `/about`, `/zh/about`, `/zh-cn/about` with Google link and `Review`/`ItemList` JSON-LD. No fabricated reviews; dates omitted because Google shows relative ages only.
- [x] **5th review excluded (intentional):** `Ip Hang Tsz葉杏梓` not published because available text was a Google translation, not the original. Only add if owner provides original Italian text.
- [x] **GBP public link set:** `https://maps.app.goo.gl/wXp7nY4eehW1LuKb9` (verified to we2Tech listing).
- [x] **Sitemap live:** `https://we2tech.pro/sitemap.xml` contains **285 URLs**; `/team` excluded while empty.
- [x] **RSS live:** `https://we2tech.pro/feed.xml` contains **23 items**.
- [x] **GSC sitemap submitted:** Success (owner confirmed). Last read shown as Dec 16, 2026; discovered pages shown as **276** (stale; sitemap now has 285).
- [x] **Bing sitemap submitted:** No errors/warnings (owner confirmed). Discovered URLs shown as **276** (stale; needs refresh).
- [x] **GSC index snapshot (owner):** 136 indexed pages (last update 12/14/26). Examples include home, services, blog, cases, locale pages.
- [x] **Crawl/UX basics:** custom branded 404 works; `www` → apex 308 redirect works; robots points to sitemap; canonicals/hreflang (`en-HK`, `zh-HK`, `zh-CN`, `x-default`) present.
- [x] **Structured data/content:** FAQPage + visible FAQ on service pages; Article schema on blog posts; Service/Breadcrumb/Organization/ProfessionalService/WebSite/Review schema present.
- [x] **Performance/UX code fixes:** WebP assets generated (412 files); hero WebP preloaded; service hero images switched to WebP; header logo and service hero images have explicit width/height; Next webpack handles `.webp` imports.
- [x] **Directory profile cleanup:** DesignRush/GoodFirms inconsistencies reported fixed by owner.
- [x] **Contact form front-end test:** owner submitted `/contact` and saw on-page success message (“Thank you! We’ll get back to you within one business day.”). Inbox delivery still needs confirmation.
- [x] **PageSpeed baseline (mobile, owner run 2026-12-18):**
  - `/` — Performance **96**, Accessibility 96, Best Practices 100, SEO 100 (FCP 1.1s, LCP 2.3s, TBT 130ms, CLS 0, SI 2.9s)
  - `/services/mobile-app-development` — Performance **88**, Accessibility 96, Best Practices 100, SEO 100 (FCP 0.9s, LCP 3.8s, TBT 120ms, CLS 0, SI 1.1s)
  - `/cases/mini-storage-company` — Performance **99**, Accessibility 96, Best Practices 100, SEO 100 (FCP 0.9s, LCP 2.0s, TBT 80ms, CLS 0, SI 1.6s)
  - `/blog/wordpress-vs-custom-web-development` — Performance **100**, Accessibility 96, Best Practices 96, SEO 100 (FCP 0.8s, LCP 1.7s, TBT 0ms, CLS 0, SI 0.8s)

## TO DO (owner) — do in this order

- [ ] **1. Confirm contact email arrived**
  - Check `enquiry@we2tech.pro` inbox/spam for the test submission you just sent.
  - If it did **not** arrive: tell me the exact on-page error (if any) and check Vercel env vars / function logs for `/api/submit`.
- [ ] **2. GSC sitemap refresh (check, don’t panic)**
  - Open Search Console → Sitemaps.
  - Confirm `https://we2tech.pro/sitemap.xml` still shows **Success**.
  - Wait for “Discovered pages” to refresh from **276 → 285** (Google can lag after last read).
  - If it stays stuck after a few days: URL Inspection → enter `https://we2tech.pro/sitemap.xml` → confirm Google can fetch it.
- [ ] **3. GSC indexing review**
  - Open Search Console → Indexing → Pages.
  - Review **Not indexed** reasons.
  - Prioritise important URLs: `/`, services, industries, blog guides, key case studies.
  - Use URL Inspection and click **Request indexing** only for important URLs that are not indexed / need recrawl. Do not spam requests.
- [ ] **4. Bing refresh**
  - Open Bing Webmaster Tools → Sitemaps.
  - Confirm sitemap still has no errors.
  - Check whether discovered URLs move past **276** after processing.
- [ ] **5. Team decision (reply with one option)**
  - Option A: reply **“Keep generic byline”** (leave `/team` off).
  - Option B: send approved data for each person: Name, Role (EN/ZH/ZH-CN), Bio (EN/ZH/ZH-CN), square photo (400×400+), LinkedIn (optional), publish permission.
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
