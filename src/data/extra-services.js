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
      hubBlurb: 'IT consulting in Hong Kong: cloud architecture, security reviews and practical advisory.',
      seo: {
        path: paths.consulting,
        title: 'IT Consulting & Security Services in Hong Kong | we2Tech',
        description:
          'IT consulting for Hong Kong SMEs: IT assessment, cloud migration, security reviews, monitoring and vendor advice — with a plan your team can execute.',
      },
      hero: {
        eyebrow: 'IT Consulting & Security',
        title: 'IT Consulting in Hong Kong',
        slogan:
          'Practical IT assessment, cloud migration and security reviews for Hong Kong SMEs — with a plan your team can execute.',
      },
      intro:
        'No 200-page reports nobody reads. We look at your architecture, delivery process and security posture, then work alongside your team to fix the highest-risk items first. Built for Hong Kong SMEs, startups and operations teams that need a practical second opinion.',
      audience: {
        title: 'Who this is for',
        text: 'Hong Kong SMEs without an in-house CTO, startups preparing to scale, and operations teams dealing with cloud costs, security questions or an ageing system. If you need a decision rather than a long report, this is the right starting point.',
      },
      scenarios: {
        title: 'Common IT consulting needs in Hong Kong',
        items: [
          {
            title: 'IT assessment in Hong Kong',
            text: 'A focused review of your systems, cloud accounts, access and risks, ending with a prioritised roadmap your team can act on.',
          },
          {
            title: 'IT security review in Hong Kong',
            text: 'Access control, multi-factor authentication, backups, patching and logging checked against practical SME risks, with fixes ranked by urgency.',
          },
          {
            title: 'Cloud migration consultant in Hong Kong',
            text: 'Plan and run a migration to AWS, Azure or Google Cloud with cost alerts, rollback planning and documentation.',
          },
          {
            title: 'IT support for small businesses in Hong Kong',
            text: 'Advice on vendor selection, monitoring and incident readiness so a small team can run reliable systems without a full IT department.',
          },
        ],
      },
      bullets: {
        title: 'What we cover',
        items: [
          'IT assessment and a prioritised action plan',
          'Architecture and infrastructure reviews',
          'Cloud migration and cost optimisation',
          'CI/CD, monitoring and alerting',
          'Security reviews and hardening',
          'Backup, disaster recovery and access control',
          'Vendor and technology selection',
          'On-site support in Hong Kong when the work requires it',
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
        {
          q: 'What is the difference between IT consulting and IT outsourcing?',
          a: 'Consulting gives you an assessment, a roadmap and advice your team can execute. Outsourcing means we take on delivery work, such as a dedicated developer or a managed support scope. We can do either; the scope is agreed before work starts.',
        },
        {
          q: 'How much does IT consulting cost in Hong Kong?',
          a: 'It depends on the size of your environment and how much implementation you want us to handle. Share your systems, timeline and budget range and we will scope the smallest useful review first, then give you a fixed proposal.',
        },
        {
          q: 'Do you provide on-site support?',
          a: 'Most reviews and implementation work can be done remotely. If you need on-site time in Hong Kong, tell us the requirement when you enquire and we will include it in the scope.',
        },
      ],
      cta: {
        title: 'Need a second opinion in Hong Kong?',
        text: 'Tell us what is worrying you about your stack, costs or security. We will suggest a focused review.',
      },
    },
    zh: {
      name: 'IT 顧問與保安',
      hubBlurb: '香港 IT 顧問：雲端架構、保安評估與實用技術建議。',
      seo: {
        path: paths.consulting,
        title: '香港 IT 顧問與保安服務 | we2Tech',
        description:
          '為香港中小企業提供 IT 顧問：系統評估、雲端遷移、保安審視、監控與供應商建議，並給出團隊可執行的計劃。',
      },
      hero: {
        eyebrow: 'IT 顧問與保安',
        title: '香港 IT 顧問服務',
        slogan: '為香港中小企提供實用的 IT 評估、雲端遷移與保安審視，並給出團隊可執行的計劃。',
      },
      intro:
        '沒有無人閱讀的二百頁報告。我們檢視你的架構、交付流程與保安狀況，再與你的團隊並肩，優先處理最高風險的項目。特別適合需要實用第二意見的香港中小企業、初創與營運團隊。',
      audience: {
        title: '適合誰',
        text: '適合沒有內部技術總監的香港中小企業、準備擴張的初創，以及正處理雲端成本、保安問題或老舊系統的營運團隊。如果你需要的是決策建議，而不是一份冗長報告，這就是合適的起點。',
      },
      scenarios: {
        title: '香港常見的 IT 顧問需求',
        items: [
          {
            title: '香港 IT 評估',
            text: '聚焦檢視你的系統、雲端帳戶、存取權與風險，最後給出團隊可執行的優先次序路線圖。',
          },
          {
            title: '香港 IT 保安審視',
            text: '按中小企實際風險檢查存取控制、多重驗證、備份、修補與日誌，並按緊急程度排列修正項目。',
          },
          {
            title: '香港雲端遷移顧問',
            text: '規劃並執行遷移至 AWS、Azure 或 Google Cloud，包括成本警報、回退方案與文件交接。',
          },
          {
            title: '香港中小企 IT 支援建議',
            text: '就供應商選擇、監控與事故應變提供建議，讓小型團隊在沒有完整 IT 部門下仍能穩定運作。',
          },
        ],
      },
      bullets: {
        title: '我們涵蓋的範圍',
        items: [
          'IT 評估與優先次序行動計劃',
          '架構與基礎設施檢視',
          '雲端遷移與成本優化',
          'CI/CD、監控與警報',
          '保安評估與加固',
          '備份、災難復原與存取控制',
          '供應商與技術選型',
          '有需要時在香港提供現場支援',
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
        {
          q: 'IT 顧問與 IT 外判有甚麼分別？',
          a: '顧問提供評估、路線圖與建議，由你的團隊或我們執行。外判則是我們承擔交付工作，例如專屬開發人員或託管支援範圍。兩種方式都可以，範圍會在開始前約定。',
        },
        {
          q: '香港 IT 顧問服務費用如何計算？',
          a: '取決於你的系統規模，以及希望我們參與多少實作。提供系統資料、時間與預算範圍後，我們會先界定最小而有用的評估範圍，再給你固定報價。',
        },
        {
          q: '你們提供現場支援嗎？',
          a: '大部分評估與實作可遠端進行。如你需要在香港的現場時間，請在查詢時說明，我們會把它寫入工作範圍。',
        },
      ],
      cta: {
        title: '需要在香港取得第二意見？',
        text: '告訴我們你對架構、成本或保安的疑慮，我們會建議一個聚焦的檢視範圍。',
      },
    },
    'zh-cn': {
      name: 'IT 咨询与安全',
      hubBlurb: '香港 IT 咨询：云端架构、安全评估与实用技术建议。',
      seo: {
        path: paths.consulting,
        title: '香港 IT 咨询与安全服务 | we2Tech',
        description:
          '为香港中小企业提供 IT 咨询：系统评估、云端迁移、安全审查、监控与供应商建议，并给出团队可执行的计划。',
      },
      hero: {
        eyebrow: 'IT 咨询与安全',
        title: '香港 IT 咨询服务',
        slogan: '为香港中小企业提供实用的 IT 评估、云端迁移与安全审查，并给出团队可执行的计划。',
      },
      intro:
        '没有无人阅读的二百页报告。我们检视你的架构、交付流程与安全状况，再与你的团队并肩，优先处理最高风险的项目。特别适合需要实用第二意见的香港中小企业、初创与运营团队。',
      audience: {
        title: '适合谁',
        text: '适合没有内部技术总监的香港中小企业、准备扩张的初创，以及正在处理云端成本、安全问题或老旧系统的运营团队。如果你需要的是决策建议，而不是一份冗长报告，这就是合适的起点。',
      },
      scenarios: {
        title: '香港常见的 IT 咨询需求',
        items: [
          {
            title: '香港 IT 评估',
            text: '聚焦检视你的系统、云端账户、访问权与风险，最后给出团队可执行的优先级路线图。',
          },
          {
            title: '香港 IT 安全审查',
            text: '按中小企业实际风险检查访问控制、多重验证、备份、修补与日志，并按紧急程度排列修复项目。',
          },
          {
            title: '香港云端迁移顾问',
            text: '规划并执行迁移至 AWS、Azure 或 Google Cloud，包括成本告警、回退方案与文档交接。',
          },
          {
            title: '香港中小企业 IT 支持建议',
            text: '就供应商选择、监控与事故响应提供建议，让小型团队在没有完整 IT 部门的情况下仍能稳定运行。',
          },
        ],
      },
      bullets: {
        title: '我们涵盖的范围',
        items: [
          'IT 评估与优先级行动计划',
          '架构与基础设施检视',
          '云端迁移与成本优化',
          'CI/CD、监控与告警',
          '安全评估与加固',
          '备份、灾难恢复与访问控制',
          '供应商与技术选型',
          '需要时在香港提供现场支持',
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
        {
          q: 'IT 咨询与 IT 外包有什么区别？',
          a: '咨询提供评估、路线图与建议，可由你的团队或我们执行。外包则是我们承担交付工作，例如专属开发人员或托管支持范围。两种方式都可以，范围会在开始前约定。',
        },
        {
          q: '香港 IT 咨询服务费用如何计算？',
          a: '取决于你的系统规模，以及希望我们参与多少实施。提供系统资料、时间与预算范围后，我们会先界定最小而有用的评估范围，再给你固定报价。',
        },
        {
          q: '你们提供现场支持吗？',
          a: '大部分评估与实施可远程进行。如果你需要在香港的现场时间，请在查询时说明，我们会把它写入工作范围。',
        },
      ],
      cta: {
        title: '需要在香港取得第二意见？',
        text: '告诉我们你对架构、成本或安全的顾虑，我们会建议一个聚焦的检视范围。',
      },
    },
  },

  'it-staffing-outsourcing': {
    en: {
      name: 'IT Staffing & Outsourcing',
      hubBlurb: 'IT outsourcing in Hong Kong: dedicated developers, designers and DevOps engineers.',
      seo: {
        path: paths.staffing,
        title: 'IT Outsourcing & Staffing in Hong Kong | we2Tech',
        description:
          'IT outsourcing and staffing for Hong Kong teams: vetted developers, designers, QA and DevOps engineers, embedded in your process with clear reporting.',
      },
      hero: {
        eyebrow: 'IT Staffing & Outsourcing',
        title: 'IT Outsourcing in Hong Kong',
        slogan:
          'Dedicated developers, designers, QA and DevOps engineers for Hong Kong teams — embedded in your process with clear reporting.',
      },
      intro:
        'Whether you need one specialist or a small dedicated team, we scope the role, screen candidates and embed them in your tools and ceremonies so delivery does not slow down. A practical option for Hong Kong teams that need extra capacity without a long recruitment cycle.',
      audience: {
        title: 'Who this is for',
        text: 'Hong Kong product teams with a full roadmap and a short-handed engineering team, founders who need a focused build team, and companies that want a trial engagement before committing to permanent headcount.',
      },
      scenarios: {
        title: 'IT outsourcing for Hong Kong SMEs',
        items: [
          {
            title: 'IT outsourcing in Hong Kong',
            text: 'Extend your engineering capacity with vetted people who work inside your tools, sprint rhythm and reporting lines.',
          },
          {
            title: 'IT staffing in Hong Kong',
            text: 'Fill a specific role — developer, designer, QA or DevOps — without a long recruitment cycle or permanent headcount commitment.',
          },
          {
            title: 'Dedicated development teams',
            text: 'A small squad that owns a defined product area, with a clear lead, milestones and code delivered in your repository.',
          },
          {
            title: 'Trial sprint before commitment',
            text: 'Start with a scoped trial period, confirm the fit on both sides, then decide whether to extend the engagement.',
          },
        ],
      },
      bullets: {
        title: 'How we work',
        items: [
          'Dedicated developers, designers, QA and DevOps',
          'Embedded in your tools and ceremonies',
          'Flexible engagement: monthly or project-based',
          'Technical screening and a trial period',
          'Time zone overlap with your Hong Kong team',
          'Clear reporting and code ownership',
          'Replacement guarantee if the fit is not right',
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
        {
          q: 'What is IT outsourcing and how does it work?',
          a: 'IT outsourcing means an external team takes on agreed delivery work. You keep control of priorities, access and code ownership; we provide the people, reporting and delivery discipline. It can cover one role, a small squad or a defined project.',
        },
        {
          q: 'Can you work with Hong Kong time zones?',
          a: 'Yes. We agree the overlap hours your team needs during role scoping, so stand-ups and reviews happen when your team is working.',
        },
        {
          q: 'Do you provide IT staffing for both short-term and long-term needs?',
          a: 'Yes. Engagements can be monthly (dedicated capacity) or project-based. We recommend starting with a trial sprint so both sides can confirm the fit before a longer commitment.',
        },
      ],
      cta: {
        title: 'Need more engineering capacity in Hong Kong?',
        text: 'Tell us the role, stack and time zone overlap you need. We will suggest a screening and trial plan.',
      },
    },
    zh: {
      name: 'IT 人才外派與外判',
      hubBlurb: '香港 IT 外判：專屬開發人員、設計師與 DevOps 工程師。',
      seo: {
        path: paths.staffing,
        title: '香港 IT 外判與人才派遣 | we2Tech',
        description:
          '為香港團隊提供 IT 外判與人才派遣：經驗證的開發、設計、QA 與 DevOps 人員，融入你的流程並提供清晰匯報。',
      },
      hero: {
        eyebrow: 'IT 人才外派與外判',
        title: '香港 IT 外判服務',
        slogan: '為香港團隊提供專屬開發、設計、QA 與 DevOps 工程師，融入你的流程並清晰匯報。',
      },
      intro:
        '無論你需要一位專才或一個小型專屬團隊，我們會界定職位、篩選人選，並讓對方融入你的工具與流程，確保交付不會減慢。特別適合需要增加產能、但不想經歷漫長招聘的香港團隊。',
      audience: {
        title: '適合誰',
        text: '適合路線圖排滿但工程團隊人手不足的香港產品團隊、需要專注交付團隊的創辦人，以及希望先試用合作再決定長期聘用的公司。',
      },
      scenarios: {
        title: '香港中小企 IT 外判方案',
        items: [
          {
            title: '香港 IT 外判',
            text: '以經驗證的人員擴充你的工程產能，直接融入你的工具、衝刺節奏與匯報流程。',
          },
          {
            title: '香港 IT 人才派遣',
            text: '填補特定職位——開發、設計、QA 或 DevOps——而無需經歷漫長招聘或承諾長期編制。',
          },
          {
            title: '專屬開發團隊',
            text: '小型團隊負責明確的產品範圍，有清晰負責人、里程碑，並在你的儲存庫交付程式碼。',
          },
          {
            title: '先試用再決定',
            text: '先以明確範圍的試用期開始，雙方確認合適後，再決定是否延長合作。',
          },
        ],
      },
      bullets: {
        title: '我們的工作方式',
        items: [
          '專屬開發、設計、QA 與 DevOps 人員',
          '融入你的工具與團隊流程',
          '彈性合作：按月或按項目',
          '技術篩選與試用期',
          '與你的香港團隊有時區重疊',
          '清晰匯報與程式碼擁有權',
          '不合適可更換的人員保證',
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
        {
          q: 'IT 外判是甚麼？如何運作？',
          a: 'IT 外判是由外部團隊承擔約定的交付工作。你保留優先次序、存取權與程式碼擁有權；我們提供人員、匯報與交付紀律。可以涵蓋單一職位、小型團隊或特定項目。',
        },
        {
          q: '可以配合香港時區嗎？',
          a: '可以。我們會在界定職位時約定你團隊所需的時區重疊時間，確保站立會議與評審都在你團隊的工作時間內進行。',
        },
        {
          q: '你們同時提供短期與長期的 IT 人才派遣嗎？',
          a: '有。合作可以按月（專屬產能）或按項目進行。我們建議先由試用衝刺開始，讓雙方在長期承諾前確認合作是否合適。',
        },
      ],
      cta: {
        title: '需要在香港增加工程產能？',
        text: '告訴我們職位、技術組合與所需的時區重疊，我們會建議篩選與試用方案。',
      },
    },
    'zh-cn': {
      name: 'IT 人才派遣与外包',
      hubBlurb: '香港 IT 外包：专属开发人员、设计师与 DevOps 工程师。',
      seo: {
        path: paths.staffing,
        title: '香港 IT 外包与人才派遣 | we2Tech',
        description:
          '为香港团队提供 IT 外包与人才派遣：经验证的开发、设计、QA 与 DevOps 人员，融入你的流程并提供清晰汇报。',
      },
      hero: {
        eyebrow: 'IT 人才派遣与外包',
        title: '香港 IT 外包服务',
        slogan: '为香港团队提供专属开发、设计、QA 与 DevOps 工程师，融入你的流程并清晰汇报。',
      },
      intro:
        '无论你需要一位专才或一个小型专属团队，我们会界定职位、筛选人选，并让对方融入你的工具与流程，确保交付不会减慢。特别适合需要增加产能、但不想经历漫长招聘的香港团队。',
      audience: {
        title: '适合谁',
        text: '适合路线图排满但工程团队人手不足的香港产品团队、需要专注交付团队的创始人，以及希望先试用合作再决定长期聘用的公司。',
      },
      scenarios: {
        title: '香港中小企业 IT 外包方案',
        items: [
          {
            title: '香港 IT 外包',
            text: '以经验证的人员扩充你的工程产能，直接融入你的工具、冲刺节奏与汇报流程。',
          },
          {
            title: '香港 IT 人才派遣',
            text: '填补特定职位——开发、设计、QA 或 DevOps——而无需经历漫长招聘或承诺长期编制。',
          },
          {
            title: '专属开发团队',
            text: '小型团队负责明确的产品范围，有清晰负责人、里程碑，并在你的仓库交付代码。',
          },
          {
            title: '先试用再决定',
            text: '先以明确范围的试用期开始，双方确认合适后，再决定是否延长合作。',
          },
        ],
      },
      bullets: {
        title: '我们的工作方式',
        items: [
          '专属开发、设计、QA 与 DevOps 人员',
          '融入你的工具与团队流程',
          '灵活合作：按月或按项目',
          '技术筛选与试用期',
          '与你的香港团队有时区重叠',
          '清晰汇报与代码所有权',
          '不合适可更换的人员保证',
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
        {
          q: 'IT 外包是什么？如何运作？',
          a: 'IT 外包是由外部团队承担约定的交付工作。你保留优先级、访问权与代码所有权；我们提供人员、汇报与交付纪律。可以涵盖单一职位、小型团队或特定项目。',
        },
        {
          q: '可以配合香港时区吗？',
          a: '可以。我们会在界定职位时约定你团队所需的时区重叠时间，确保站会与评审都在你团队的工作时间内进行。',
        },
        {
          q: '你们同时提供短期与长期的 IT 人才派遣吗？',
          a: '有。合作可以按月（专属产能）或按项目进行。我们建议先由试用冲刺开始，让双方在长期承诺前确认合作是否合适。',
        },
      ],
      cta: {
        title: '需要在香港增加工程产能？',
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
