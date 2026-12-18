# SEO Status — we2tech.pro

Last updated: 2026-12-18 (from live checks + owner screenshots/PageSpeed)

## DONE

- [x] **Reviews enabled (live):** 4 approved Google reviews shown on `/`, `/zh/`, `/zh-cn/`, `/about`, `/zh/about`, `/zh-cn/about` with Google link and `Review`/`ItemList` JSON-LD. No fabricated reviews; dates omitted because Google shows relative ages only. 5th review excluded (available text was Google translation, not original).
- [x] **GBP public link set:** `https://maps.app.goo.gl/wXp7nY4eehW1LuKb9` (verified to we2Tech listing).
- [x] **Sitemap live:** `https://we2tech.pro/sitemap.xml` contains **285 URLs**; `/team` excluded while empty.
- [x] **RSS live:** `https://we2tech.pro/feed.xml` contains **23 items**.
- [x] **GSC sitemap submitted:** Success (reported by owner). Last read shown as Dec 16, 2026; discovered pages shown as 276 (stale count before latest 285-URL sitemap refresh).
- [x] **Bing sitemap submitted:** No errors/warnings; 276 URLs discovered (stale count; needs refresh).
- [x] **Indexation/crawl basics:** custom 404 works; `www` -> apex 308 redirect works; robots points to sitemap; canonicals/hreflang (`en-HK`, `zh-HK`, `zh-CN`, `x-default`) present.
- [x] **Structured data/content:** FAQPage + visible FAQ on service pages; Article schema on blog posts; Service/Breadcrumb/Organization/WebSite schema present.
- [x] **WebP/perf groundwork:** 412 WebP assets generated; hero WebP preloaded; image width/height fixes applied where implemented.
- [x] **Directory profile cleanup:** DesignRush/GoodFirms inconsistencies reported fixed by owner.
- [x] **PageSpeed baseline (mobile, owner run 2026-12-18):**
  - `/` — Performance **96**, Accessibility 96, Best Practices 100, SEO 100 (FCP 1.1s, LCP 2.3s, TBT 130ms, CLS 0, SI 2.9s)
  - `/services/mobile-app-development` — Performance **88**, Accessibility 96, Best Practices 100, SEO 100 (FCP 0.9s, LCP 3.8s, TBT 120ms, CLS 0, SI 1.1s)
  - `/cases/mini-storage-company` — Performance **99**, Accessibility 96, Best Practices 100, SEO 100 (FCP 0.9s, LCP 2.0s, TBT 80ms, CLS 0, SI 1.6s)
  - `/blog/wordpress-vs-custom-web-development` — Performance **100**, Accessibility 96, Best Practices 96, SEO 100 (FCP 0.8s, LCP 1.7s, TBT 0ms, CLS 0, SI 0.8s)

## TO DO (owner)

- [ ] **GSC sitemap refresh:** wait/recheck until discovered URLs move from 276 toward **285**. If stuck, use URL Inspection on `https://we2tech.pro/sitemap.xml` and recheck processing.
- [ ] **GSC Indexing → Pages:** review “Not indexed” reasons. Prioritise important pages (home, services, industries, blog). Request indexing only for important URLs not already indexed.
- [ ] **Bing refresh:** confirm discovered URLs move past 276 after processing.
- [ ] **Contact form delivery test:** owner submitted form and saw on-page success message; confirm `enquiry@we2tech.pro` actually received the email. If not, check Vercel env/SMTP and API logs.
- [ ] **Team bios decision:** either keep generic “By the we2Tech team” byline (no `/team`) OR provide approved name/role/bio/photo/LinkedIn for each person to publish.
- [ ] **Optional 5th review:** if wanted, paste original Italian text for `Ip Hang Tsz葉杏梓` (do not publish Google-translated text).

## TO DO (code, only if requested)

- [ ] **Service-page LCP/image delivery:** mobile service page LCP is 3.8s (score 88). Investigate hero/service images (PageSpeed estimated ~244 KiB image savings) and render-blocking/unused JS.
- [ ] **Accessibility contrast:** Lighthouse reported contrast issues on tested pages (score 96). Needs design-safe color adjustments.
- [ ] **Blog console error / agentic audits:** blog Best Practices 96 due to browser console error; agentic checks also flag missing `llms.txt`/ARD manifest (low priority).
- [ ] **More pillar guides:** choose next topics from real Search Console queries, not guesses.

## NOT DOING (unless owner asks)

- [ ] Gmail App Password rotation — explicitly skipped by owner (“ignore”).

## DONE (this pass, code)

- [x] Added explicit `width`/`height` on header logo and service hero images to reduce CLS/layout warnings.
- [x] Added WebP service hero assets (mobile/web/UIUX/server/maintenance) and switched service pages to use them; added `webp` to Next webpack asset rule so builds resolve WebP imports.
- [x] Added `docs/seo-status.md` as the project checklist (this file).
