#!/usr/bin/env node
/* eslint-disable no-console */
'use strict';

/**
 * Expand the "mobile app cost" post into a long-form pillar in all 3 locales.
 * Run once: node scripts/apply-pillar.js
 */

const fs = require('fs');
const path = require('path');

const SLUG = 'how-much-does-mobile-app-cost-hong-kong';
const DATA = path.join(__dirname, '..', 'src', 'data');

const pillar = {
  en: {
    description:
      'A detailed guide to mobile app development costs in Hong Kong in 2026 — real price bands, what drives the price, phase-by-phase budgets and ongoing costs.',
    readingTime: '7 min read',
    content: [
      { type: 'p', text: `How much does it cost to build a mobile app in Hong Kong? The honest answer is that it depends on scope — but you can plan with real numbers if you understand what drives the price. This guide breaks down typical price bands in 2026, the phases you are actually paying for, and the costs most quotes leave out.` },
      { type: 'h2', text: 'The short answer' },
      { type: 'p', text: `In Hong Kong in 2026, a production-ready mobile app usually falls into one of three bands. A focused MVP with core features typically costs HKD 150,000–300,000. A mid-range app with custom design, user accounts, payments and an admin dashboard is usually HKD 300,000–800,000. A complex product — multi-role operations, integrations, offline sync, high security requirements — can start from HKD 800,000 and go well beyond.` },
      { type: 'h2', text: 'What actually drives the cost' },
      { type: 'p', text: `The price is not set by the number of screens alone. It is the combination of complexity, risk and the amount of work that cannot be reused.` },
      { type: 'ul', items: [
        'Features: every role, permission and workflow adds logic and testing',
        'Platforms: iOS and Android together cost more than one platform, though cross-platform frameworks reduce the gap',
        'Design: a template-based UI is much cheaper than a custom design system',
        'Backend: accounts, payments, notifications and admin tools are often 40–60% of the build',
        'Integrations: payment gateways, CRMs, ERPs, maps, calendars and industry APIs',
        'Security and compliance: audit logs, encryption, data residency and access reviews',
        'Content and data migration: importing existing products, customers or records',
      ] },
      { type: 'h2', text: 'Typical price ranges by app type' },
      { type: 'p', text: 'As a planning guide, these are realistic Hong Kong ranges for common product types in 2026:' },
      { type: 'ul', items: [
        'Simple booking or membership app: HKD 150,000–350,000',
        'Retail or eCommerce app with payments: HKD 300,000–700,000',
        'Field-service or operations app with offline support: HKD 400,000–900,000',
        'Fintech or regulated product: HKD 700,000–1,500,000+',
        'Internal dashboard or partner portal (web app): HKD 200,000–600,000',
      ] },
      { type: 'h2', text: 'Three ways to build' },
      { type: 'p', text: 'Most businesses choose between three routes. Each has a different cost profile and a different hidden cost.' },
      { type: 'ul', items: [
        'No-code or template platforms: low upfront cost (HKD 20,000–80,000), fast to launch, but limited when your workflow differs from the template and harder to migrate later',
        'Offshore or freelance team: lower day rates (HKD 400,000–800,000 for a mid-range app), but you carry more management, communication and quality risk',
        'Hong Kong agency or product team: higher day rates (HKD 300,000–800,000+ for mid-range), with closer communication, local accountability and support after launch',
      ] },
      { type: 'h2', text: 'How the budget breaks down by phase' },
      { type: 'p', text: 'A well-run project spends its budget in phases rather than one big block. A typical split looks like this:' },
      { type: 'ul', items: [
        'Discovery and scoping: 5–10% — goals, user flows, technical plan',
        'UX and UI design: 15–20% — wireframes, design system, prototypes',
        'Development: 40–50% — front end, back end, integrations',
        'Quality assurance: 10–15% — test plans, device testing, fixes',
        'Launch and deployment: 5% — store submissions, monitoring, handover',
        'Post-launch support: 10–20% per year of the build cost',
      ] },
      { type: 'h2', text: 'Ongoing costs people forget' },
      { type: 'p', text: `The build price is only part of the total. Budget for Apple and Google developer accounts, hosting and database costs, push notification services, payment processing fees, third-party APIs, store review cycles and monthly maintenance. As a rule of thumb, plan 15–20% of the initial build cost per year for fixes, updates and operating system changes.` },
      { type: 'h2', text: 'How to keep a project on budget' },
      { type: 'ul', items: [
        'Write a one-page scope before asking for quotes, and compare against the same list',
        'Phase the build: launch the core workflow first, then add features',
        'Use a fixed-price discovery phase to reduce unknowns before committing to full development',
        'Keep one decision-maker for approvals to avoid long feedback loops',
        'Ask for itemised quotes showing phases, assumptions and exclusions',
        'Plan for maintenance from day one rather than treating it as optional',
      ] },
      { type: 'h2', text: 'How much does an MVP cost?' },
      { type: 'p', text: `A true MVP — one core user journey, one platform or cross-platform, minimal admin — typically costs HKD 150,000–300,000 in Hong Kong, or HKD 80,000–150,000 if you accept a heavier use of existing services and templates. The key is deciding what is genuinely needed to test the idea, not what you would like to have.` },
      { type: 'h2', text: 'Can I build an app for under HK$100,000?' },
      { type: 'p', text: `Yes, but expectations need to match the budget. Under HKD 100,000 you are usually looking at a template or no-code build, a single platform, a simple feature set and limited custom design. It can be a sensible way to validate demand, but complex payments, integrations or regulated data generally cannot be delivered reliably at that price.` },
      { type: 'h2', text: 'How long does it take?' },
      { type: 'p', text: `An MVP usually takes 8–12 weeks. A mid-range app with custom design, accounts and payments takes 3–5 months. Larger platforms with multiple roles and integrations commonly take 5–8 months or more. Timelines slip most often because of late content, slow decisions and mid-build scope changes, not developer speed.` },
      { type: 'h2', text: 'Worked example: a booking app' },
      { type: 'p', text: `Imagine a booking app for a clinic with patient accounts, appointment selection, push reminders, a staff calendar and a simple admin dashboard. A realistic Hong Kong estimate in 2026: discovery HKD 25,000; UX/UI HKD 60,000; iOS and Android build with a shared codebase HKD 280,000; backend and admin dashboard HKD 90,000; QA and launch HKD 45,000 — roughly HKD 500,000 before ongoing costs.` },
      { type: 'h2', text: 'Common ways projects go over budget' },
      { type: 'ul', items: [
        'Adding new features after development starts without a change process',
        'Changing the design after screens are built',
        'Delayed feedback from stakeholders that stretches timelines',
        'Unclear ownership of content, test devices or store accounts',
        'Underestimating third-party API costs and approval delays',
      ] },
      { type: 'h2', text: 'Questions to ask before you hire' },
      { type: 'ul', items: [
        'Who will actually build the app, and are they in-house?',
        'What is included in each phase, and what is explicitly excluded?',
        'How do you handle change requests and delays?',
        'Who owns the code, accounts and designs at the end?',
        'What does support cost after launch?',
      ] },
      { type: 'h2', text: 'Next step' },
      { type: 'p', text: `If you are planning an app, start by writing down the one workflow that matters most and the constraints around it. Share it with a development team and ask for a phased estimate rather than a single number — that gives you a realistic budget and a safer way to launch.` },
    ],
  },
  zh: {
    description: '2026 年香港手機應用程式開發成本的詳細指南：實際價格區間、影響價格的因素、各階段預算與持續成本。',
    readingTime: '7 分鐘閱讀',
    content: [
      { type: 'p', text: '在香港建立一個手機應用程式要多少錢？老實說，答案取決於範圍——但只要了解推動價格的因素，你就可以用實際數字規劃。本指南拆解 2026 年的常見價格區間、你實際付費的各個階段，以及大部分報價沒有提及的成本。' },
      { type: 'h2', text: '簡短答案' },
      { type: 'p', text: '2026 年在香港，一個可正式推出市場的手機應用通常落在三個區間。具備核心功能的精簡 MVP 一般為港幣 15 萬至 30 萬元。包含自訂設計、用戶帳戶、付款與管理後台的中階應用，通常為港幣 30 萬至 80 萬元。複雜產品——多角色營運、系統整合、離線同步、高保安要求——可由港幣 80 萬元起，甚至更高。' },
      { type: 'h2', text: '真正影響成本的因素' },
      { type: 'p', text: '價格並非只由畫面數量決定，而是由複雜度、風險，以及無法重用的工作量共同決定。' },
      { type: 'ul', items: [
        '功能：每個角色、權限與工作流程都會增加邏輯與測試',
        '平台：同時支援 iOS 與 Android 的成本高於單一平台，跨平台框架可縮窄差距',
        '設計：範本式介面比自訂設計系統便宜得多',
        '後端：帳戶、付款、通知與管理工具往往佔整體開發的 40–60%',
        '整合：支付閘道、CRM、ERP、地圖、日曆及行業 API',
        '保安與合規：審計日誌、加密、資料存放地區與存取審查',
        '內容與資料遷移：匯入現有產品、客戶或紀錄',
      ] },
      { type: 'h2', text: '各類應用的常見價格區間' },
      { type: 'p', text: '以下為香港 2026 年常見產品類型的實際規劃區間：' },
      { type: 'ul', items: [
        '簡單預約或會員應用：港幣 15 萬至 35 萬元',
        '包含付款的零售或電子商務應用：港幣 30 萬至 70 萬元',
        '支援離線的外勤或營運應用：港幣 40 萬至 90 萬元',
        '金融科技或受規管產品：港幣 70 萬至 150 萬元以上',
        '內部儀表板或夥伴平台（網站應用）：港幣 20 萬至 60 萬元',
      ] },
      { type: 'h2', text: '三種建立方式' },
      { type: 'p', text: '大部分企業會在三種方式之間選擇，各自有不同的成本結構與隱藏成本。' },
      { type: 'ul', items: [
        '無程式碼或範本平台：前期成本低（港幣 2 萬至 8 萬元）、上線快，但當流程偏離範本時限制較大，日後遷移亦更困難',
        '外判或自由工作者團隊：日費較低（中階應用約港幣 40 萬至 80 萬元），但你要承擔更多管理、溝通與品質風險',
        '香港代理公司或產品團隊：日費較高（中階約港幣 30 萬至 80 萬元以上），但溝通較緊密、有本地問責，以及上線後支援',
      ] },
      { type: 'h2', text: '預算如何按階段分佈' },
      { type: 'p', text: '一個管理良好的項目會按階段分配預算，而不是一次過投入。典型分佈如下：' },
      { type: 'ul', items: [
        '探索與範圍界定：5–10%——目標、使用者流程、技術計劃',
        'UX 與 UI 設計：15–20%——線框圖、設計系統、原型',
        '開發：40–50%——前端、後端、整合',
        '品質保證：10–15%——測試計劃、裝置測試、修正',
        '上線與部署：5%——商店審批、監控、交接',
        '上線後支援：每年約開發成本的 10–20%',
      ] },
      { type: 'h2', text: '常被忽略的持續成本' },
      { type: 'p', text: '開發價格只是總成本的一部分。你亦需要預留 Apple 與 Google 開發者帳戶、主機與資料庫、推送通知服務、支付手續費、第三方 API、商店審核週期及每月維護。經驗法則是每年預留初始開發成本的 15–20%，用於修正、更新與作業系統變更。' },
      { type: 'h2', text: '如何把項目控制在預算內' },
      { type: 'ul', items: [
        '索取報價前先寫下一頁範圍，並用同一份清單比較',
        '分階段建立：先推出核心流程，再加入功能',
        '先進行固定費用的探索階段，減少全面開發前的不確定性',
        '由一位決策者負責審批，避免回饋週期過長',
        '要求逐項報價，列明階段、假設與不包含的項目',
        '由第一天就規劃維護，而不是視為可選項',
      ] },
      { type: 'h2', text: 'MVP 要多少錢？' },
      { type: 'p', text: '真正的 MVP——一個核心使用者流程、單一或跨平台、最基本的管理後台——在香港一般為港幣 15 萬至 30 萬元；若接受較多使用現成服務與範本，可為港幣 8 萬至 15 萬元。關鍵是決定測試構想真正需要什麼，而不是你想要什麼。' },
      { type: 'h2', text: '10 萬港元以下可以建立應用嗎？' },
      { type: 'p', text: '可以，但期望要與預算相符。10 萬港元以下通常只能做到範本或無程式碼方案、單一平台、簡單功能及有限的自訂設計。這可以是驗證需求的有效方式，但複雜付款、系統整合或受規管資料，一般無法在這個價位可靠地交付。' },
      { type: 'h2', text: '需要多長時間？' },
      { type: 'p', text: 'MVP 一般需 8–12 星期。包含自訂設計、帳戶與付款的中階應用需 3–5 個月。具備多個角色與整合的大型平台通常需 5–8 個月或以上。延誤最常見的原因是內容遲交、決策緩慢及開發中途變更範圍，而不是開發人員的速度。' },
      { type: 'h2', text: '實例：預約應用' },
      { type: 'p', text: '想像一個診所預約應用：病人帳戶、預約選擇、推送提醒、員工日曆與簡單管理後台。2026 年香港的實際估算：探索 港幣 25,000；UX/UI 港幣 60,000；iOS 與 Android 共用程式碼開發 港幣 280,000；後端與管理後台 港幣 90,000；測試與上線 港幣 45,000——持續成本前約港幣 500,000。' },
      { type: 'h2', text: '常見的超支原因' },
      { type: 'ul', items: [
        '開發開始後沒有變更流程就新增功能',
        '畫面完成後才更改設計',
        '持份者延遲回饋令時間表拉長',
        '內容、測試裝置或商店帳戶的擁有權不清',
        '低估第三方 API 費用與審批延誤',
      ] },
      { type: 'h2', text: '聘請前應問的問題' },
      { type: 'ul', items: [
        '實際由誰建立應用？是否內部團隊？',
        '每個階段包含什麼、明確不包含什麼？',
        '如何處理變更要求與延誤？',
        '最終程式碼、帳戶與設計由誰擁有？',
        '上線後支援的費用是多少？',
      ] },
      { type: 'h2', text: '下一步' },
      { type: 'p', text: '如果你正計劃建立應用，先寫下最重要的單一流程及相關限制。把它交給開發團隊，要求分階段的估算而不是單一數字——這樣你會有更實際的預算，以及更安全的上線方式。' },
    ],
  },
  'zh-cn': {
    description: '2026 年香港手机应用开发成本的详细指南：实际价格区间、影响价格的因素、各阶段预算与持续成本。',
    readingTime: '7 分钟阅读',
    content: [
      { type: 'p', text: '在香港开发一个手机应用要多少钱？诚实的答案是取决于范围——但只要了解推动价格的因素，你就可以用真实数字做规划。本指南拆解 2026 年的常见价格区间、你实际付费的各个阶段，以及大多数报价没有提到的成本。' },
      { type: 'h2', text: '简短回答' },
      { type: 'p', text: '2026 年在香港，一个可以正式上线的手机应用通常落在三个区间。具备核心功能的精简 MVP 一般为港币 15 万至 30 万元。包含定制设计、用户账户、支付与管理后台的中端应用，通常为港币 30 万至 80 万元。复杂产品——多角色运营、系统集成、离线同步、高安全要求——可从港币 80 万元起，甚至更高。' },
      { type: 'h2', text: '真正影响成本的因素' },
      { type: 'p', text: '价格不只由页面数量决定，而是由复杂度、风险以及无法复用的工作量共同决定。' },
      { type: 'ul', items: [
        '功能：每个角色、权限与工作流程都会增加逻辑与测试',
        '平台：同时支持 iOS 与 Android 的成本高于单一平台，跨平台框架可缩小差距',
        '设计：模板式界面比定制设计系统便宜得多',
        '后端：账户、支付、通知与管理工具往往占整体开发的 40–60%',
        '集成：支付网关、CRM、ERP、地图、日历及行业 API',
        '安全与合规：审计日志、加密、数据存放地区与访问审查',
        '内容与数据迁移：导入现有产品、客户或记录',
      ] },
      { type: 'h2', text: '各类应用的常见价格区间' },
      { type: 'p', text: '以下是香港 2026 年常见产品类型的实际规划区间：' },
      { type: 'ul', items: [
        '简单预约或会员应用：港币 15 万至 35 万元',
        '包含支付的零售或电子商务应用：港币 30 万至 70 万元',
        '支持离线的外勤或运营应用：港币 40 万至 90 万元',
        '金融科技或受监管产品：港币 70 万至 150 万元以上',
        '内部仪表盘或合作伙伴平台（网站应用）：港币 20 万至 60 万元',
      ] },
      { type: 'h2', text: '三种构建方式' },
      { type: 'p', text: '大多数企业会在三种方式之间选择，各自有不同的成本结构与隐藏成本。' },
      { type: 'ul', items: [
        '无代码或模板平台：前期成本低（港币 2 万至 8 万元）、上线快，但当流程偏离模板时限制较大，日后迁移也更困难',
        '外包或自由职业者团队：日费较低（中端应用约港币 40 万至 80 万元），但你要承担更多管理、沟通与质量风险',
        '香港代理公司或产品团队：日费较高（中端约港币 30 万至 80 万元以上），但沟通更紧密、有本地责任，以及上线后支持',
      ] },
      { type: 'h2', text: '预算如何按阶段分布' },
      { type: 'p', text: '一个管理良好的项目会按阶段分配预算，而不是一次投入。典型分布如下：' },
      { type: 'ul', items: [
        '探索与范围界定：5–10%——目标、用户流程、技术计划',
        'UX 与 UI 设计：15–20%——线框图、设计系统、原型',
        '开发：40–50%——前端、后端、集成',
        '质量保证：10–15%——测试计划、设备测试、修复',
        '上线与部署：5%——商店审核、监控、交接',
        '上线后支持：每年约开发成本的 10–20%',
      ] },
      { type: 'h2', text: '常被忽略的持续成本' },
      { type: 'p', text: '开发价格只是总成本的一部分。你还需要预留 Apple 与 Google 开发者账户、主机与数据库、推送通知服务、支付手续费、第三方 API、商店审核周期及每月维护。经验法则是每年预留初始开发成本的 15–20%，用于修复、更新与操作系统变更。' },
      { type: 'h2', text: '如何把项目控制在预算内' },
      { type: 'ul', items: [
        '索取报价前先写下一页范围，并用同一份清单比较',
        '分阶段构建：先推出核心流程，再加入功能',
        '先进行固定费用的探索阶段，减少全面开发前的不确定性',
        '由一位决策者负责审批，避免反馈周期过长',
        '要求逐项报价，列明阶段、假设与不包含的项目',
        '从第一天就规划维护，而不是视为可选项',
      ] },
      { type: 'h2', text: 'MVP 要多少钱？' },
      { type: 'p', text: '真正的 MVP——一个核心用户流程、单一或跨平台、最基本的管理后台——在香港一般为港币 15 万至 30 万元；若接受较多使用现成服务与模板，可为港币 8 万至 15 万元。关键是决定测试想法真正需要什么，而不是你想要什么。' },
      { type: 'h2', text: '10 万港币以下可以构建应用吗？' },
      { type: 'p', text: '可以，但期望要与预算相符。10 万港币以下通常只能做到模板或无代码方案、单一平台、简单功能及有限的定制设计。这可以是验证需求的有效方式，但复杂支付、系统集成或受监管数据，一般无法在这个价位可靠地交付。' },
      { type: 'h2', text: '需要多长时间？' },
      { type: 'p', text: 'MVP 一般需 8–12 周。包含定制设计、账户与支付的中端应用需 3–5 个月。具备多个角色与集成的大型平台通常需 5–8 个月或以上。延误最常见的原因是内容迟交、决策缓慢及开发中途变更范围，而不是开发人员的速度。' },
      { type: 'h2', text: '实例：预约应用' },
      { type: 'p', text: '想象一个诊所预约应用：患者账户、预约选择、推送提醒、员工日历与简单管理后台。2026 年香港的实际估算：探索 港币 25,000；UX/UI 港币 60,000；iOS 与 Android 共用代码库开发 港币 280,000；后端与管理后台 港币 90,000；测试与上线 港币 45,000——持续成本前约港币 500,000。' },
      { type: 'h2', text: '常见的超支原因' },
      { type: 'ul', items: [
        '开发开始后没有变更流程就新增功能',
        '页面完成后才更改设计',
        '相关方延迟反馈拉长时间表',
        '内容、测试设备或商店账户的所有权不清',
        '低估第三方 API 费用与审批延误',
      ] },
      { type: 'h2', text: '聘请前应问的问题' },
      { type: 'ul', items: [
        '实际由谁构建应用？是否为内部团队？',
        '每个阶段包含什么、明确不包含什么？',
        '如何处理变更请求与延误？',
        '最终代码、账户与设计由谁拥有？',
        '上线后支持的费用是多少？',
      ] },
      { type: 'h2', text: '下一步' },
      { type: 'p', text: '如果你正计划构建应用，先写下最重要的单一流程及相关限制。把它交给开发团队，要求分阶段的估算而不是单一数字——这样你会有更实际的预算，以及更安全的上线方式。' },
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
