#!/usr/bin/env node
/* eslint-disable no-console */
'use strict';

const fs = require('fs');
const path = require('path');

const SLUG = 'how-much-does-website-cost-hong-kong';
const DATA = path.join(__dirname, '..', 'src', 'data');

const pillar = {
  en: {
    description:
      'A detailed guide to website development costs in Hong Kong in 2026 — price bands by site type, what drives the cost, phase budgets and ongoing costs.',
    readingTime: '6 min read',
    content: [
      { type: 'p', text: `Website costs in Hong Kong range from a few thousand dollars for a template site to seven figures for a full web platform. This guide breaks down realistic 2026 price bands, what drives the difference, how budgets are split across phases and the costs most quotes leave out.` },
      { type: 'h2', text: 'The short answer' },
      { type: 'p', text: `In Hong Kong in 2026, a simple brochure or template website usually costs HKD 8,000–30,000. A custom corporate website with a content management system and search-ready structure typically runs HKD 40,000–120,000. An online shop or booking site with payments and integrations falls around HKD 80,000–250,000. A custom web application — customer portal, internal dashboard, marketplace — starts around HKD 150,000 and can exceed HKD 500,000.` },
      { type: 'h2', text: 'What drives the cost' },
      { type: 'p', text: `Two sites with the same number of pages can differ tenfold. The price comes down to these factors:` },
      { type: 'ul', items: [
        'Design: a custom design system costs more than customising a theme',
        'Pages and templates: unique layouts and components vs repeating one layout',
        'Content: professional copywriting, photography and bilingual or trilingual copy add work',
        'Functionality: forms, search, filters, booking, accounts and dashboards are development work',
        'Integrations: payments, CRM, email marketing, accounting, ERP or third-party APIs',
        'Multilingual support: each additional language multiplies content, testing and maintenance',
        'Performance and SEO: technical SEO, speed budgets and structured data',
        'Compliance: cookie consent, privacy, accessibility and security requirements',
      ] },
      { type: 'h2', text: 'Typical price ranges by website type' },
      { type: 'ul', items: [
        'Template brochure site (3–6 pages): HKD 8,000–30,000',
        'Custom corporate website (8–20 pages, CMS, bilingual): HKD 40,000–120,000',
        'eCommerce store with payments and shipping: HKD 80,000–250,000',
        'Booking site with availability logic: HKD 60,000–180,000',
        'Custom web application or customer portal: HKD 150,000–500,000+',
      ] },
      { type: 'h2', text: 'Three ways to build' },
      { type: 'p', text: 'Each route has a different cost profile and a different hidden cost.' },
      { type: 'ul', items: [
        'Website builder or template: lowest upfront cost (HKD 5,000–25,000), fast to launch, but limited design, plugin sprawl and harder SEO if the structure is rigid',
        'Freelancer or small studio: moderate cost (HKD 20,000–80,000), good for straightforward sites, but you depend on one person for continuity and support',
        'Agency or product team: higher cost (HKD 40,000–120,000+ for a custom corporate site), with design, content, development, QA and support under one accountable process',
      ] },
      { type: 'h2', text: 'How the budget breaks down by phase' },
      { type: 'p', text: 'A well-run website project spends its budget roughly like this:' },
      { type: 'ul', items: [
        'Discovery and scoping: 5–10% — goals, sitemap, technical plan',
        'UX and UI design: 20–25% — wireframes, design system, responsive layouts',
        'Development and CMS: 40–50% — front end, content model, integrations',
        'Content and migration: 10–15% — copy, images, importing existing pages',
        'QA and launch: 5–10% — cross-browser and mobile testing, redirects, analytics',
        'Maintenance: 10–20% per year of the build cost',
      ] },
      { type: 'h2', text: 'Ongoing costs people forget' },
      { type: 'p', text: `The launch price is only the start. Budget for domain renewal, hosting, SSL, CMS and plugin updates, security monitoring, backups, third-party licences, email marketing tools and ongoing content changes. As a rule of thumb, plan 10–20% of the initial build cost per year to keep the site fast, secure and current.` },
      { type: 'h2', text: 'How to keep a project on budget' },
      { type: 'ul', items: [
        'Write a one-page scope with the pages, functions and languages you actually need',
        'Separate launch essentials from phase-two features',
        'Use a fixed-price discovery phase to remove unknowns before building',
        'Prepare content and decisions early — late content is the biggest source of delays',
        'Ask for itemised quotes that show phases, assumptions and exclusions',
        'Plan maintenance and hosting from day one',
      ] },
      { type: 'h2', text: 'How long does a website take?' },
      { type: 'p', text: `A template brochure site can be live in 1–3 weeks. A custom corporate website usually takes 6–10 weeks. An eCommerce or booking site takes 8–14 weeks, and a custom web application commonly takes 3–6 months. Most delays come from content arriving late, slow approvals and new requirements introduced mid-build.` },
      { type: 'h2', text: 'Should I choose WordPress, a website builder or custom code?' },
      { type: 'p', text: `Website builders are fine for a small brochure site with a fixed layout. WordPress suits businesses that need a familiar CMS and a large plugin ecosystem. Custom frameworks such as Next.js make sense when performance, custom workflows, integrations or a web application are central. The right choice depends on who will edit the site, how often it changes and what it must connect to.` },
      { type: 'h2', text: 'Next step' },
      { type: 'p', text: `Write down the goal of the website, the handful of pages that matter, who will maintain it and what it must integrate with. Ask for a phased estimate against that list rather than a single number — it makes budgets easier to compare and launches safer.` },
    ],
  },
  zh: {
    description: '2026 年香港網站開發成本的詳細指南：各類網站的價格區間、影響價格的因素、各階段預算與持續成本。',
    readingTime: '6 分鐘閱讀',
    content: [
      { type: 'p', text: '在香港製作網站的費用，可以由範本網站的數千元，到完整網頁平台的七位數字。本指南拆解 2026 年的實際價格區間、影響差異的因素、預算如何按階段分配，以及大部分報價沒有提及的成本。' },
      { type: 'h2', text: '簡短答案' },
      { type: 'p', text: '2026 年在香港，簡單的介紹或範本網站一般為港幣 8,000 至 30,000 元。具備內容管理系統與搜尋友善結構的自訂企業網站，通常為港幣 40,000 至 120,000 元。包含付款與整合的網店或預約網站，約為港幣 80,000 至 250,000 元。自訂網頁應用——客戶平台、內部儀表板、交易平台——由港幣 150,000 元起，可超過 500,000 元。' },
      { type: 'h2', text: '影響成本的因素' },
      { type: 'p', text: '頁面數量相同的兩個網站，價格可以相差十倍。價格取決於以下因素：' },
      { type: 'ul', items: [
        '設計：自訂設計系統的成本高於修改現成主題',
        '頁面與版面：獨立版面與元件，還是重複使用同一版面',
        '內容：專業文案、攝影及雙語或三語內容會增加工作量',
        '功能：表單、搜尋、篩選、預約、帳戶與儀表板都是開發工作',
        '整合：付款、CRM、電郵行銷、會計、ERP 或第三方 API',
        '多語言：每增加一種語言，內容、測試與維護都會倍增',
        '效能與 SEO：技術 SEO、速度預算與結構化資料',
        '合規：Cookie 同意、私隱、無障礙與保安要求',
      ] },
      { type: 'h2', text: '各類網站的常見價格區間' },
      { type: 'ul', items: [
        '範本介紹網站（3–6 頁）：港幣 8,000 至 30,000 元',
        '自訂企業網站（8–20 頁、CMS、雙語）：港幣 40,000 至 120,000 元',
        '包含付款與運送的電子商務網站：港幣 80,000 至 250,000 元',
        '包含時段邏輯的預約網站：港幣 60,000 至 180,000 元',
        '自訂網頁應用或客戶平台：港幣 150,000 至 500,000 元以上',
      ] },
      { type: 'h2', text: '三種建立方式' },
      { type: 'p', text: '每種方式都有不同的成本結構與隱藏成本。' },
      { type: 'ul', items: [
        '網站建置工具或範本：前期成本最低（港幣 5,000 至 25,000 元）、上線快，但設計受限、外掛容易累積，結構僵化時 SEO 亦較難做好',
        '自由工作者或小型工作室：成本中等（港幣 20,000 至 80,000 元），適合簡單網站，但持續性與支援依賴單一人員',
        '代理公司或產品團隊：成本較高（自訂企業網站港幣 40,000 至 120,000 元以上），但設計、內容、開發、測試與支援由同一流程負責',
      ] },
      { type: 'h2', text: '預算如何按階段分佈' },
      { type: 'p', text: '一個管理良好的網站項目，預算大致分配如下：' },
      { type: 'ul', items: [
        '探索與範圍界定：5–10%——目標、網站地圖、技術計劃',
        'UX 與 UI 設計：20–25%——線框圖、設計系統、響應式版面',
        '開發與 CMS：40–50%——前端、內容模型、整合',
        '內容與遷移：10–15%——文案、圖片、匯入現有頁面',
        '測試與上線：5–10%——跨瀏覽器與手機測試、重新導向、分析',
        '維護：每年約開發成本的 10–20%',
      ] },
      { type: 'h2', text: '常被忽略的持續成本' },
      { type: 'p', text: '上線價格只是開始。你亦需要預留網域續期、主機、SSL、CMS 與外掛更新、保安監控、備份、第三方授權、電郵行銷工具及持續內容修改。經驗法則是每年預留初始開發成本的 10–20%，讓網站保持快速、安全與最新。' },
      { type: 'h2', text: '如何把項目控制在預算內' },
      { type: 'ul', items: [
        '先寫下一頁範圍，列明你真正需要的頁面、功能與語言',
        '把上線必需功能與第二階段功能分開',
        '先進行固定費用的探索階段，減少開發前的不確定性',
        '及早準備內容與決策——內容遲交是延誤的最大來源',
        '要求逐項報價，列明階段、假設與不包含的項目',
        '由第一天就規劃維護與主機',
      ] },
      { type: 'h2', text: '建立網站需要多長時間？' },
      { type: 'p', text: '範本介紹網站可於 1–3 星期內上線。自訂企業網站通常需 6–10 星期。電子商務或預約網站需 8–14 星期，自訂網頁應用則通常需 3–6 個月。大部分延誤來自內容遲交、審批緩慢及開發中途新增需求。' },
      { type: 'h2', text: '應該選擇 WordPress、建置工具還是自訂程式碼？' },
      { type: 'p', text: '建置工具適合版面固定的小型介紹網站。WordPress 適合需要熟悉 CMS 與龐大外掛生態的企業。Next.js 等自訂框架則適合以效能、自訂流程、整合或網頁應用為核心的項目。正確選擇取決於誰會編輯網站、網站多久變更一次，以及它需要連接什麼系統。' },
      { type: 'h2', text: '下一步' },
      { type: 'p', text: '寫下網站目標、最重要的幾個頁面、由誰維護，以及需要整合什麼。按這份清單要求分階段估算，而不是單一數字——這樣預算更容易比較，上線亦更安全。' },
    ],
  },
  'zh-cn': {
    description: '2026 年香港网站开发成本的详细指南：各类网站的价格区间、影响价格的因素、各阶段预算与持续成本。',
    readingTime: '6 分钟阅读',
    content: [
      { type: 'p', text: '在香港制作网站的费用，可以由模板网站的数千元，到完整网络平台的七位数。本指南拆解 2026 年的实际价格区间、影响差异的因素、预算如何按阶段分配，以及大多数报价没有提到的成本。' },
      { type: 'h2', text: '简短回答' },
      { type: 'p', text: '2026 年在香港，简单的介绍或模板网站一般为港币 8,000 至 30,000 元。具备内容管理系统与搜索友好结构的定制企业网站，通常为港币 40,000 至 120,000 元。包含支付与集成的网店或预约网站，约为港币 80,000 至 250,000 元。定制网页应用——客户平台、内部仪表盘、交易平台——由港币 150,000 元起，可超过 500,000 元。' },
      { type: 'h2', text: '影响成本的因素' },
      { type: 'p', text: '页面数量相同的两个网站，价格可以相差十倍。价格取决于以下因素：' },
      { type: 'ul', items: [
        '设计：定制设计系统的成本高于修改现成主题',
        '页面与版面：独立版面与组件，还是重复使用同一版面',
        '内容：专业文案、摄影及双语或三语内容会增加工作量',
        '功能：表单、搜索、筛选、预约、账户与仪表盘都是开发工作',
        '集成：支付、CRM、邮件营销、会计、ERP 或第三方 API',
        '多语言：每增加一种语言，内容、测试与维护都会倍增',
        '性能与 SEO：技术 SEO、速度预算与结构化数据',
        '合规：Cookie 同意、隐私、无障碍与安全要求',
      ] },
      { type: 'h2', text: '各类网站的常见价格区间' },
      { type: 'ul', items: [
        '模板介绍网站（3–6 页）：港币 8,000 至 30,000 元',
        '定制企业网站（8–20 页、CMS、双语）：港币 40,000 至 120,000 元',
        '包含支付与配送的电子商务网站：港币 80,000 至 250,000 元',
        '包含时段逻辑的预约网站：港币 60,000 至 180,000 元',
        '定制网页应用或客户平台：港币 150,000 至 500,000 元以上',
      ] },
      { type: 'h2', text: '三种构建方式' },
      { type: 'p', text: '每种方式都有不同的成本结构与隐藏成本。' },
      { type: 'ul', items: [
        '网站构建工具或模板：前期成本最低（港币 5,000 至 25,000 元）、上线快，但设计受限、插件容易累积，结构僵化时 SEO 也较难做好',
        '自由职业者或小型工作室：成本中等（港币 20,000 至 80,000 元），适合简单网站，但持续性与支持依赖单一个人',
        '代理公司或产品团队：成本较高（定制企业网站港币 40,000 至 120,000 元以上），但设计、内容、开发、测试与支持由同一流程负责',
      ] },
      { type: 'h2', text: '预算如何按阶段分布' },
      { type: 'p', text: '一个管理良好的网站项目，预算大致分配如下：' },
      { type: 'ul', items: [
        '探索与范围界定：5–10%——目标、网站地图、技术计划',
        'UX 与 UI 设计：20–25%——线框图、设计系统、响应式版面',
        '开发与 CMS：40–50%——前端、内容模型、集成',
        '内容与迁移：10–15%——文案、图片、导入现有页面',
        '测试与上线：5–10%——跨浏览器与手机测试、重定向、分析',
        '维护：每年约开发成本的 10–20%',
      ] },
      { type: 'h2', text: '常被忽略的持续成本' },
      { type: 'p', text: '上线价格只是开始。你还需要预留域名续期、主机、SSL、CMS 与插件更新、安全监控、备份、第三方授权、邮件营销工具及持续内容修改。经验法则是每年预留初始开发成本的 10–20%，让网站保持快速、安全与最新。' },
      { type: 'h2', text: '如何把项目控制在预算内' },
      { type: 'ul', items: [
        '先写下一页范围，列明你真正需要的页面、功能与语言',
        '把上线必需功能与第二阶段功能分开',
        '先进行固定费用的探索阶段，减少开发前的不确定性',
        '及早准备内容与决策——内容迟交是延误的最大来源',
        '要求逐项报价，列明阶段、假设与不包含的项目',
        '从第一天就规划维护与主机',
      ] },
      { type: 'h2', text: '建立网站需要多长时间？' },
      { type: 'p', text: '模板介绍网站可于 1–3 周内上线。定制企业网站通常需 6–10 周。电子商务或预约网站需 8–14 周，定制网页应用则通常需 3–6 个月。大部分延误来自内容迟交、审批缓慢及开发中途新增需求。' },
      { type: 'h2', text: '应该选择 WordPress、构建工具还是自定义代码？' },
      { type: 'p', text: '构建工具适合版面固定的小型介绍网站。WordPress 适合需要熟悉 CMS 与庞大插件生态的企业。Next.js 等自定义框架则适合以性能、自定义流程、集成或网页应用为核心的项目。正确选择取决于谁会编辑网站、网站多久变更一次，以及它需要连接什么系统。' },
      { type: 'h2', text: '下一步' },
      { type: 'p', text: '写下网站目标、最重要的几个页面、由谁维护，以及需要集成什么。按这份清单要求分阶段估算，而不是单一数字——这样预算更容易比较，上线也更安全。' },
    ],
  },
};

const files = {
  en: 'blog-data.json',
  zh: 'blog-data-zh.json',
  'zh-cn': 'blog-data-zh-cn.json',
};

for (const [locale, file] of Object.entries(files)) {
  const full = path.join(DATA, file);
  const posts = JSON.parse(fs.readFileSync(full, 'utf8'));
  const post = posts.find((p) => p.slug === SLUG);
  if (!post) {
    console.error(`Missing post ${SLUG} in ${file}`);
    process.exit(1);
  }
  post.description = pillar[locale].description;
  post.readingTime = pillar[locale].readingTime;
  post.content = pillar[locale].content;
  fs.writeFileSync(full, `${JSON.stringify(posts, null, 2)}\n`);
  console.log(`Updated ${locale} (${pillar[locale].content.length} blocks)`);
}
