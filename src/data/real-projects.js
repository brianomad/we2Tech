// Anonymised real project case studies. Client/brand names are intentionally
// omitted. Content is based on the actual repositories in the workspace.

export const realProjects = [
  {
    slug: 'pet-care-marketplace',
    image: '/images/real-projects/pet-care-marketplace.webp',
    logo: '/images/real-projects/logos/pet-care-marketplace.png',
    title: {
      en: 'Hong Kong pet care marketplace',
      zh: '香港寵物護理配對平台',
      'zh-cn': '香港宠物护理配对平台',
    },
    type: {
      en: 'Web marketplace platform',
      zh: '網頁配對平台',
      'zh-cn': '网页配对平台',
    },
    summary: {
      en: 'A two-sided pet care marketplace connecting pet owners with groomers, sitters and walkers in Hong Kong — with booking, real-time chat, provider earnings and admin tools.',
      zh: '一個連接香港寵物主人與美容師、寵物保姆及遛狗員的雙邊配對平台，涵蓋預約、即時對話、服務者收入與管理後台。',
      'zh-cn': '一个连接香港宠物主人与美容师、宠物保姆及遛狗员的双边配对平台，涵盖预约、即时聊天、服务者收入与管理后台。',
    },
    challenge: {
      en: [
        'Pet owners were coordinating grooming, sitting and walking through messaging apps and phone calls. Providers needed a reliable way to manage availability and bookings, while the operator needed visibility over users, providers and payments.',
        'The platform also had to work in English and Traditional Chinese and serve customers, providers and administrators from one account system.',
      ],
      zh: [
        '寵物主人以往透過即時通訊軟件和電話安排美容、看護與遛狗服務。服務提供者需要可靠的方式管理檔期與預約，營運方亦需要掌握用戶、服務者與付款狀況。',
        '平台亦需同時支援英文與繁體中文，並以同一套帳戶系統服務客戶、服務提供者與管理員。',
      ],
      'zh-cn': [
        '宠物主人以往通过即时通讯软件和电话安排美容、看护与遛狗服务。服务提供者需要可靠的方式管理档期与预约，运营方也需要掌握用户、服务者与支付情况。',
        '平台还需同时支持英文与简体中文，并以同一套账户系统服务客户、服务提供者与管理员。',
      ],
    },
    solution: {
      en: [
        'We built a bilingual web platform with separate customer, provider and admin experiences. Owners browse services, book appointments and chat in real time; providers manage schedules and track earnings; administrators manage listings, users and platform operations.',
        'The frontend runs on Next.js, while a standalone Express API with Prisma and MySQL handles authentication, bookings, messaging and provider payouts. Socket.IO powers live chat, and the web and API deploy separately for stable operation.',
      ],
      zh: [
        '我們建立了雙語網頁平台，分別提供客戶、服務提供者與管理員體驗。主人可瀏覽服務、預約及即時對話；服務者可管理檔期與查看收入；管理員可管理服務列表、用戶與平台營運。',
        '前端採用 Next.js，獨立 Express API 配合 Prisma 與 MySQL 處理驗證、預約、訊息與服務者結算。Socket.IO 支援即時對話，網頁與 API 分開部署以保持穩定運作。',
      ],
      'zh-cn': [
        '我们构建了双语网页平台，分别提供客户、服务提供者与管理员体验。主人可以浏览服务、预约及即时聊天；服务者可以管理档期与查看收入；管理员可以管理服务列表、用户与平台运营。',
        '前端采用 Next.js，独立 Express API 配合 Prisma 与 MySQL 处理验证、预约、消息与服务者结算。Socket.IO 支持即时聊天，网页与 API 分开部署以保持稳定运行。',
      ],
    },
    features: {
      en: [
        'Customer and provider accounts with role-based access',
        'Service listings and booking management',
        'Real-time chat via Socket.IO',
        'Provider earnings tracking',
        'Admin panel for users, listings and operations',
        'English and Traditional Chinese interface',
      ],
      zh: [
        '客戶與服務提供者帳戶及角色權限',
        '服務列表與預約管理',
        '以 Socket.IO 實現即時對話',
        '服務提供者收入追蹤',
        '用戶、服務列表與營運管理後台',
        '英文與繁體中文介面',
      ],
      'zh-cn': [
        '客户与服务提供者账户及角色权限',
        '服务列表与预约管理',
        '通过 Socket.IO 实现即时聊天',
        '服务提供者收入追踪',
        '用户、服务列表与运营管理后台',
        '英文与简体中文界面',
      ],
    },
    tech: [
      'Next.js 14',
      'React 18',
      'TypeScript',
      'Tailwind CSS',
      'Express',
      'Prisma',
      'MySQL',
      'Socket.IO',
      'Vercel',
      'DigitalOcean',
    ],
    services: ['web-app-development', 'server-deployment'],
  },
  {
    slug: 'candle-brand-storefront',
    image: '/images/real-projects/candle-brand-storefront.webp',
    logo: '/images/real-projects/logos/candle-brand-storefront.png',
    title: {
      en: 'Bilingual e-commerce storefront for a Hong Kong candle brand',
      zh: '香港香氛蠟燭品牌雙語電子商務網站',
      'zh-cn': '香港香氛蜡烛品牌双语电子商务网站',
    },
    type: {
      en: 'E-commerce storefront',
      zh: '電子商務網站',
      'zh-cn': '电子商务网站',
    },
    summary: {
      en: 'A bilingual direct-to-consumer storefront for a Hong Kong fragrance and candle brand, covering product browsing, customer accounts, blog content and order management.',
      zh: '為香港香氛與蠟燭品牌建立的雙語直銷網站，涵蓋產品瀏覽、客戶帳戶、網誌內容與訂單管理。',
      'zh-cn': '为香港香氛与蜡烛品牌构建的双语直销网站，涵盖产品浏览、客户账户、博客内容与订单管理。',
    },
    challenge: {
      en: [
        'The brand needed a fast, distinctive online store that could present products and editorial content in English and Traditional Chinese, while keeping day-to-day content and order management simple for a small team.',
        'The build also had to leave room for a payment gateway and future marketing automation without reworking the storefront.',
      ],
      zh: [
        '品牌需要一個快速而具特色的網店，能以英文及繁體中文呈現產品與內容，同時讓小團隊輕鬆管理日常內容與訂單。',
        '系統亦需預留付款閘道與日後營銷自動化的空間，避免日後重新改動整個網站。',
      ],
      'zh-cn': [
        '品牌需要一个快速且具特色的网店，能以英文及简体中文呈现产品与内容，同时让小团队轻松管理日常内容与订单。',
        '系统还需预留支付网关与日后营销自动化的空间，避免日后重新改动整个网站。',
      ],
    },
    solution: {
      en: [
        'We built a Next.js App Router storefront with a MySQL and Prisma data layer, bilingual routing, email OTP accounts, transactional email and a blog. Product, review and content records can be managed through an admin/seed workflow.',
        'The storefront is structured so a payment gateway can be connected through a single payment module, with Vercel analytics and scheduled jobs ready for follow-up automations.',
      ],
      zh: [
        '我們以 Next.js App Router 建立網店，配合 MySQL 與 Prisma 資料層、雙語路由、電郵一次性密碼帳戶、交易電郵與網誌。產品、評價與內容可透過管理及種子流程維護。',
        '網站結構讓付款閘道可透過單一付款模組接入，並配合 Vercel 分析與排程工作，為日後自動化做好準備。',
      ],
      'zh-cn': [
        '我们以 Next.js App Router 构建网店，配合 MySQL 与 Prisma 数据层、双语路由、邮箱一次性密码账户、交易邮件与博客。产品、评价与内容可通过管理及种子流程维护。',
        '网站结构让支付网关可通过单一支付模块接入，并配合 Vercel 分析与定时任务，为日后自动化做好准备。',
      ],
    },
    features: {
      en: [
        'English and Traditional Chinese storefront',
        'Product catalogue and product detail pages',
        'Email OTP accounts and order history',
        'Blog and editorial content',
        'Admin and seed data for products, reviews and posts',
        'Payment module prepared for gateway integration',
      ],
      zh: [
        '英文與繁體中文網店',
        '產品目錄與產品詳情頁',
        '電郵一次性密碼帳戶與訂單紀錄',
        '網誌與專題內容',
        '產品、評價與文章的管理及種子資料',
        '預留付款閘道接入的付款模組',
      ],
      'zh-cn': [
        '英文与简体中文网店',
        '产品目录与产品详情页',
        '邮箱一次性密码账户与订单记录',
        '博客与专题内容',
        '产品、评价与文章的管理及种子数据',
        '预留支付网关接入的支付模块',
      ],
    },
    tech: [
      'Next.js 15',
      'React',
      'TypeScript',
      'Tailwind CSS v4',
      'Prisma',
      'MySQL',
      'next-intl',
      'Vercel',
    ],
    services: ['web-app-development', 'ui-ux-design'],
  },
  {
    slug: 'driving-school-marketplace',
    image: '/images/real-projects/driving-school-marketplace.webp',
    logo: '/images/real-projects/logos/driving-school-marketplace.png',
    title: {
      en: 'Hong Kong driving-school marketplace',
      zh: '香港駕駛學校配對平台',
      'zh-cn': '香港驾校配对平台',
    },
    type: {
      en: 'Mobile marketplace platform',
      zh: '流動配對平台',
      'zh-cn': '移动配对平台',
    },
    summary: {
      en: 'A Hong Kong driving-school marketplace with separate student and instructor apps connected to a shared booking and account API.',
      zh: '一個香港駕駛學校配對平台，提供學生與師傅獨立應用程式，連接同一個預約與帳戶 API。',
      'zh-cn': '一个香港驾校配对平台，提供学员与教练独立应用程序，连接同一个预约与账户 API。',
    },
    challenge: {
      en: [
        'Learner drivers and driving instructors were finding each other through referrals and messaging, with no shared view of availability, lessons or student progress.',
        'The product needed two mobile apps — one for students and one for instructors/admin — backed by a single API, with SMS verification and push notifications.',
      ],
      zh: [
        '學車人士與師傅主要透過轉介和訊息聯絡，缺乏統一的檔期、課堂與學習進度檢視方式。',
        '產品需要兩個流動應用程式——學生版與師傅管理版——共用同一個 API，並支援短訊驗證與推送通知。',
      ],
      'zh-cn': [
        '学车人士与教练主要通过转介和消息联系，缺乏统一的档期、课堂与学习进度查看方式。',
        '产品需要两个移动应用程序——学员版与教练管理版——共用同一个 API，并支持短信验证与推送通知。',
      ],
    },
    solution: {
      en: [
        'We delivered a monorepo with an Express and MongoDB API and two React Native apps built with Expo. Students discover instructors and manage lessons; instructors manage schedules and student records; administrators oversee accounts from the instructor app.',
        'JWT authentication, SMS OTP, push notifications for iOS and Android, Sentry error monitoring and EAS updates keep the platform operable as the marketplace grows.',
      ],
      zh: [
        '我們交付了一個 monorepo，包含 Express 與 MongoDB API，以及兩個以 Expo 建立的 React Native 應用程式。學生可尋找師傅及管理課堂；師傅可管理檔期與學生紀錄；管理員可從師傅版管理帳戶。',
        'JWT 驗證、短訊一次性密碼、iOS 與 Android 推送通知、Sentry 錯誤監控及 EAS 更新，讓平台可隨業務增長持續運作。',
      ],
      'zh-cn': [
        '我们交付了一个 monorepo，包含 Express 与 MongoDB API，以及两个以 Expo 构建的 React Native 应用程序。学员可以寻找教练及管理课程；教练可以管理档期与学员记录；管理员可以从教练版管理账户。',
        'JWT 验证、短信一次性密码、iOS 与 Android 推送通知、Sentry 错误监控及 EAS 更新，让平台可随业务增长持续运行。',
      ],
    },
    features: {
      en: [
        'Separate student and instructor/admin mobile apps',
        'Shared Express API with MongoDB',
        'SMS OTP verification and JWT accounts',
        'iOS and Android push notifications',
        'Lesson and schedule management',
        'Traditional Chinese interface with Sentry monitoring',
      ],
      zh: [
        '學生與師傅／管理員獨立流動應用程式',
        '共用 Express API 與 MongoDB',
        '短訊一次性密碼驗證與 JWT 帳戶',
        'iOS 與 Android 推送通知',
        '課堂與檔期管理',
        '繁體中文介面與 Sentry 監控',
      ],
      'zh-cn': [
        '学员与教练／管理员独立移动应用程序',
        '共用 Express API 与 MongoDB',
        '短信一次性密码验证与 JWT 账户',
        'iOS 与 Android 推送通知',
        '课程与档期管理',
        '简体中文界面与 Sentry 监控',
      ],
    },
    tech: [
      'React Native',
      'Expo',
      'Redux Toolkit',
      'Express.js',
      'MongoDB',
      'Mongoose',
      'Firebase',
      'Sentry',
    ],
    services: ['mobile-app-development', 'server-deployment'],
  },
  {
    slug: 'student-community-app',
    image: '/images/real-projects/student-community-app.webp',
    logo: '/images/real-projects/logos/student-community-app.png',
    title: {
      en: 'Hong Kong university student community app',
      zh: '香港大學生校園社群應用程式',
      'zh-cn': '香港大学生校园社区应用程序',
    },
    type: {
      en: 'Mobile community platform',
      zh: '流動社群平台',
      'zh-cn': '移动社区平台',
    },
    summary: {
      en: 'A Hong Kong university student community app and backend covering campus feed posts, events, student offers and notifications.',
      zh: '一個香港大學生校園社群應用程式與後端，涵蓋校園動態、活動、學生優惠與通知。',
      'zh-cn': '一个香港大学生校园社区应用程序与后端，涵盖校园动态、活动、学生优惠与通知。',
    },
    challenge: {
      en: [
        'Students across Hong Kong universities needed one place for campus news, events and student offers, with a feed that felt fast on mobile and an admin workflow for managing content.',
        'The product required a React Native app and a separate API with reliable data relationships, caching and media storage.',
      ],
      zh: [
        '香港多間大學的學生需要一個集中查看校園資訊、活動與學生優惠的地方，流動版動態要快速，管理員亦需有效管理內容。',
        '產品需要 React Native 應用程式與獨立 API，並具備可靠資料關聯、快取與媒體儲存。',
      ],
      'zh-cn': [
        '香港多所大学的学生需要一个集中查看校园资讯、活动与学生优惠的地方，移动端动态要快速，管理员也需要有效管理内容。',
        '产品需要 React Native 应用程序与独立 API，并具备可靠数据关联、缓存与媒体存储。',
      ],
    },
    solution: {
      en: [
        'We built a React Native Expo app backed by an Express and Prisma API on MySQL with Redis caching and Cloudinary media storage. The app includes feeds, search, university pages, events, coupons and profile features.',
        'Push notifications and a shared API let one team manage content for multiple universities while keeping mobile releases straightforward.',
      ],
      zh: [
        '我們建立了 React Native Expo 應用程式，後端採用 Express 與 Prisma API、MySQL、Redis 快取及 Cloudinary 媒體儲存。應用程式包含動態、搜尋、大學頁面、活動、優惠券與個人檔案功能。',
        '推送通知與共用 API 讓同一團隊可管理多間大學的內容，同時保持流動版發佈簡單直接。',
      ],
      'zh-cn': [
        '我们构建了 React Native Expo 应用程序，后端采用 Express 与 Prisma API、MySQL、Redis 缓存及 Cloudinary 媒体存储。应用程序包含动态、搜索、大学页面、活动、优惠券与个人资料功能。',
        '推送通知与共用 API 让同一团队可以管理多所大学的内容，同时保持移动端发布简单直接。',
      ],
    },
    features: {
      en: [
        'Campus feed and search',
        'University pages and student offers',
        'Events and coupon listings',
        'Account and profile features',
        'Push notifications',
        'Admin/API for content and media',
      ],
      zh: [
        '校園動態與搜尋',
        '大學頁面與學生優惠',
        '活動與優惠券列表',
        '帳戶與個人檔案功能',
        '推送通知',
        '內容與媒體管理 API',
      ],
      'zh-cn': [
        '校园动态与搜索',
        '大学页面与学生优惠',
        '活动与优惠券列表',
        '账户与个人资料功能',
        '推送通知',
        '内容与媒体管理 API',
      ],
    },
    tech: [
      'React Native',
      'Expo',
      'Express',
      'Prisma',
      'MySQL',
      'Redis',
      'Cloudinary',
      'Firebase',
    ],
    services: ['mobile-app-development', 'server-deployment'],
  },
  {
    slug: 'qimen-dun-jia-app',
    image: '/images/real-projects/qimen-dun-jia-app.webp',
    logo: '/images/real-projects/logos/qimen-dun-jia-app.png',
    title: {
      en: 'Qi Men Dun Jia mobile app',
      zh: '奇門遁甲流動應用程式',
      'zh-cn': '奇门遁甲移动应用程序',
    },
    type: {
      en: 'Mobile app + backend',
      zh: '流動應用程式與後端',
      'zh-cn': '移动应用程序与后端',
    },
    summary: {
      en: 'An Expo mobile app with a Node.js backend that calculates and displays Qi Men Dun Jia nine-palace charts, with premium access and admin review.',
      zh: '一個 Expo 流動應用程式配合 Node.js 後端，計算並顯示奇門遁甲九宮格，並提供進階權限與管理審核。',
      'zh-cn': '一个 Expo 移动应用程序配合 Node.js 后端，计算并显示奇门遁甲九宫格，并提供高级权限与管理审核。',
    },
    challenge: {
      en: [
        'The product needed to turn a complex Qi Men Dun Jia calculation method into a clear nine-palace chart on a phone, while handling accounts and paid access without overwhelming the interface.',
        'Premium upgrades needed a simple manual receipt-upload and admin approval flow.',
      ],
      zh: [
        '產品需要把複雜的奇門遁甲計算方法，轉化為手機上清晰易讀的九宮格，同時處理帳戶與付費權限，而不令介面過於複雜。',
        '進階升級需要簡單的手動收據上載與管理員審批流程。',
      ],
      'zh-cn': [
        '产品需要把复杂的奇门遁甲计算方法，转化为手机上清晰易读的九宫格，同时处理账户与付费权限，而不让界面过于复杂。',
        '高级升级需要简单的手动收据上传与管理员审批流程。',
      ],
    },
    solution: {
      en: [
        'We built an Expo React Native app with a Node.js/Express API. Users register by phone with SMS verification, choose date, time and filters, then view a nine-palace chart generated by shared calculation logic.',
        'The app includes profile settings, language switching, premium receipt uploads and an admin console for approving receipts and managing users.',
      ],
      zh: [
        '我們建立了 Expo React Native 應用程式與 Node.js／Express API。用戶以電話及短訊驗證註冊，選擇日期、時間與篩選條件，然後查看由共用計算邏輯產生的九宮格。',
        '應用程式包含個人設定、語言切換、進階收據上載，以及審批收據與管理用戶的管理介面。',
      ],
      'zh-cn': [
        '我们构建了 Expo React Native 应用程序与 Node.js／Express API。用户通过手机及短信验证注册，选择日期、时间与筛选条件，然后查看由共用计算逻辑生成的九宫格。',
        '应用程序包含个人设置、语言切换、高级收据上传，以及审批收据与管理用户的管理界面。',
      ],
    },
    features: {
      en: [
        'Nine-palace chart calculation and display',
        'Phone registration with SMS verification',
        'Date/time selection and filters',
        'Premium receipt upload and admin approval',
        'Admin user management',
        'Language switcher',
      ],
      zh: [
        '九宮格計算與顯示',
        '電話註冊與短訊驗證',
        '日期／時間選擇與篩選',
        '進階收據上載與管理審批',
        '管理員用戶管理',
        '語言切換',
      ],
      'zh-cn': [
        '九宫格计算与显示',
        '手机注册与短信验证',
        '日期／时间选择与筛选',
        '高级收据上传与管理审批',
        '管理员用户管理',
        '语言切换',
      ],
    },
    tech: ['React Native', 'Expo', 'Redux Toolkit', 'Node.js', 'Express', 'SMS verification'],
    services: ['mobile-app-development', 'server-deployment'],
  },
  {
    slug: 'couples-private-space-app',
    image: '/images/real-projects/couples-private-space-app.webp',
    logo: '/images/real-projects/logos/couples-private-space-app.png',
    title: {
      en: 'Private couples app with subscriptions',
      zh: '私人情侶應用程式與訂閱系統',
      'zh-cn': '私密情侣应用程序与订阅系统',
    },
    type: {
      en: 'Own product — mobile app + platform',
      zh: '自家產品——流動應用程式與平台',
      'zh-cn': '自有产品——移动应用程序与平台',
    },
    summary: {
      en: 'An own-product mobile app for couples: private chat, shared album, voice calls, anniversary counters, calendar, notes and premium subscriptions.',
      zh: '自家研發的情侶流動應用程式：私人對話、共享相簿、語音通話、紀念日倒數、日曆、筆記與進階訂閱。',
      'zh-cn': '自主研发的情侣移动应用程序：私密聊天、共享相册、语音通话、纪念日倒数、日历、笔记与高级订阅。',
    },
    challenge: {
      en: [
        'We wanted a private, ad-free space for two people to share daily life — messages, photos, calls and key dates — without mixing it into public social feeds.',
        'The product needed pairing by invite code, a trial and premium subscription model, media storage and background reminders across iOS and Android.',
      ],
      zh: [
        '我們希望為兩個人提供私密、無廣告的空間，分享日常生活——訊息、相片、通話與重要日子——而不用混入公開社交動態。',
        '產品需要以邀請碼配對、試用與進階訂閱模式、媒體儲存，以及跨 iOS 與 Android 的背景提醒。',
      ],
      'zh-cn': [
        '我们希望为两个人提供私密、无广告的空间，分享日常生活——消息、照片、通话与重要日子——而不用混入公开社交动态。',
        '产品需要以邀请码配对、试用与高级订阅模式、媒体存储，以及跨 iOS 与 Android 的后台提醒。',
      ],
    },
    solution: {
      en: [
        'We designed and built the Expo React Native app and Express/Prisma API with MySQL, Redis, Socket.IO and Cloudinary storage. Couples pair with an invite code and share one permanent space with chat, album, calls, notes, calendar and a home screen counting time together.',
        'A trial-to-premium flow is managed on the server, including storage limits and background jobs for trial and anniversary reminders.',
      ],
      zh: [
        '我們設計並建立 Expo React Native 應用程式與 Express／Prisma API，配合 MySQL、Redis、Socket.IO 及 Cloudinary 儲存。情侶以邀請碼配對，共享一個永久空間，包含對話、相簿、通話、筆記、日曆，以及計算相處時間的主頁。',
        '試用到進階的流程由伺服器管理，包括儲存上限，以及試用與紀念日提醒的背景工作。',
      ],
      'zh-cn': [
        '我们设计并构建 Expo React Native 应用程序与 Express／Prisma API，配合 MySQL、Redis、Socket.IO 及 Cloudinary 存储。情侣以邀请码配对，共享一个永久空间，包含聊天、相册、通话、笔记、日历，以及计算相处时间的主页。',
        '试用到高级的流程由服务器管理，包括存储上限，以及试用与纪念日提醒的后台任务。',
      ],
    },
    features: {
      en: [
        'Pairing by invite code',
        'Private chat and real-time calls',
        'Shared photo album and background editor',
        'Anniversary and love counters',
        'Shared calendar and notes',
        'Trial and premium subscription flow',
      ],
      zh: [
        '以邀請碼配對',
        '私人對話與即時通話',
        '共享相簿與背景編輯器',
        '紀念日與相處倒數',
        '共享日曆與筆記',
        '試用與進階訂閱流程',
      ],
      'zh-cn': [
        '通过邀请码配对',
        '私密聊天与实时通话',
        '共享相册与背景编辑器',
        '纪念日与相处倒数',
        '共享日历与笔记',
        '试用与高级订阅流程',
      ],
    },
    tech: [
      'React Native',
      'Expo',
      'Express',
      'Prisma',
      'MySQL',
      'Redis',
      'Socket.IO',
      'Cloudinary',
    ],
    services: ['mobile-app-development', 'ui-ux-design', 'server-deployment'],
  },
];

export const REAL_PROJECT_SLUGS = realProjects.map((project) => project.slug);

export function getRealProject(slug) {
  return realProjects.find((project) => project.slug === slug) || null;
}

export function localizedField(project, field, locale) {
  const value = project[field];
  if (!value) return '';
  if (Array.isArray(value)) return value;
  if (typeof value === 'string') return value;
  return value[locale] || value.en || '';
}
