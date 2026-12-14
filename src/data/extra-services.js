// Additional services used by /services and /services/<slug>.
// Content is plain data so it can be rendered by SimpleServicePage in any locale.

const paths = {
  hardware: '/services/hardware-iot-development',
  events: '/services/event-technology',
  consulting: '/services/it-consulting-security',
  staffing: '/services/it-staffing-outsourcing',
};

export const extraServices = {
  'hardware-iot-development': {
    en: {
      name: 'Hardware & IoT Development',
      hubBlurb: 'Connected products: PCB design, firmware, sensors and cloud dashboards.',
      seo: {
        path: paths.hardware,
        title: 'Hardware & IoT Product Development | we2Tech',
        description:
          'From concept and PCB prototyping to firmware and connected cloud dashboards — hardware and IoT product development for teams worldwide.',
      },
      hero: {
        eyebrow: 'Hardware & IoT',
        title: 'Connected products, from prototype to production',
        slogan:
          'We help teams turn a hardware idea into a working prototype and a connected product they can operate at scale.',
      },
      intro:
        'Hardware projects fail when the electronics, firmware and cloud are designed in isolation. We plan them together: power, connectivity, sensors, firmware, device management and the dashboards your team uses every day.',
      bullets: {
        title: 'What we cover',
        items: [
          'Product scoping and feasibility for connected devices',
          'PCB design and prototype iterations',
          'Firmware for microcontrollers and embedded Linux',
          'Connectivity: Wi-Fi, Bluetooth, LoRaWAN and cellular',
          'Device provisioning, OTA updates and fleet monitoring',
          'Cloud ingestion, dashboards and alerts',
        ],
      },
      deliverables: {
        title: 'What you get',
        items: [
          'Prototype builds and test plans',
          'Firmware and device management',
          'Cloud backend and admin dashboard',
          'Documentation and handover',
        ],
      },
      faqTitle: 'Hardware questions',
      faq: [
        {
          q: 'Do you build the physical product?',
          a: 'We handle electronics design, PCB prototyping, firmware and the connected cloud layer, working with your manufacturing partner for enclosure and assembly.',
        },
        {
          q: 'Can you take over an existing hardware project?',
          a: 'Yes. We start with a review of the schematic, firmware and cloud architecture, then agree a staged plan.',
        },
      ],
      cta: {
        title: 'Have a hardware idea?',
        text: 'Tell us what the device should do and where it will be used. We will review feasibility and outline a prototype plan.',
      },
    },
    zh: {
      name: '硬件與物聯網開發',
      hubBlurb: '連接產品：PCB 設計、韌體、感測器與雲端儀表板。',
      seo: {
        path: paths.hardware,
        title: '硬件與物聯網產品開發 | we2Tech',
        description:
          '由概念、PCB 原型到韌體與雲端儀表板，為全球團隊提供硬件與物聯網產品開發。',
      },
      hero: {
        eyebrow: '硬件與物聯網',
        title: '由原型到量產的連接產品',
        slogan:
          '我們協助團隊把硬件構想變成可運作的原型，以及可規模化營運的連接產品。',
      },
      intro:
        '硬件項目失敗，往往因為電子、韌體與雲端各自為政。我們會一併規劃：電源、連接、感測器、韌體、裝置管理，以及團隊每天使用的儀表板。',
      bullets: {
        title: '我們涵蓋的範圍',
        items: [
          '連接裝置的產品規劃與可行性評估',
          'PCB 設計與原型迭代',
          '微控制器與嵌入式 Linux 韌體',
          'Wi-Fi、藍牙、LoRaWAN 與蜂窩網絡連接',
          '裝置開通、OTA 更新與機群監控',
          '雲端資料接入、儀表板與警報',
        ],
      },
      deliverables: {
        title: '你會得到',
        items: [
          '原型製作與測試計劃',
          '韌體與裝置管理',
          '雲端後端與管理介面',
          '文件與交接',
        ],
      },
      faqTitle: '硬件常見問題',
      faq: [
        {
          q: '你們會負責實體產品嗎？',
          a: '我們負責電子設計、PCB 原型、韌體與連接的雲端層，並與你的製造夥伴合作處理外殼與組裝。',
        },
        {
          q: '可以接手現有的硬件項目嗎？',
          a: '可以。我們會先檢視電路、韌體與雲端架構，再商定分階段計劃。',
        },
      ],
      cta: {
        title: '有硬件構想？',
        text: '告訴我們裝置需要做什麼、會在什麼環境使用。我們會評估可行性並提出原型計劃。',
      },
    },
    'zh-cn': {
      name: '硬件与物联网开发',
      hubBlurb: '互联产品：PCB 设计、固件、传感器与云端仪表盘。',
      seo: {
        path: paths.hardware,
        title: '硬件与物联网产品开发 | we2Tech',
        description:
          '从概念、PCB 原型到固件与云端仪表盘，为全球团队提供硬件与物联网产品开发。',
      },
      hero: {
        eyebrow: '硬件与物联网',
        title: '从原型到量产的互联产品',
        slogan:
          '我们帮助团队把硬件想法变成可运行的原型，以及可规模化运营的互联产品。',
      },
      intro:
        '硬件项目失败，往往因为电子、固件与云端各自为政。我们会一起规划：电源、连接、传感器、固件、设备管理，以及团队每天使用的仪表盘。',
      bullets: {
        title: '我们涵盖的范围',
        items: [
          '互联设备的产品规划与可行性评估',
          'PCB 设计与原型迭代',
          '微控制器与嵌入式 Linux 固件',
          'Wi-Fi、蓝牙、LoRaWAN 与蜂窝连接',
          '设备开通、OTA 更新与设备群监控',
          '云端数据接入、仪表盘与告警',
        ],
      },
      deliverables: {
        title: '你会得到',
        items: [
          '原型制作与测试计划',
          '固件与设备管理',
          '云端后端与管理界面',
          '文档与交接',
        ],
      },
      faqTitle: '硬件常见问题',
      faq: [
        {
          q: '你们会负责实体产品吗？',
          a: '我们负责电子设计、PCB 原型、固件与连接的云端层，并与你的制造伙伴合作处理外壳与组装。',
        },
        {
          q: '可以接手现有的硬件项目吗？',
          a: '可以。我们会先检视电路、固件与云端架构，再商定分阶段计划。',
        },
      ],
      cta: {
        title: '有硬件想法？',
        text: '告诉我们设备需要做什么、会在什么环境使用。我们会评估可行性并提出原型计划。',
      },
    },
  },

  'event-technology': {
    en: {
      name: 'Event Technology',
      hubBlurb: 'Event apps, ticketing, QR check-in and live operations dashboards.',
      seo: {
        path: paths.events,
        title: 'Event App, Ticketing & Check-in Development | we2Tech',
        description:
          'Event apps, ticketing, QR check-in and live dashboards for conferences, exhibitions and festivals — built for organisers worldwide.',
      },
      hero: {
        eyebrow: 'Event Technology',
        title: 'Event technology that works on the day',
        slogan:
          'Registration is where an event is judged. We build ticketing, check-in and live dashboards that stay fast when thousands arrive at once.',
      },
      intro:
        'We build the digital layer of an event: ticketing, QR check-in, schedules, exhibitor tools, attendee messaging and the operations dashboard your team watches in real time.',
      bullets: {
        title: 'What we build',
        items: [
          'Ticketing and tiered pricing',
          'QR code check-in and badge printing',
          'Agenda, speakers and exhibitor listings',
          'Push notifications and attendee messaging',
          'Live capacity and operations dashboards',
          'Post-event analytics and reporting',
        ],
      },
      deliverables: {
        title: 'What you get',
        items: [
          'Attendee web app and admin console',
          'Check-in hardware integration',
          'Load-tested deployment',
          'On-the-day support plan',
        ],
      },
      faqTitle: 'Event questions',
      faq: [
        {
          q: 'Can it handle a large event?',
          a: 'Yes. We load-test check-in and ticketing against your expected peak before the event.',
        },
        {
          q: 'Do you integrate with existing ticketing?',
          a: 'We can integrate with providers that expose an API, or replace the flow end to end.',
        },
      ],
      cta: {
        title: 'Planning an event?',
        text: 'Tell us the format, expected attendance and current tools. We will map the flow and flag the risks.',
      },
    },
    zh: {
      name: '活動科技方案',
      hubBlurb: '活動應用、票務、QR 報到與即時營運儀表板。',
      seo: {
        path: paths.events,
        title: '活動應用、票務與報到系統開發 | we2Tech',
        description:
          '為會議、展覽與節慶活動建立活動應用、票務、QR 報到與即時儀表板，服務全球主辦單位。',
      },
      hero: {
        eyebrow: '活動科技',
        title: '在活動當日真正運作的科技',
        slogan:
          '報到流程決定參加者對活動的第一印象。我們建立的票務、報到與即時儀表板，能在數千人同時到達時保持流暢。',
      },
      intro:
        '我們建立活動的數碼層：票務、QR 報到、議程、參展商工具、參加者訊息，以及團隊實時監察的營運儀表板。',
      bullets: {
        title: '我們建立什麼',
        items: [
          '票務與分級票價',
          'QR 碼報到與證件打印',
          '議程、講者與參展商名錄',
          '推送通知與參加者訊息',
          '即時容量與營運儀表板',
          '活動後分析與報告',
        ],
      },
      deliverables: {
        title: '你會得到',
        items: ['參加者網頁應用與管理後台', '報到硬件整合', '經負載測試的部署', '活動當日支援計劃'],
      },
      faqTitle: '活動常見問題',
      faq: [
        {
          q: '可以應付大型活動嗎？',
          a: '可以。我們會按你預期的流量峰值，在活動前對報到與票務流程進行負載測試。',
        },
        {
          q: '可以整合現有票務系統嗎？',
          a: '可以整合提供 API 的服務商，或直接取代整個流程。',
        },
      ],
      cta: {
        title: '正計劃活動？',
        text: '告訴我們活動形式、預計人數與現有工具，我們會梳理流程並指出風險。',
      },
    },
    'zh-cn': {
      name: '活动科技方案',
      hubBlurb: '活动应用、票务、二维码签到与实时运营仪表盘。',
      seo: {
        path: paths.events,
        title: '活动应用、票务与签到系统开发 | we2Tech',
        description:
          '为会议、展览与节庆活动构建活动应用、票务、二维码签到与实时仪表盘，服务全球主办方。',
      },
      hero: {
        eyebrow: '活动科技',
        title: '在活动当天真正运行的科技',
        slogan:
          '签到流程决定参与者对活动的第一印象。我们构建的票务、签到与实时仪表盘，能在数千人同时到达时保持流畅。',
      },
      intro:
        '我们构建活动的数字层：票务、二维码签到、议程、参展商工具、参与者消息，以及团队实时监控的运营仪表盘。',
      bullets: {
        title: '我们构建什么',
        items: [
          '票务与分级票价',
          '二维码签到与证件打印',
          '议程、演讲者与参展商名录',
          '推送通知与参与者消息',
          '实时容量与运营仪表盘',
          '活动后分析与报告',
        ],
      },
      deliverables: {
        title: '你会得到',
        items: ['参与者网页应用与管理后台', '签到硬件集成', '经过负载测试的部署', '活动当天支持计划'],
      },
      faqTitle: '活动常见问题',
      faq: [
        {
          q: '可以应对大型活动吗？',
          a: '可以。我们会按你预期的流量峰值，在活动前对签到与票务流程进行负载测试。',
        },
        {
          q: '可以集成现有票务系统吗？',
          a: '可以集成提供 API 的服务商，或直接替换整个流程。',
        },
      ],
      cta: {
        title: '正在计划活动？',
        text: '告诉我们活动形式、预计人数与现有工具，我们会梳理流程并指出风险。',
      },
    },
  },

  'it-consulting-security': {
    en: {
      name: 'IT Consulting & Security',
      hubBlurb: 'Cloud architecture, DevOps, security reviews and practical IT advisory.',
      seo: {
        path: paths.consulting,
        title: 'IT Consulting, Cloud & Security Services | we2Tech',
        description:
          'Cloud architecture, DevOps, security reviews and practical IT advisory for businesses that need a reliable technology partner.',
      },
      hero: {
        eyebrow: 'IT Consulting & Security',
        title: 'Technology decisions, made with evidence',
        slogan:
          'We review what you have, identify the risks that matter, and give you a plan you can execute.',
      },
      intro:
        'No 200-page reports nobody reads. We look at your architecture, delivery process and security posture, then work alongside your team to fix the highest-risk items first.',
      bullets: {
        title: 'What we cover',
        items: [
          'Architecture and infrastructure reviews',
          'Cloud migration and cost optimisation',
          'CI/CD, monitoring and incident readiness',
          'Security reviews and hardening',
          'Backup, disaster recovery and access control',
          'Vendor and technology selection',
        ],
      },
      deliverables: {
        title: 'What you get',
        items: [
          'Prioritised findings and a roadmap',
          'Implementation support',
          'Runbooks and documentation',
          'Ongoing advisory',
        ],
      },
      faqTitle: 'Consulting questions',
      faq: [
        {
          q: 'Do you work with our in-house team?',
          a: 'Yes. We can lead, embed alongside your engineers, or advise from the outside.',
        },
        {
          q: 'Is this a penetration test?',
          a: 'We run security reviews and hardening. For formal penetration testing we bring in a specialist partner.',
        },
      ],
      cta: {
        title: 'Need a second opinion?',
        text: 'Tell us what is worrying you about your stack, costs or security. We will suggest a focused review.',
      },
    },
    zh: {
      name: 'IT 顧問與保安',
      hubBlurb: '雲端架構、DevOps、保安評估與實用的 IT 顧問服務。',
      seo: {
        path: paths.consulting,
        title: 'IT 顧問、雲端與保安服務 | we2Tech',
        description:
          '雲端架構、DevOps、保安評估與實用 IT 顧問服務，協助企業建立可靠的技術基礎。',
      },
      hero: {
        eyebrow: 'IT 顧問與保安',
        title: '以證據為本的技術決策',
        slogan: '我們檢視你現有的系統，找出真正重要的風險，並給出可執行的計劃。',
      },
      intro:
        '沒有無人閱讀的二百頁報告。我們檢視你的架構、交付流程與保安狀況，再與你的團隊並肩，優先處理最高風險的項目。',
      bullets: {
        title: '我們涵蓋的範圍',
        items: [
          '架構與基礎設施檢視',
          '雲端遷移與成本優化',
          'CI/CD、監控與事故應變準備',
          '保安評估與加固',
          '備份、災難復原與存取控制',
          '供應商與技術選型',
        ],
      },
      deliverables: {
        title: '你會得到',
        items: ['按優先次序排列的發現與路線圖', '實作支援', '操作手冊與文件', '持續顧問支援'],
      },
      faqTitle: '顧問常見問題',
      faq: [
        {
          q: '會與我們內部團隊合作嗎？',
          a: '會。我們可以帶領、與你的工程師並肩工作，或從外部提供建議。',
        },
        {
          q: '這是滲透測試嗎？',
          a: '我們進行保安評估與加固。正式滲透測試會由專門的合作夥伴負責。',
        },
      ],
      cta: {
        title: '需要第二意見？',
        text: '告訴我們你對架構、成本或保安的疑慮，我們會建議一個聚焦的檢視範圍。',
      },
    },
    'zh-cn': {
      name: 'IT 咨询与安全',
      hubBlurb: '云端架构、DevOps、安全评估与实用的 IT 咨询服务。',
      seo: {
        path: paths.consulting,
        title: 'IT 咨询、云端与安全服务 | we2Tech',
        description:
          '云端架构、DevOps、安全评估与实用 IT 咨询服务，帮助企业建立可靠的技术基础。',
      },
      hero: {
        eyebrow: 'IT 咨询与安全',
        title: '以证据为本的技术决策',
        slogan: '我们检视你现有的系统，找出真正重要的风险，并给出可执行的计划。',
      },
      intro:
        '没有无人阅读的二百页报告。我们检视你的架构、交付流程与安全状况，再与你的团队并肩，优先处理最高风险的项目。',
      bullets: {
        title: '我们涵盖的范围',
        items: [
          '架构与基础设施检视',
          '云端迁移与成本优化',
          'CI/CD、监控与事故响应准备',
          '安全评估与加固',
          '备份、灾难恢复与访问控制',
          '供应商与技术选型',
        ],
      },
      deliverables: {
        title: '你会得到',
        items: ['按优先级排列的发现与路线图', '实施支持', '操作手册与文档', '持续咨询支持'],
      },
      faqTitle: '咨询常见问题',
      faq: [
        {
          q: '会与我们内部团队合作吗？',
          a: '会。我们可以带领、与你的工程师并肩工作，或从外部提供建议。',
        },
        {
          q: '这是渗透测试吗？',
          a: '我们进行安全评估与加固。正式渗透测试会由专门的合作伙伴负责。',
        },
      ],
      cta: {
        title: '需要第二意见？',
        text: '告诉我们你对架构、成本或安全的顾虑，我们会建议一个聚焦的检视范围。',
      },
    },
  },

  'it-staffing-outsourcing': {
    en: {
      name: 'IT Staffing & Outsourcing',
      hubBlurb: 'Dedicated developers, designers and DevOps engineers, embedded in your team.',
      seo: {
        path: paths.staffing,
        title: 'IT Staffing & Dedicated Development Teams | we2Tech',
        description:
          'Extend your engineering team with vetted developers, designers and DevOps engineers — dedicated teams or project-based delivery.',
      },
      hero: {
        eyebrow: 'IT Staffing & Outsourcing',
        title: 'Add capacity without lowering the bar',
        slogan:
          'Hiring takes months. We provide vetted engineers who join your existing process, with clear reporting and a replacement guarantee.',
      },
      intro:
        'Whether you need one specialist or a small dedicated team, we scope the role, screen candidates and embed them in your tools and ceremonies so delivery does not slow down.',
      bullets: {
        title: 'How we work',
        items: [
          'Dedicated developers, designers and QA',
          'Embedded in your tools and ceremonies',
          'Flexible engagement: monthly or project-based',
          'Technical screening and a trial period',
          'Time zone overlap with your team',
          'Clear reporting and code ownership',
        ],
      },
      deliverables: {
        title: 'What you get',
        items: [
          'Role scoping and screening',
          'Onboarding and trial sprint',
          'Monthly delivery reporting',
          'Replacement guarantee',
        ],
      },
      faqTitle: 'Staffing questions',
      faq: [
        {
          q: 'Who owns the code?',
          a: 'You do. All work is delivered in your repository under your licence and process.',
        },
        {
          q: 'How fast can someone start?',
          a: 'Typically two to four weeks from role scoping to a first trial sprint.',
        },
      ],
      cta: {
        title: 'Need more engineering capacity?',
        text: 'Tell us the role, stack and time zone overlap you need. We will suggest a screening and trial plan.',
      },
    },
    zh: {
      name: 'IT 人才外派與外判',
      hubBlurb: '專屬開發人員、設計師與 DevOps 工程師，直接融入你的團隊。',
      seo: {
        path: paths.staffing,
        title: 'IT 人才外派與專屬開發團隊 | we2Tech',
        description:
          '以經驗證的開發人員、設計師與 DevOps 工程師擴充你的團隊，提供專屬團隊或項目制交付。',
      },
      hero: {
        eyebrow: 'IT 人才外派與外判',
        title: '增加產能，而不降低標準',
        slogan:
          '招聘往往需要數月。我們提供經驗證的工程師，融入你現有的流程，並提供清晰匯報與替換保證。',
      },
      intro:
        '無論你需要一位專才或一個小型專屬團隊，我們會界定職位、篩選人選，並讓對方融入你的工具與流程，確保交付不會減慢。',
      bullets: {
        title: '我們的工作方式',
        items: [
          '專屬開發、設計與 QA 人員',
          '融入你的工具與團隊流程',
          '彈性合作：按月或按項目',
          '技術篩選與試用期',
          '與你的團隊有時區重疊',
          '清晰匯報與程式碼擁有權',
        ],
      },
      deliverables: {
        title: '你會得到',
        items: ['職位界定與篩選', '入職與試用衝刺', '每月交付報告', '替換保證'],
      },
      faqTitle: '人才外派常見問題',
      faq: [
        {
          q: '程式碼由誰擁有？',
          a: '由你擁有。所有工作都在你的儲存庫、授權與流程下交付。',
        },
        {
          q: '多久可以開始？',
          a: '一般由界定職位到首個試用衝刺，約需兩至四星期。',
        },
      ],
      cta: {
        title: '需要更多工程產能？',
        text: '告訴我們職位、技術組合與所需的時區重疊，我們會建議篩選與試用方案。',
      },
    },
    'zh-cn': {
      name: 'IT 人才派遣与外包',
      hubBlurb: '专属开发人员、设计师与 DevOps 工程师，直接融入你的团队。',
      seo: {
        path: paths.staffing,
        title: 'IT 人才派遣与专属开发团队 | we2Tech',
        description:
          '以经验证的开发人员、设计师与 DevOps 工程师扩充你的团队，提供专属团队或项目制交付。',
      },
      hero: {
        eyebrow: 'IT 人才派遣与外包',
        title: '增加产能，而不降低标准',
        slogan:
          '招聘往往需要数月。我们提供经验证的工程师，融入你现有的流程，并提供清晰汇报与替换保证。',
      },
      intro:
        '无论你需要一位专才或一个小型专属团队，我们会界定职位、筛选人选，并让对方融入你的工具与流程，确保交付不会减慢。',
      bullets: {
        title: '我们的工作方式',
        items: [
          '专属开发、设计与 QA 人员',
          '融入你的工具与团队流程',
          '灵活合作：按月或按项目',
          '技术筛选与试用期',
          '与你的团队有时区重叠',
          '清晰汇报与代码所有权',
        ],
      },
      deliverables: {
        title: '你会得到',
        items: ['职位界定与筛选', '入职与试用冲刺', '每月交付报告', '替换保证'],
      },
      faqTitle: '人才派遣常见问题',
      faq: [
        {
          q: '代码由谁拥有？',
          a: '由你拥有。所有工作都在你的仓库、授权与流程下交付。',
        },
        {
          q: '多久可以开始？',
          a: '一般由界定职位到首个试用冲刺，约需两到四周。',
        },
      ],
      cta: {
        title: '需要更多工程产能？',
        text: '告诉我们职位、技术栈与所需的时区重叠，我们会建议筛选与试用方案。',
      },
    },
  },
};

export const EXTRA_SERVICE_SLUGS = Object.keys(extraServices);

export default extraServices;

export const extraServiceHighlights = {
  'hardware-iot-development': {
    en: ['Prototype-first scoping', 'Firmware and cloud in one plan', 'OTA-ready device management'],
    zh: ['以原型先行界定範圍', '韌體與雲端一併規劃', '支援 OTA 的裝置管理'],
    'zh-cn': ['以原型先行界定范围', '固件与云端一并规划', '支持 OTA 的设备管理'],
  },
  'event-technology': {
    en: ['Load-tested check-in', 'Ticketing and QR in one flow', 'Live operations dashboard'],
    zh: ['經負載測試的報到流程', '票務與 QR 一條龍', '即時營運儀表板'],
    'zh-cn': ['经过负载测试的签到流程', '票务与二维码一体化', '实时运营仪表盘'],
  },
  'it-consulting-security': {
    en: ['Prioritised risk findings', 'Cloud cost review', 'Security hardening plan'],
    zh: ['按優先次序的風險發現', '雲端成本檢視', '保安加固計劃'],
    'zh-cn': ['按优先级的风险发现', '云端成本检视', '安全加固计划'],
  },
  'it-staffing-outsourcing': {
    en: ['Vetted engineers', 'Embedded in your process', 'Replacement guarantee'],
    zh: ['經驗證的工程師', '融入你的流程', '替換保證'],
    'zh-cn': ['经验证的工程师', '融入你的流程', '替换保证'],
  },
};

export const extraServiceProcess = {
  en: [
    { title: 'Discover', text: 'We map the problem, constraints and success measures.' },
    { title: 'Prototype', text: 'A small, testable build proves the risky parts early.' },
    { title: 'Build', text: 'Production engineering, reviews and clear milestones.' },
    { title: 'Support', text: 'Monitoring, fixes and improvements after launch.' },
  ],
  zh: [
    { title: '探索', text: '梳理問題、限制與成功指標。' },
    { title: '原型', text: '以小型可測試版本，及早驗證風險最高的部分。' },
    { title: '開發', text: '正式工程、程式審查與清晰的里程碑。' },
    { title: '支援', text: '上線後的監控、修正與持續改善。' },
  ],
  'zh-cn': [
    { title: '探索', text: '梳理问题、限制与成功指标。' },
    { title: '原型', text: '以小型可测试版本，及早验证风险最高的部分。' },
    { title: '开发', text: '正式工程、代码审查与清晰的里程碑。' },
    { title: '支持', text: '上线后的监控、修复与持续改进。' },
  ],
};

export function serviceImageFor(slug) {
  return `/images/services/${slug}.svg`;
}
