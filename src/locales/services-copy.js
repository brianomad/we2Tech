export const servicesCopy = {
  en: {
    seoTitle: 'Web, App, UI/UX and Cloud Development Services | we2Tech',
    seoDesc:
      'Hong Kong development services: mobile apps, web platforms, UI/UX design, server deployment and maintenance support.',
    eyebrow: 'Services',
    title: 'What we build',
    slogan:
      'Nine connected services covering the full life of a digital product — from first design to long-term support.',
    cta: 'Talk to us',
    learnMore: 'Learn more',
    allServices: 'All services',
    viewWork: 'View work',
    industries: 'Industries',
    howWeWork: 'How we work',
    blurbs: [
      'Native and cross-platform apps for iOS and Android, built around real customer journeys.',
      'Responsive websites, portals, dashboards and eCommerce flows that support daily operations.',
      'Research, user flows and interface design that make complex products feel simple.',
      'Cloud architecture, CI/CD and secure deployment on AWS, Google Cloud or Azure.',
      'Monitoring, fixes, updates and ongoing improvements after launch.',
    ],
  },
  zh: {
    seoTitle: '手機應用、網站、UI/UX 與雲端開發服務 | we2Tech',
    seoDesc:
      '香港開發服務：手機應用程式、網站平台、UI/UX 設計、伺服器部署與維護支援。',
    eyebrow: '服務',
    title: '我們建立什麼',
    slogan:
      '九項互相連接的服務，涵蓋數碼產品由設計到長期支援的整個生命週期。',
    cta: '與我們聯絡',
    learnMore: '了解更多',
    allServices: '所有服務',
    viewWork: '查看案例',
    industries: '行業',
    howWeWork: '我們的工作方式',
    blurbs: [
      '為 iOS 與 Android 建立原生及跨平台應用程式，圍繞真實的客戶旅程。',
      '支援日常營運的響應式網站、客戶平台、儀表板與電子商務流程。',
      '研究、使用者流程與介面設計，讓複雜產品變得簡單易用。',
      'AWS、Google Cloud 或 Azure 上的雲端架構、CI/CD 與安全部署。',
      '上線後的監控、修正、更新與持續改善。',
    ],
  },
  'zh-cn': {
    seoTitle: '移动应用、网站、UI/UX 与云端开发服务 | we2Tech',
    seoDesc:
      '香港开发服务：移动应用、网站平台、UI/UX 设计、服务器部署与维护支持。',
    eyebrow: '服务',
    title: '我们构建什么',
    slogan:
      '九项互联的服务，覆盖数字产品从设计到长期支持的整个生命周期。',
    cta: '联系我们',
    learnMore: '了解更多',
    allServices: '全部服务',
    viewWork: '查看案例',
    industries: '行业',
    howWeWork: '我们的工作方式',
    blurbs: [
      '为 iOS 与 Android 构建原生及跨平台应用，围绕真实的客户旅程。',
      '支持日常运营的响应式网站、客户平台、仪表盘与电子商务流程。',
      '研究、用户流程与界面设计，让复杂产品变得简单易用。',
      'AWS、Google Cloud 或 Azure 上的云端架构、CI/CD 与安全部署。',
      '上线后的监控、修复、更新与持续改进。',
    ],
  },
};

export const SERVICE_SLUGS = [
  'mobile-app-development',
  'web-app-development',
  'ui-ux-design',
  'server-deployment',
  'maintenance-support',
];

export function getServicesCopy(locale) {
  return servicesCopy[locale] || servicesCopy.en;
}
