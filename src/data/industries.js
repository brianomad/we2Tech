export const industries = {
  fintech: {
    slug: 'fintech',
    name: { en: 'Fintech', zh: '金融科技', 'zh-cn': '金融科技' },
    en: {
      seo: {
        path: '/industries/fintech',
        title: 'Fintech App & Platform Development | we2Tech',
        description:
          'Secure fintech software development: payments, wallets, dashboards and compliance-aware workflows for financial products.',
      },
      hero: {
        eyebrow: 'Fintech',
        title: 'Financial products built for trust and auditability',
        slogan:
          'Payments, wallets, dashboards and internal tools with the security and traceability financial products demand.',
      },
      intro:
        'Fintech work is judged on correctness. We design transaction flows, permissions and audit trails first, then build the experience around them.',
      challenges: {
        title: 'What we solve',
        items: [
          'Payment and payout flows with clear reconciliation',
          'KYC and onboarding workflows with document capture',
          'Role-based access and approval chains',
          'Dashboards and reporting for operations and compliance',
        ],
      },
      approach: {
        title: 'How we work',
        text: 'We start with the money flow and the failure cases, write them down, and build in small verifiable steps with testable audit trails.',
      },
      faq: [
        { q: 'Can you integrate with payment providers?', a: 'Yes — Stripe, Adyen, FPS and local wallets can be integrated depending on your licence and risk model.' },
        { q: 'Do you work with regulated teams?', a: 'We work alongside your compliance and risk stakeholders and design for the controls they require.' },
      ],
      cta: { title: 'Building a financial product?', text: 'Tell us about the flow you need to support and the controls around it.' },
    },
    zh: {
      seo: {
        path: '/industries/fintech',
        title: '金融科技應用與平台開發 | we2Tech',
        description: '安全的金融科技軟件開發：支付、錢包、儀表板與符合合規要求的工作流程。',
      },
      hero: {
        eyebrow: '金融科技',
        title: '為信任與可審計性而建的金融產品',
        slogan: '具備金融產品所需保安與可追溯性的支付、錢包、儀表板與內部工具。',
      },
      intro: '金融科技項目的重點是正確性。我們先設計交易流程、權限與審計軌跡，再圍繞它們建立體驗。',
      challenges: {
        title: '我們解決什麼',
        items: [
          '具有清晰對帳的支付與撥款流程',
          '包含文件擷取的 KYC 與開戶流程',
          '角色權限與審批鏈',
          '營運與合規用的儀表板與報告',
        ],
      },
      approach: {
        title: '我們的工作方式',
        text: '我們先梳理資金流程與失敗情況，把它們寫下來，再以小型可驗證步驟建立可測試的審計軌跡。',
      },
      faq: [
        { q: '可以整合支付服務商嗎？', a: '可以——Stripe、Adyen、轉數快及本地錢包可視乎你的牌照與風險模型整合。' },
        { q: '你們會與受規管團隊合作嗎？', a: '會。我們與你的合規及風險持份者合作，按他們要求的控制設計。' },
      ],
      cta: { title: '正在建立金融產品？', text: '告訴我們你要支援的流程與相關控制。' },
    },
    'zh-cn': {
      seo: {
        path: '/industries/fintech',
        title: '金融科技应用与平台开发 | we2Tech',
        description: '安全的金融科技软件开发：支付、钱包、仪表盘与符合合规要求的工作流程。',
      },
      hero: {
        eyebrow: '金融科技',
        title: '为信任与可审计性而建的金融产品',
        slogan: '具备金融产品所需安全与可追溯性的支付、钱包、仪表盘与内部工具。',
      },
      intro: '金融科技项目的重点是正确性。我们先设计交易流程、权限与审计轨迹，再围绕它们构建体验。',
      challenges: {
        title: '我们解决什么',
        items: [
          '具有清晰对账的支付与拨款流程',
          '包含文件采集的 KYC 与开户流程',
          '角色权限与审批链',
          '运营与合规用的仪表盘与报告',
        ],
      },
      approach: {
        title: '我们的工作方式',
        text: '我们先梳理资金流程与失败情况，把它们写下来，再以小型可验证步骤构建可测试的审计轨迹。',
      },
      faq: [
        { q: '可以集成支付服务商吗？', a: '可以——Stripe、Adyen、转数快及本地钱包可视乎你的牌照与风险模型集成。' },
        { q: '你们会与受监管团队合作吗？', a: '会。我们与你的合规及风险相关方合作，按他们要求的控制设计。' },
      ],
      cta: { title: '正在构建金融产品？', text: '告诉我们你要支持的流程与相关控制。' },
    },
  },

  healthcare: {
    slug: 'healthcare',
    name: { en: 'Healthcare', zh: '醫療', 'zh-cn': '医疗' },
    en: {
      seo: {
        path: '/industries/healthcare',
        title: 'Healthcare Software & App Development | we2Tech',
        description:
          'Patient-facing apps, clinic portals and scheduling systems designed for privacy, reliability and clinical workflows.',
      },
      hero: {
        eyebrow: 'Healthcare',
        title: 'Software that fits clinical workflows',
        slogan: 'Appointments, records and patient communication built around how clinics actually run.',
      },
      intro: 'Healthcare software has to be simple for staff under time pressure, and careful with personal data. We design for both.',
      challenges: {
        title: 'What we solve',
        items: [
          'Appointment booking and reminders',
          'Patient portals and secure messaging',
          'Clinic operations and scheduling dashboards',
          'Access controls and audit logging for sensitive records',
        ],
      },
      approach: {
        title: 'How we work',
        text: 'We shadow the real workflow, map who can see what, and keep clinical staff in the design loop from the first prototype.',
      },
      faq: [
        { q: 'Is patient data handled securely?', a: 'Yes — we design around least-privilege access, encryption in transit and at rest, and audit logs.' },
        { q: 'Do you integrate with existing systems?', a: 'We can integrate with APIs exposed by existing practice management or EHR systems.' },
      ],
      cta: { title: 'Working on a clinic or health product?', text: 'Share the workflow and the data rules; we will suggest a safe, practical scope.' },
    },
    zh: {
      seo: {
        path: '/industries/healthcare',
        title: '醫療軟件與應用程式開發 | we2Tech',
        description: '面向患者的應用、診所平台與預約系統，兼顧私隱、可靠性與臨床流程。',
      },
      hero: {
        eyebrow: '醫療',
        title: '貼合臨床流程的軟件',
        slogan: '圍繞診所實際運作而建的預約、紀錄與患者溝通。',
      },
      intro: '醫療軟件既要讓時間緊迫的員工易用，也要謹慎處理個人資料。我們兩者兼顧。',
      challenges: {
        title: '我們解決什麼',
        items: [
          '預約與提醒',
          '患者平台與安全訊息',
          '診所營運與排程儀表板',
          '敏感紀錄的存取控制與審計日誌',
        ],
      },
      approach: {
        title: '我們的工作方式',
        text: '我們觀察真實流程、釐清誰可看到什麼，並由第一個原型開始讓臨床人員參與設計。',
      },
      faq: [
        { q: '患者資料如何處理？', a: '會以最小權限存取、傳輸與靜態加密及審計日誌來設計。' },
        { q: '可以整合現有系統嗎？', a: '可以整合現有診所管理或電子健康紀錄系統提供的 API。' },
      ],
      cta: { title: '正在開發診所或健康產品？', text: '分享流程與資料規則，我們會建議安全而實際的範圍。' },
    },
    'zh-cn': {
      seo: {
        path: '/industries/healthcare',
        title: '医疗软件与应用开发 | we2Tech',
        description: '面向患者的应用、诊所平台与预约系统，兼顾隐私、可靠性与临床流程。',
      },
      hero: {
        eyebrow: '医疗',
        title: '贴合临床流程的软件',
        slogan: '围绕诊所实际运营而建的预约、记录与患者沟通。',
      },
      intro: '医疗软件既要让时间紧迫的员工易用，也要谨慎处理个人数据。我们两者兼顾。',
      challenges: {
        title: '我们解决什么',
        items: [
          '预约与提醒',
          '患者平台与安全消息',
          '诊所运营与排程仪表盘',
          '敏感记录的访问控制与审计日志',
        ],
      },
      approach: {
        title: '我们的工作方式',
        text: '我们观察真实流程、厘清谁可以看到什么，并从第一个原型开始让临床人员参与设计。',
      },
      faq: [
        { q: '患者数据如何处理？', a: '会以最小权限访问、传输与静态加密及审计日志来设计。' },
        { q: '可以集成现有系统吗？', a: '可以集成现有诊所管理或电子健康记录系统提供的 API。' },
      ],
      cta: { title: '正在开发诊所或健康产品？', text: '分享流程与数据规则，我们会建议安全而实际的范围。' },
    },
  },

  logistics: {
    slug: 'logistics',
    name: { en: 'Logistics & Fleet', zh: '物流與車隊', 'zh-cn': '物流与车队' },
    en: {
      seo: {
        path: '/industries/logistics',
        title: 'Logistics & Fleet Software Development | we2Tech',
        description:
          'Dispatch, tracking, driver apps and operations dashboards for logistics, delivery and field-service teams.',
      },
      hero: {
        eyebrow: 'Logistics & Fleet',
        title: 'Operations software for moving things reliably',
        slogan: 'Dispatch, driver apps, proof of delivery and live dashboards that keep fleets coordinated.',
      },
      intro: 'Logistics software fails when the field app is hard to use or the operations view is out of date. We build both sides together.',
      challenges: {
        title: 'What we solve',
        items: [
          'Dispatch and route assignment',
          'Driver apps with offline-tolerant workflows',
          'Proof of delivery, photos and e-signatures',
          'Live operations dashboards and exception alerts',
        ],
      },
      approach: {
        title: 'How we work',
        text: 'We start from a day in the field and a day in the control room, then design the data flow between them.',
      },
      faq: [
        { q: 'Does the driver app work offline?', a: 'We design mobile flows to queue actions locally and sync when a connection returns.' },
        { q: 'Can you integrate with existing TMS or ERP?', a: 'Yes, where those systems provide APIs or import/export paths.' },
      ],
      cta: { title: 'Running a fleet or delivery operation?', text: 'Tell us where coordination breaks down today and we will map the fix.' },
    },
    zh: {
      seo: {
        path: '/industries/logistics',
        title: '物流與車隊軟件開發 | we2Tech',
        description: '為物流、配送與外勤團隊提供調度、追蹤、司機應用與營運儀表板。',
      },
      hero: {
        eyebrow: '物流與車隊',
        title: '可靠運送物品的營運軟件',
        slogan: '讓車隊保持協調的調度、司機應用、送達證明與即時儀表板。',
      },
      intro: '物流軟件失敗，往往因為外勤應用難用或營運畫面過時。我們同時建立兩端。',
      challenges: {
        title: '我們解決什麼',
        items: ['調度與路線分配', '可容忍離線的司機應用', '送達證明、相片與電子簽名', '即時營運儀表板與異常警報'],
      },
      approach: {
        title: '我們的工作方式',
        text: '我們由外勤的一天與控制室的一天開始，再設計兩者之間的資料流。',
      },
      faq: [
        { q: '司機應用可離線運作嗎？', a: '會設計成本地排隊動作，連線恢復時同步。' },
        { q: '可以整合現有 TMS 或 ERP 嗎？', a: '在系統提供 API 或匯入匯出路徑時可以。' },
      ],
      cta: { title: '正在營運車隊或配送業務？', text: '告訴我們目前協調在哪裡出問題，我們會梳理解決方案。' },
    },
    'zh-cn': {
      seo: {
        path: '/industries/logistics',
        title: '物流与车队软件开发 | we2Tech',
        description: '为物流、配送与外勤团队提供调度、追踪、司机应用与运营仪表盘。',
      },
      hero: {
        eyebrow: '物流与车队',
        title: '可靠运送物品的运营软件',
        slogan: '让车队保持协调的调度、司机应用、送达证明与实时仪表盘。',
      },
      intro: '物流软件失败，往往因为外勤应用难用或运营画面过时。我们同时构建两端。',
      challenges: {
        title: '我们解决什么',
        items: ['调度与路线分配', '可容忍离线的司机应用', '送达证明、照片与电子签名', '实时运营仪表盘与异常告警'],
      },
      approach: {
        title: '我们的工作方式',
        text: '我们由外勤的一天与控制室的一天开始，再设计两者之间的数据流。',
      },
      faq: [
        { q: '司机应用可离线运行吗？', a: '会设计成本地排队动作，连接恢复时同步。' },
        { q: '可以集成现有 TMS 或 ERP 吗？', a: '在系统提供 API 或导入导出路径时可以。' },
      ],
      cta: { title: '正在运营车队或配送业务？', text: '告诉我们目前协调在哪里出问题，我们会梳理解决方案。' },
    },
  },

  retail: {
    slug: 'retail',
    name: { en: 'Retail & F&B', zh: '零售與餐飲', 'zh-cn': '零售与餐饮' },
    en: {
      seo: {
        path: '/industries/retail',
        title: 'Retail & F&B Software Development | we2Tech',
        description:
          'E-commerce, ordering, loyalty and store operations software for retail and food & beverage businesses.',
      },
      hero: {
        eyebrow: 'Retail & F&B',
        title: 'Software that connects stores, kitchen and customers',
        slogan: 'Ordering, loyalty, inventory and store dashboards built for real daily operations.',
      },
      intro:
        'Retail and F&B teams need software that works during a rush. We build ordering, membership and store tools that stay simple under pressure.',
      challenges: {
        title: 'What we solve',
        items: [
          'Ordering and delivery workflows',
          'Loyalty, membership and promotions',
          'Inventory and store stock visibility',
          'Staff and store operations dashboards',
        ],
      },
      approach: {
        title: 'How we work',
        text: 'We map the busiest hour of the day first and design for it, then layer in reporting and back-office features.',
      },
      faq: [
        { q: 'Can you integrate POS and payment systems?', a: 'We integrate with providers that expose APIs, including common payment gateways and POS systems.' },
        { q: 'Do you build for multiple locations?', a: 'Yes — multi-store inventory, permissions and reporting are supported.' },
      ],
      cta: { title: 'Running stores, restaurants or an online shop?', text: 'Tell us what slows down your busiest hour and we will suggest a scope.' },
    },
    zh: {
      seo: {
        path: '/industries/retail',
        title: '零售與餐飲軟件開發 | we2Tech',
        description: '為零售與餐飲業務提供電子商務、點餐、會員與門店營運軟件。',
      },
      hero: {
        eyebrow: '零售與餐飲',
        title: '連接門店、廚房與顧客的軟件',
        slogan: '為真實日常營運而建的點餐、會員、庫存與門店儀表板。',
      },
      intro: '零售與餐飲團隊需要在高鋒時段仍可運作的軟件。我們建立保持簡單、在壓力下可用的點餐、會員與門店工具。',
      challenges: {
        title: '我們解決什麼',
        items: ['點餐與外送流程', '會員、獎賞與推廣', '庫存與門店存貨可視性', '員工與門店營運儀表板'],
      },
      approach: {
        title: '我們的工作方式',
        text: '我們先梳理一天最繁忙的時段並為它設計，再加入報告與後台功能。',
      },
      faq: [
        { q: '可以整合 POS 與支付系統嗎？', a: '可整合提供 API 的服務商，包括常見支付閘道與 POS 系統。' },
        { q: '可以為多間門店建立嗎？', a: '可以——支援多店庫存、權限與報告。' },
      ],
      cta: { title: '正在經營門店、餐廳或網店？', text: '告訴我們最繁忙時段什麼拖慢了你，我們會建議範圍。' },
    },
    'zh-cn': {
      seo: {
        path: '/industries/retail',
        title: '零售与餐饮软件开发 | we2Tech',
        description: '为零售与餐饮业务提供电子商务、点餐、会员与门店运营软件。',
      },
      hero: {
        eyebrow: '零售与餐饮',
        title: '连接门店、厨房与顾客的软件',
        slogan: '为真实日常运营而建的點餐、会员、库存与门店仪表盘。',
      },
      intro: '零售与餐饮团队需要在高风时段仍可运行的软件。我们构建保持简单、在压力下可用的点餐、会员与门店工具。',
      challenges: {
        title: '我们解决什么',
        items: ['點餐与外送流程', '会员、奖励与推广', '库存与门店存货可见性', '员工与门店运营仪表盘'],
      },
      approach: {
        title: '我们的工作方式',
        text: '我们先梳理一天最繁忙的时段并为它设计，再加入报告与后台功能。',
      },
      faq: [
        { q: '可以集成 POS 与支付系统吗？', a: '可集成提供 API 的服务商，包括常见支付网关与 POS 系统。' },
        { q: '可以为多家门店构建吗？', a: '可以——支持多店库存、权限与报告。' },
      ],
      cta: { title: '正在经营门店、餐厅或网店？', text: '告诉我们最繁忙时段什么拖慢了你，我们会建议范围。' },
    },
  },
};

export const INDUSTRY_SLUGS = Object.keys(industries);

export function getIndustry(slug, locale = 'en') {
  const entry = industries[slug];
  if (!entry) return null;
  return entry[locale] || entry.en;
}

export function getIndustryName(slug, locale = 'en') {
  const entry = industries[slug];
  if (!entry) return '';
  return (entry.name && (entry.name[locale] || entry.name.en)) || '';
}

export default industries;
